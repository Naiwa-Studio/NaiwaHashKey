use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::VecDeque;
use std::fs::{self, OpenOptions};
use std::io::{BufRead, BufReader, Write};
use std::path::{Path, PathBuf};
use std::process::{Child as StdChild, Command as StdCommand, Stdio};
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::{Arc, Mutex};
use std::time::{Duration, SystemTime, UNIX_EPOCH};
use tauri::{AppHandle, Emitter, Manager, State};
use tauri_plugin_shell::process::{CommandChild, CommandEvent};
use tauri_plugin_shell::ShellExt;

const MAX_WORDLIST_BYTES: usize = 64 * 1024 * 1024;
const MAX_CANCELLED_JOB_IDS: usize = 32;
static TEMP_COUNTER: AtomicUsize = AtomicUsize::new(0);

#[derive(Clone, Default)]
struct JobState {
    active: Arc<Mutex<Option<ActiveJob>>>,
    cancelled_jobs: Arc<Mutex<VecDeque<String>>>,
}

fn record_cancelled_job(cancelled_jobs: &Arc<Mutex<VecDeque<String>>>, job_id: &str) {
    if let Ok(mut queue) = cancelled_jobs.lock() {
        if !queue.iter().any(|existing| existing == job_id) {
            queue.push_back(job_id.to_string());
            while queue.len() > MAX_CANCELLED_JOB_IDS {
                queue.pop_front();
            }
        }
    }
}

fn take_cancelled_job(cancelled_jobs: &Arc<Mutex<VecDeque<String>>>, job_id: &str) -> bool {
    if let Ok(mut queue) = cancelled_jobs.lock() {
        if let Some(pos) = queue.iter().position(|existing| existing == job_id) {
            queue.remove(pos);
            return true;
        }
    }
    false
}

fn drain_json_lines(buf: &mut String, chunk: &[u8]) -> Vec<Value> {
    buf.push_str(&String::from_utf8_lossy(chunk));
    let mut parsed = Vec::new();
    while let Some(newline_idx) = buf.find('\n') {
        let line: String = buf.drain(..=newline_idx).collect();
        let trimmed = line.trim();
        if !trimmed.is_empty() {
            if let Ok(json) = serde_json::from_str::<Value>(trimmed) {
                parsed.push(json);
            }
        }
    }
    parsed
}

fn flush_json_line(buf: &mut String) -> Option<Value> {
    let trimmed = buf.trim().to_string();
    buf.clear();
    if trimmed.is_empty() {
        None
    } else {
        serde_json::from_str::<Value>(&trimmed).ok()
    }
}

struct TempDirGuard {
    path: PathBuf,
    disarmed: bool,
}

impl TempDirGuard {
    fn disarm(&mut self) {
        self.disarmed = true;
    }
}

impl Drop for TempDirGuard {
    fn drop(&mut self) {
        if !self.disarmed {
            let _ = fs::remove_dir_all(&self.path);
        }
    }
}

enum ProcessHandle {
    Sidecar(CommandChild),
    System {
        child: StdChild,
        stdin: Option<std::process::ChildStdin>,
    },
}

impl ProcessHandle {
    fn write_stdin(&mut self, bytes: &[u8]) -> Result<(), String> {
        match self {
            ProcessHandle::Sidecar(child) => child.write(bytes).map_err(|e| e.to_string()),
            ProcessHandle::System { stdin, .. } => {
                let writer = stdin.as_mut().ok_or_else(|| "Hashcat 标准输入已关闭。".to_string())?;
                writer.write_all(bytes).and_then(|_| writer.flush()).map_err(|e| e.to_string())
            }
        }
    }

    fn kill(self) {
        match self {
            ProcessHandle::Sidecar(child) => {
                let _ = child.kill();
            }
            ProcessHandle::System { mut child, stdin } => {
                drop(stdin);
                let _ = child.kill();
                let _ = child.wait();
            }
        }
    }
}

struct ActiveJob {
    job_id: String,
    child: Option<ProcessHandle>,
    temp_dir: PathBuf,
    cancelled: bool,
}

impl Drop for ActiveJob {
    fn drop(&mut self) {
        if let Some(child) = self.child.take() {
            child.kill();
        }
        let _ = fs::remove_dir_all(&self.temp_dir);
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
struct HashcatDeviceInfo {
    id: u32,
    name: String,
    #[serde(rename = "type")]
    device_type: String,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
struct EngineInfo {
    available: bool,
    engine: &'static str,
    source: &'static str,
    version: Option<String>,
    gpu_available: bool,
    devices: Vec<HashcatDeviceInfo>,
    default_device_mode: &'static str,
}

#[derive(Debug, Deserialize)]
struct MaskConfig {
    mask: String,
    #[serde(default)]
    custom1: String,
    #[serde(default)]
    custom2: String,
    #[serde(default)]
    custom3: String,
    #[serde(default)]
    custom4: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct BruteConfig {
    digits: bool,
    lower: bool,
    upper: bool,
    symbols: bool,
    #[serde(default)]
    custom_chars: String,
    min_length: u32,
    max_length: u32,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct RulesConfig {
    enabled_rules: Vec<String>,
    include_original: bool,
}

#[derive(Debug, Deserialize)]
#[serde(tag = "mode", rename_all = "lowercase")]
enum AttackSpec {
    Dictionary {
        candidates: Vec<String>,
    },
    Mask {
        config: MaskConfig,
    },
    Bruteforce {
        config: BruteConfig,
    },
    Rules {
        #[serde(rename = "baseWords")]
        base_words: Vec<String>,
        config: RulesConfig,
    },
}

fn valid_job_id(job_id: &str) -> bool {
    !job_id.is_empty()
        && job_id.len() <= 128
        && job_id
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_')
}

fn infer_device_type(name: &str) -> &'static str {
    let lower = name.to_lowercase();
    if lower.contains("nvidia")
        || lower.contains("geforce")
        || lower.contains("rtx")
        || lower.contains("gtx")
        || lower.contains("tesla")
        || lower.contains("quadro")
        || lower.contains("a100")
        || lower.contains("h100")
        || lower.contains("h200")
        || lower.contains("l40")
        || lower.contains("v100")
        || lower.contains("radeon")
        || lower.contains("amd")
        || lower.contains("arc")
        || lower.contains("apple m")
        || lower.contains("gpu")
    {
        "gpu"
    } else if lower.contains("cpu")
        || lower.contains("xeon")
        || lower.contains("ryzen")
        || lower.contains("core(tm)")
    {
        "cpu"
    } else {
        "other"
    }
}

fn parse_alias_id(line: &str) -> Option<u32> {
    let lower = line.to_lowercase();
    let idx = lower.find("(alias:")?;
    let after = &line[idx + "(alias:".len()..];
    let after_hash = after.trim_start().strip_prefix('#')?;
    let digits: String = after_hash.chars().take_while(|c| c.is_ascii_digit()).collect();
    digits.parse::<u32>().ok()
}

fn parse_hashcat_devices(output: &str) -> Vec<HashcatDeviceInfo> {
    let mut devices: Vec<HashcatDeviceInfo> = Vec::new();
    let mut section_default_type: Option<&'static str> = None;
    let mut current_id: Option<u32> = None;
    let mut current_alias_id: Option<u32> = None;
    let mut current_type: Option<&'static str> = None;
    let mut current_name: Option<String> = None;

    let flush = |devices: &mut Vec<HashcatDeviceInfo>,
                 section_default_type: Option<&'static str>,
                 current_id: &mut Option<u32>,
                 current_alias_id: &mut Option<u32>,
                 current_type: &mut Option<&'static str>,
                 current_name: &mut Option<String>| {
        if let (Some(id), Some(name)) = (*current_id, current_name.take()) {
            let is_seen_alias = current_alias_id
                .map(|alias| devices.iter().any(|d| d.id == alias))
                .unwrap_or(false);
            if !is_seen_alias {
                let dtype = current_type
                    .or(section_default_type)
                    .unwrap_or_else(|| infer_device_type(&name));
                if !devices
                    .iter()
                    .any(|d| d.id == id && d.device_type == dtype && d.name == name)
                {
                    devices.push(HashcatDeviceInfo {
                        id,
                        name,
                        device_type: dtype.to_string(),
                    });
                }
            }
        }
        *current_id = None;
        *current_alias_id = None;
        *current_type = None;
        *current_name = None;
    };

    for raw in output.lines() {
        let line = raw.trim();
        if line.is_empty() {
            flush(
                &mut devices,
                section_default_type,
                &mut current_id,
                &mut current_alias_id,
                &mut current_type,
                &mut current_name,
            );
            continue;
        }
        let lower = line.to_lowercase();
        if lower.starts_with("cuda info:")
            || lower.starts_with("hip info:")
            || lower.starts_with("metal info:")
        {
            flush(
                &mut devices,
                section_default_type,
                &mut current_id,
                &mut current_alias_id,
                &mut current_type,
                &mut current_name,
            );
            section_default_type = Some("gpu");
            continue;
        }
        if lower.starts_with("opencl info:") {
            flush(
                &mut devices,
                section_default_type,
                &mut current_id,
                &mut current_alias_id,
                &mut current_type,
                &mut current_name,
            );
            section_default_type = None;
            continue;
        }
        if lower.starts_with("opencl platform id") || line.chars().all(|c| c == '=') {
            flush(
                &mut devices,
                section_default_type,
                &mut current_id,
                &mut current_alias_id,
                &mut current_type,
                &mut current_name,
            );
            continue;
        }
        if let Some(rest) = line.strip_prefix("Backend Device ID #") {
            flush(
                &mut devices,
                section_default_type,
                &mut current_id,
                &mut current_alias_id,
                &mut current_type,
                &mut current_name,
            );
            let digits: String = rest.chars().take_while(|c| c.is_ascii_digit()).collect();
            if let Ok(id) = digits.parse::<u32>() {
                current_id = Some(id);
                current_alias_id = parse_alias_id(line);
            }
            continue;
        }
        if let Some(rest) = line.strip_prefix("Device #") {
            flush(
                &mut devices,
                section_default_type,
                &mut current_id,
                &mut current_alias_id,
                &mut current_type,
                &mut current_name,
            );
            let digits: String = rest.chars().take_while(|c| c.is_ascii_digit()).collect();
            if let Ok(id) = digits.parse::<u32>() {
                current_id = Some(id);
                current_alias_id = parse_alias_id(line);
                if let Some((_, inline)) = rest.split_once(':') {
                    let trimmed = inline.trim();
                    if !trimmed.is_empty() {
                        current_name = Some(trimmed.to_string());
                    }
                }
            }
            continue;
        }
        if current_id.is_none() {
            continue;
        }
        if line.starts_with("Type.") {
            if let Some((_, value)) = line.split_once(':') {
                let lower_val = value.trim().to_lowercase();
                current_type = Some(if lower_val.contains("gpu") {
                    "gpu"
                } else if lower_val.contains("cpu") {
                    "cpu"
                } else {
                    "other"
                });
            }
            continue;
        }
        if line.starts_with("Name.") {
            if let Some((_, value)) = line.split_once(':') {
                let trimmed = value.trim();
                if !trimmed.is_empty() {
                    current_name = Some(trimmed.to_string());
                }
            }
        }
    }
    flush(
        &mut devices,
        section_default_type,
        &mut current_id,
        &mut current_alias_id,
        &mut current_type,
        &mut current_name,
    );
    devices
}

fn build_device_and_workload_args(
    device_mode: &str,
    workload_profile: u8,
    gpu_available: bool,
) -> Result<Vec<String>, String> {
    if !(1..=4).contains(&workload_profile) {
        return Err("Hashcat 负载档位必须为 1 到 4。".into());
    }
    let mut args = vec!["-w".into(), workload_profile.to_string()];
    match device_mode {
        "gpu" => {
            if !gpu_available {
                return Err(
                    "本机未检测到可用 GPU 设备。请在设置中将设备模式切换为「自动（回退 CPU）」或连接远程 Linux GPU 节点。"
                        .into(),
                );
            }
            args.extend(["-D".into(), "2".into()]);
        }
        "auto" => {
            if gpu_available {
                args.extend(["-D".into(), "2".into()]);
            }
        }
        "cpu" => {
            args.extend(["-D".into(), "1".into()]);
        }
        other => {
            return Err(format!("不支持的 Hashcat 设备模式：{other}"));
        }
    }
    Ok(args)
}

fn summarize_status_devices(json: &Value, known_devices: &[HashcatDeviceInfo]) -> Option<String> {
    let devices = json.get("devices")?.as_array()?;
    let mut parts = Vec::new();
    for dev in devices {
        let id = dev.get("device_id").and_then(Value::as_u64).map(|v| v as u32);
        let name = dev
            .get("device_name")
            .and_then(Value::as_str)
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .map(str::to_string)
            .or_else(|| {
                id.and_then(|target| {
                    known_devices
                        .iter()
                        .find(|d| d.id == target)
                        .map(|d| d.name.clone())
                })
            })
            .unwrap_or_else(|| match id {
                Some(v) => format!("Device #{v}"),
                None => "GPU".to_string(),
            });
        let temp = dev
            .get("temp")
            .and_then(Value::as_u64)
            .filter(|t| *t > 0)
            .map(|t| format!("{t}°C"));
        let util = dev
            .get("util")
            .and_then(Value::as_u64)
            .map(|u| format!("{u}%"));
        let metrics: Vec<String> = [util, temp].into_iter().flatten().collect();
        if metrics.is_empty() {
            parts.push(name);
        } else {
            parts.push(format!("{name} ({})", metrics.join(" · ")));
        }
    }
    if parts.is_empty() {
        None
    } else {
        Some(parts.join(" | "))
    }
}

fn private_file(path: &Path) -> std::io::Result<fs::File> {
    let mut options = OpenOptions::new();
    options.create_new(true).write(true);
    #[cfg(unix)]
    {
        use std::os::unix::fs::OpenOptionsExt;
        options.mode(0o600);
    }
    options.open(path)
}

fn create_temp_dir(_job_id: &str) -> Result<PathBuf, String> {
    let unique = format!(
        "naiwahashkey-hashcat-{}-{}-{}",
        std::process::id(),
        SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map_err(|e| e.to_string())?
            .as_nanos(),
        TEMP_COUNTER.fetch_add(1, Ordering::Relaxed)
    );
    let dir = std::env::temp_dir().join(unique);
    fs::create_dir_all(&dir).map_err(|e| format!("无法创建 Hashcat 临时目录：{e}"))?;
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        let _ = fs::set_permissions(&dir, fs::Permissions::from_mode(0o700));
    }
    Ok(dir)
}

fn write_private_bytes(path: &Path, bytes: &[u8]) -> Result<(), String> {
    let mut file = private_file(path).map_err(|e| format!("无法创建私有临时文件：{e}"))?;
    file.write_all(bytes)
        .map_err(|e| format!("无法写入 Hashcat 临时文件：{e}"))?;
    file.sync_all()
        .map_err(|e| format!("无法同步 Hashcat 临时文件：{e}"))?;
    Ok(())
}

fn write_candidate_lines<I>(path: &Path, candidates: I) -> Result<(), String>
where
    I: IntoIterator<Item = String>,
{
    let file = private_file(path).map_err(|e| format!("无法创建候选密码临时文件：{e}"))?;
    let mut writer = std::io::BufWriter::new(file);
    let mut count = 0usize;
    let mut bytes = 0usize;
    for candidate in candidates {
        if candidate.contains('\n') || candidate.contains('\r') {
            return Err("候选密码包含换行符，无法安全写入 Hashcat 行式词表。".into());
        }
        count += 1;
        bytes += candidate.len() + 1;
        if bytes > MAX_WORDLIST_BYTES {
            return Err("词表体积超过桌面桥接安全上限。".into());
        }
        writer
            .write_all(candidate.as_bytes())
            .and_then(|_| writer.write_all(b"\n"))
            .map_err(|e| format!("无法写入候选密码临时文件：{e}"))?;
    }
    if count == 0 {
        return Err("攻击模式没有生成任何候选密码。".into());
    }
    writer
        .flush()
        .map_err(|e| format!("无法写入候选密码临时文件：{e}"))?;
    Ok(())
}

fn hashcat_append_rule(suffix: &str) -> String {
    suffix
        .chars()
        .map(|char| format!("${char}"))
        .collect::<Vec<_>>()
        .join(" ")
}

fn hashcat_rule_lines(config: &RulesConfig) -> Result<Vec<String>, String> {
    const RULE_ORDER: [&str; 9] = [
        "capitalize",
        "upper",
        "lower",
        "reverse",
        "duplicate",
        "appendDigits",
        "appendYears",
        "appendSymbols",
        "leet",
    ];
    for rule in &config.enabled_rules {
        if !RULE_ORDER.contains(&rule.as_str()) {
            return Err(format!("不支持的规则预设：{rule}"));
        }
    }
    let mut lines = Vec::new();
    if config.include_original {
        lines.push(":".to_string());
    }
    for rule in RULE_ORDER {
        if !config.enabled_rules.iter().any(|enabled| enabled == rule) {
            continue;
        }
        match rule {
            "capitalize" => lines.push("c".into()),
            "upper" => lines.push("u".into()),
            "lower" => lines.push("l".into()),
            "reverse" => lines.push("r".into()),
            "duplicate" => lines.push("d".into()),
            "appendDigits" => {
                for suffix in ["1", "123", "1234", "666", "888"] {
                    lines.push(hashcat_append_rule(suffix));
                }
            }
            "appendYears" => {
                for suffix in [
                    "2020", "2021", "2022", "2023", "2024", "2025", "2026", "99", "00",
                ] {
                    lines.push(hashcat_append_rule(suffix));
                }
            }
            "appendSymbols" => {
                for suffix in ["!", "@", "#", "?", "123!"] {
                    lines.push(hashcat_append_rule(suffix));
                }
            }
            "leet" => lines.push("sa4 sA4 se3 sE3 si1 sI1 so0 sO0 ss5 sS5".into()),
            _ => unreachable!(),
        }
    }
    if lines.is_empty() {
        return Err("规则攻击至少需要启用一条规则或包含原词。".into());
    }
    Ok(lines)
}

fn brute_mask(config: &BruteConfig) -> Result<(Option<String>, String), String> {
    if config.min_length < 1 || config.max_length > 8 || config.min_length > config.max_length {
        return Err("暴力枚举长度需满足 1 ≤ 最小长度 ≤ 最大长度 ≤ 8。".into());
    }
    let standard = [
        (config.digits, "?d", "0123456789"),
        (config.lower, "?l", "abcdefghijklmnopqrstuvwxyz"),
        (config.upper, "?u", "ABCDEFGHIJKLMNOPQRSTUVWXYZ"),
        (
            config.symbols,
            "?s",
            " !\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~",
        ),
    ];
    let selected: Vec<_> = standard.iter().filter(|item| item.0).collect();
    if selected.len() == 1 && config.custom_chars.is_empty() {
        return Ok((None, selected[0].1.repeat(config.max_length as usize)));
    }
    let mut chars: Vec<char> = Vec::new();
    for item in selected {
        chars.extend(item.2.chars());
    }
    chars.extend(config.custom_chars.chars());
    let mut unique = Vec::new();
    for c in chars {
        if !unique.contains(&c) {
            unique.push(c);
        }
    }
    if unique.is_empty() {
        return Err("暴力枚举至少需要 1 个候选字符。".into());
    }
    let escaped: String = unique
        .into_iter()
        .map(|c| if c == '?' { "??".to_string() } else { c.to_string() })
        .collect();
    Ok((Some(escaped), "?1".repeat(config.max_length as usize)))
}

fn emit_complete(
    app: &AppHandle,
    job_id: &str,
    status: &str,
    password: Option<String>,
    tried: u64,
    total: u64,
    elapsed_ms: u64,
    error: Option<String>,
) {
    let avg_speed = if elapsed_ms > 0 {
        tried as f64 / elapsed_ms as f64 * 1000.0
    } else {
        0.0
    };
    let _ = app.emit(
        "hashcat-complete",
        serde_json::json!({
            "jobId": job_id,
            "status": status,
            "password": password,
            "tried": tried,
            "total": total,
            "elapsedMs": elapsed_ms,
            "avgSpeed": avg_speed,
            "errorMessage": error,
        }),
    );
}

fn take_active(state: &Arc<Mutex<Option<ActiveJob>>>, job_id: &str) -> Option<ActiveJob> {
    let mut guard = state.lock().ok()?;
    if guard.as_ref().is_some_and(|job| job.job_id == job_id) {
        guard.take()
    } else {
        None
    }
}

fn cancel_job_impl(app: &AppHandle, state: &Arc<Mutex<Option<ActiveJob>>>, job_id: &str) -> bool {
    if let Some(mut job) = take_active(state, job_id) {
        job.cancelled = true;
        if let Some(child) = job.child.take() {
            child.kill();
        }
        emit_complete(app, job_id, "cancelled", None, 0, 0, 0, None);
        true
    } else {
        false
    }
}

fn number_field(value: &Value, index: usize) -> u64 {
    value
        .get(index)
        .and_then(|item| {
            item.as_u64().or_else(|| {
                item.as_str().and_then(|s| {
                    s.parse::<u128>()
                        .ok()
                        .map(|n| n.min(u64::MAX as u128) as u64)
                })
            })
        })
        .unwrap_or(0)
}

enum HashcatBackend {
    Sidecar,
    StdBinary {
        program: PathBuf,
        working_dir: Option<PathBuf>,
    },
}

fn make_std_command(program: &Path, working_dir: Option<&Path>) -> StdCommand {
    let mut cmd = StdCommand::new(program);
    if let Some(dir) = working_dir {
        cmd.current_dir(dir);
        #[cfg(target_os = "linux")]
        {
            let mut paths = vec![dir.to_path_buf()];
            if let Some(existing) = std::env::var_os("LD_LIBRARY_PATH") {
                paths.extend(std::env::split_paths(&existing));
            }
            if let Ok(joined) = std::env::join_paths(paths) {
                cmd.env("LD_LIBRARY_PATH", joined);
            }
        }
    }
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x0800_0000;
        cmd.creation_flags(CREATE_NO_WINDOW);
    }
    cmd
}

fn normalize_working_dir(path: PathBuf) -> PathBuf {
    let text = path.to_string_lossy();
    if let Some(stripped) = text.strip_prefix(r"\\?\UNC\") {
        return PathBuf::from(format!(r"\\{stripped}"));
    }
    if let Some(stripped) = text.strip_prefix(r"\\?\") {
        return PathBuf::from(stripped);
    }
    path
}

fn find_portable_hashcat_in_dir(base_dir: &Path) -> Option<(PathBuf, PathBuf)> {
    let hashcat_dir = normalize_working_dir(base_dir.join("hashcat"));
    #[cfg(windows)]
    let binary_names = ["hashcat.exe"];
    #[cfg(not(windows))]
    let binary_names = ["hashcat", "hashcat.bin"];

    for name in binary_names {
        let candidate = hashcat_dir.join(name);
        if candidate.is_file() {
            return Some((candidate, hashcat_dir));
        }
    }

    // Also support extracting an official archive directly inside hashcat/
    // (e.g. hashcat/hashcat-8.1.0/hashcat.exe) without requiring flattening.
    if let Ok(entries) = fs::read_dir(&hashcat_dir) {
        let mut subdirs: Vec<PathBuf> = entries
            .filter_map(Result::ok)
            .map(|entry| entry.path())
            .filter(|path| path.is_dir())
            .collect();
        subdirs.sort();
        for subdir in subdirs {
            let clean_subdir = normalize_working_dir(subdir);
            for name in binary_names {
                let candidate = clean_subdir.join(name);
                if candidate.is_file() {
                    return Some((candidate, clean_subdir));
                }
            }
        }
    }

    None
}

fn resolve_portable_hashcat(app: &AppHandle) -> Option<(PathBuf, PathBuf)> {
    if let Ok(resource_dir) = app.path().resource_dir() {
        if let Some(found) = find_portable_hashcat_in_dir(&resource_dir) {
            return Some(found);
        }
    }
    let exe_path = std::env::current_exe().ok()?;
    let exe_dir = exe_path.parent()?;
    find_portable_hashcat_in_dir(exe_dir)
}

fn probe_std_hashcat(
    program: &Path,
    working_dir: Option<&Path>,
    engine: &'static str,
    source: &'static str,
) -> Option<EngineInfo> {
    let output = make_std_command(program, working_dir)
        .arg("--version")
        .output()
        .ok()?;
    if !output.status.success() {
        return None;
    }
    let version = String::from_utf8_lossy(&output.stdout)
        .lines()
        .next()
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty());
    let devices = make_std_command(program, working_dir)
        .arg("-I")
        .output()
        .map(|o| {
            let combined = format!(
                "{}\n{}",
                String::from_utf8_lossy(&o.stdout),
                String::from_utf8_lossy(&o.stderr)
            );
            parse_hashcat_devices(&combined)
        })
        .unwrap_or_default();
    let gpu_available = devices.iter().any(|d| d.device_type == "gpu");
    Some(EngineInfo {
        available: true,
        engine,
        source,
        version,
        gpu_available,
        devices,
        default_device_mode: "gpu",
    })
}

async fn detect_engine_with_backend(app: &AppHandle) -> (EngineInfo, Option<HashcatBackend>) {
    if let Ok(command) = app.shell().sidecar("binaries/hashcat") {
        if let Ok(output) = command.arg("--version").output().await {
            if output.status.success() {
                let version = String::from_utf8_lossy(&output.stdout)
                    .lines()
                    .next()
                    .map(|s| s.trim().to_string())
                    .filter(|s| !s.is_empty());
                let devices = if let Ok(info_cmd) = app.shell().sidecar("binaries/hashcat") {
                    info_cmd
                        .arg("-I")
                        .output()
                        .await
                        .map(|o| {
                            let combined = format!(
                                "{}\n{}",
                                String::from_utf8_lossy(&o.stdout),
                                String::from_utf8_lossy(&o.stderr)
                            );
                            parse_hashcat_devices(&combined)
                        })
                        .unwrap_or_default()
                } else {
                    Vec::new()
                };
                let gpu_available = devices.iter().any(|d| d.device_type == "gpu");
                return (
                    EngineInfo {
                        available: true,
                        engine: "hashcat-sidecar",
                        source: "sidecar",
                        version,
                        gpu_available,
                        devices,
                        default_device_mode: "gpu",
                    },
                    Some(HashcatBackend::Sidecar),
                );
            }
        }
    }

    if let Some((program, hashcat_dir)) = resolve_portable_hashcat(app) {
        if let Some(info) = probe_std_hashcat(
            &program,
            Some(&hashcat_dir),
            "hashcat-sidecar",
            "sidecar",
        ) {
            return (
                info,
                Some(HashcatBackend::StdBinary {
                    program,
                    working_dir: Some(hashcat_dir),
                }),
            );
        }
    }

    let system_bin = PathBuf::from("hashcat");
    if let Some(info) = probe_std_hashcat(&system_bin, None, "hashcat-system", "system") {
        return (
            info,
            Some(HashcatBackend::StdBinary {
                program: system_bin,
                working_dir: None,
            }),
        );
    }

    (
        EngineInfo {
            available: false,
            engine: "browser",
            source: "none",
            version: None,
            gpu_available: false,
            devices: Vec::new(),
            default_device_mode: "gpu",
        },
        None,
    )
}

async fn detect_engine_details(app: &AppHandle) -> EngineInfo {
    detect_engine_with_backend(app).await.0
}

#[tauri::command]
async fn detect_hashcat_engine(app: AppHandle) -> Result<EngineInfo, String> {
    Ok(detect_engine_details(&app).await)
}

#[tauri::command]
async fn start_hashcat_job(
    app: AppHandle,
    state: State<'_, JobState>,
    job_id: String,
    hash_string: String,
    hashcat_mode: u32,
    attack: AttackSpec,
    device_mode: Option<String>,
    workload_profile: Option<u8>,
) -> Result<String, String> {
    if !valid_job_id(&job_id) {
        return Err("Hashcat jobId 无效。".into());
    }
    if hash_string.trim().is_empty() || hash_string.contains('\n') || hash_string.contains('\r') {
        return Err("Hashcat 哈希字符串必须为非空单行。".into());
    }
    if hashcat_mode == 0 {
        return Err("缺少有效的 Hashcat 模式编号。".into());
    }

    let (engine_info, backend) = detect_engine_with_backend(&app).await;
    if take_cancelled_job(&state.inner().cancelled_jobs, &job_id) {
        emit_complete(&app, &job_id, "cancelled", None, 0, 0, 0, None);
        return Ok("cancelled".into());
    }
    let Some(backend) = backend else {
        return Err("本机未检测到 Hashcat（内置 sidecar、应用目录 hashcat/ 或系统 PATH）。".into());
    };

    let chosen_device_mode = device_mode.unwrap_or_else(|| "gpu".to_string());
    let chosen_workload = workload_profile.unwrap_or(3);
    let device_args = build_device_and_workload_args(
        &chosen_device_mode,
        chosen_workload,
        engine_info.gpu_available,
    )?;

    let shared = state.inner().active.clone();
    if let Some(mut old) = shared.lock().map_err(|_| "任务状态锁失败")?.take() {
        old.cancelled = true;
        if let Some(child) = old.child.take() {
            child.kill();
        }
    }

    let temp_dir = create_temp_dir(&job_id)?;
    let mut temp_guard = TempDirGuard {
        path: temp_dir.clone(),
        disarmed: false,
    };
    let hash_file = temp_dir.join("target.hash");
    let wordlist_file = temp_dir.join("candidates.txt");
    let rule_file = temp_dir.join("naiwahashkey.rule");
    let out_file = temp_dir.join("recovered.txt");
    write_private_bytes(&hash_file, format!("{}\n", hash_string.trim()).as_bytes())?;

    let mut args: Vec<String> = vec![
        "-m".into(),
        hashcat_mode.to_string(),
        "--status".into(),
        "--status-json".into(),
        "--quiet".into(),
        "--potfile-disable".into(),
        "--outfile".into(),
        out_file.to_string_lossy().to_string(),
        "--outfile-format".into(),
        "2".into(),
    ];
    args.extend(device_args);

    match &attack {
        AttackSpec::Dictionary { candidates } => {
            write_candidate_lines(&wordlist_file, candidates.clone())?;
            args.extend([
                "-a".into(),
                "0".into(),
                hash_file.to_string_lossy().to_string(),
                wordlist_file.to_string_lossy().to_string(),
            ]);
        }
        AttackSpec::Mask { config } => {
            if config.mask.is_empty() || config.mask.chars().count() > 64 {
                return Err("掩码为空或超过 64 字符上限。".into());
            }
            args.extend(["-a".into(), "3".into()]);
            if !config.custom1.is_empty() {
                args.extend(["-1".into(), config.custom1.clone()]);
            }
            if !config.custom2.is_empty() {
                args.extend(["-2".into(), config.custom2.clone()]);
            }
            if !config.custom3.is_empty() {
                args.extend(["-3".into(), config.custom3.clone()]);
            }
            if !config.custom4.is_empty() {
                args.extend(["-4".into(), config.custom4.clone()]);
            }
            args.extend([hash_file.to_string_lossy().to_string(), config.mask.clone()]);
        }
        AttackSpec::Bruteforce { config } => {
            let (custom, mask) = brute_mask(config)?;
            args.extend([
                "-a".into(),
                "3".into(),
                "--increment".into(),
                format!("--increment-min={}", config.min_length),
                format!("--increment-max={}", config.max_length),
            ]);
            if let Some(charset) = custom {
                args.extend(["-1".into(), charset]);
            }
            args.extend([hash_file.to_string_lossy().to_string(), mask]);
        }
        AttackSpec::Rules { base_words, config } => {
            write_candidate_lines(&wordlist_file, base_words.clone())?;
            let rules = hashcat_rule_lines(config)?;
            write_private_bytes(&rule_file, format!("{}\n", rules.join("\n")).as_bytes())?;
            args.extend([
                "-a".into(),
                "0".into(),
                "-r".into(),
                rule_file.to_string_lossy().to_string(),
                hash_file.to_string_lossy().to_string(),
                wordlist_file.to_string_lossy().to_string(),
            ]);
        }
    }

    if take_cancelled_job(&state.inner().cancelled_jobs, &job_id) {
        emit_complete(&app, &job_id, "cancelled", None, 0, 0, 0, None);
        return Ok("cancelled".into());
    }

    let known_devices = engine_info.devices.clone();

    match backend {
        HashcatBackend::Sidecar => {
        let command = app
            .shell()
            .sidecar("binaries/hashcat")
            .map_err(|e| format!("无法定位 Hashcat sidecar：{e}"))?;
        let (mut rx, child) = command
            .args(args)
            .set_process_group(true)
            .kill_on_drop(true)
            .spawn()
            .map_err(|e| format!("hashcat 启动失败：{e}"))?;

        let active = ActiveJob {
            job_id: job_id.clone(),
            child: Some(ProcessHandle::Sidecar(child)),
            temp_dir: temp_dir.clone(),
            cancelled: false,
        };
        temp_guard.disarm();
        *shared.lock().map_err(|_| "任务状态锁失败")? = Some(active);

        let monitor_app = app.clone();
        let monitor_state = shared.clone();
        let monitor_job = job_id.clone();
        tauri::async_runtime::spawn(async move {
            let started = std::time::Instant::now();
            let mut last_progress = (0u64, 0u64);
            let mut stdout_buf = String::new();
            let mut stderr_lines: Vec<String> = Vec::new();
            let mut wait_error: Option<String> = None;

            let mut handle_status_json = |json: Value| {
                let progress = json.get("progress");
                let tried = progress.map(|v| number_field(v, 0)).unwrap_or(0);
                let total = progress.map(|v| number_field(v, 1)).unwrap_or(0);
                let speed: u64 = json
                    .get("devices")
                    .and_then(Value::as_array)
                    .map(|devices| {
                        devices
                            .iter()
                            .filter_map(|d| d.get("speed").and_then(Value::as_u64))
                            .sum()
                    })
                    .unwrap_or(0);
                let device_summary = summarize_status_devices(&json, &known_devices);
                last_progress = (tried, total);
                let _ = monitor_app.emit(
                    "hashcat-progress",
                    serde_json::json!({
                        "jobId": monitor_job,
                        "tried": tried,
                        "total": total,
                        "speed": speed,
                        "elapsedMs": started.elapsed().as_millis() as u64,
                        "deviceSummary": device_summary,
                    }),
                );
            };

            while let Some(event) = rx.recv().await {
                match event {
                    CommandEvent::Stdout(bytes) => {
                        for json in drain_json_lines(&mut stdout_buf, &bytes) {
                            handle_status_json(json);
                        }
                    }
                    CommandEvent::Stderr(bytes) => {
                        let line = String::from_utf8_lossy(&bytes).trim().to_string();
                        if !line.is_empty() {
                            stderr_lines.push(line);
                            if stderr_lines.len() > 4 {
                                stderr_lines.remove(0);
                            }
                        }
                    }
                    CommandEvent::Error(error) => wait_error = Some(error),
                    CommandEvent::Terminated(payload) => {
                        if let Some(json) = flush_json_line(&mut stdout_buf) {
                            handle_status_json(json);
                        }
                        let (cancelled, present) = {
                            let guard = monitor_state.lock().ok();
                            match guard.as_ref().and_then(|g| g.as_ref()) {
                                Some(job) if job.job_id == monitor_job => (job.cancelled, true),
                                _ => (false, false),
                            }
                        };
                        if !present {
                            break;
                        }
                        let password = fs::read_to_string(&out_file).ok().and_then(|text| {
                            text.lines()
                                .next()
                                .map(str::trim_end)
                                .filter(|line| !line.is_empty() || text.contains('\n'))
                                .map(str::to_string)
                        });
                        let _ = take_active(&monitor_state, &monitor_job);
                        let elapsed = started.elapsed().as_millis() as u64;
                        if cancelled {
                            emit_complete(
                                &monitor_app,
                                &monitor_job,
                                "cancelled",
                                None,
                                last_progress.0,
                                last_progress.1,
                                elapsed,
                                None,
                            );
                        } else if let Some(found) = password {
                            emit_complete(
                                &monitor_app,
                                &monitor_job,
                                "found",
                                Some(found),
                                last_progress.0.max(1),
                                last_progress.1,
                                elapsed,
                                None,
                            );
                        } else if payload.code == Some(0) || payload.code == Some(1) {
                            emit_complete(
                                &monitor_app,
                                &monitor_job,
                                "exhausted",
                                None,
                                last_progress.0,
                                last_progress.1,
                                elapsed,
                                None,
                            );
                        } else {
                            let detail = wait_error
                                .clone()
                                .or_else(|| {
                                    if stderr_lines.is_empty() {
                                        None
                                    } else {
                                        Some(stderr_lines.join("；"))
                                    }
                                })
                                .unwrap_or_else(|| {
                                    format!(
                                        "hashcat 异常退出（code={:?}, signal={:?}）。",
                                        payload.code, payload.signal
                                    )
                                });
                            emit_complete(
                                &monitor_app,
                                &monitor_job,
                                "error",
                                None,
                                last_progress.0,
                                last_progress.1,
                                elapsed,
                                Some(detail),
                            );
                        }
                        break;
                    }
                    _ => {}
                }
            }
        });
        }
        HashcatBackend::StdBinary {
            program,
            working_dir,
        } => {
            let mut child = make_std_command(&program, working_dir.as_deref())
                .args(&args)
                .stdin(Stdio::piped())
                .stdout(Stdio::piped())
                .stderr(Stdio::piped())
                .spawn()
                .map_err(|e| format!("hashcat 启动失败：{e}"))?;
        let stdin = child.stdin.take();
        let stdout = child.stdout.take();
        let stderr = child.stderr.take();

        let active = ActiveJob {
            job_id: job_id.clone(),
            child: Some(ProcessHandle::System { child, stdin }),
            temp_dir: temp_dir.clone(),
            cancelled: false,
        };
        temp_guard.disarm();
        *shared.lock().map_err(|_| "任务状态锁失败")? = Some(active);

        let monitor_app = app.clone();
        let monitor_state = shared.clone();
        let monitor_job = job_id.clone();
        std::thread::spawn(move || {
            let started = std::time::Instant::now();
            let last_progress = Arc::new(Mutex::new((0u64, 0u64)));
            let stderr_buf = Arc::new(Mutex::new(Vec::<String>::new()));

            let stderr_handle = stderr.map(|err_pipe| {
                let stderr_buf_clone = stderr_buf.clone();
                std::thread::spawn(move || {
                    for line in BufReader::new(err_pipe).lines().map_while(Result::ok) {
                        let trimmed = line.trim().to_string();
                        if !trimmed.is_empty() {
                            if let Ok(mut guard) = stderr_buf_clone.lock() {
                                guard.push(trimmed);
                                if guard.len() > 4 {
                                    guard.remove(0);
                                }
                            }
                        }
                    }
                })
            });

            if let Some(out_pipe) = stdout {
                for line in BufReader::new(out_pipe).lines().map_while(Result::ok) {
                    if let Ok(json) = serde_json::from_str::<Value>(line.trim()) {
                        let progress = json.get("progress");
                        let tried = progress.map(|v| number_field(v, 0)).unwrap_or(0);
                        let total = progress.map(|v| number_field(v, 1)).unwrap_or(0);
                        let speed: u64 = json
                            .get("devices")
                            .and_then(Value::as_array)
                            .map(|devices| {
                                devices
                                    .iter()
                                    .filter_map(|d| d.get("speed").and_then(Value::as_u64))
                                    .sum()
                            })
                            .unwrap_or(0);
                        let device_summary = summarize_status_devices(&json, &known_devices);
                        if let Ok(mut p) = last_progress.lock() {
                            *p = (tried, total);
                        }
                        let _ = monitor_app.emit(
                            "hashcat-progress",
                            serde_json::json!({
                                "jobId": monitor_job,
                                "tried": tried,
                                "total": total,
                                "speed": speed,
                                "elapsedMs": started.elapsed().as_millis() as u64,
                                "deviceSummary": device_summary,
                            }),
                        );
                    }
                }
            }

            if let Some(handle) = stderr_handle {
                let _ = handle.join();
            }

            // Poll child.try_wait() while holding monitor_state only briefly per check
            // so pause/resume/cancel/start never block behind a slow process exit.
            let mut exit_code: Option<i32> = None;
            loop {
                let poll_result = {
                    if let Ok(mut guard) = monitor_state.lock() {
                        match guard.as_mut() {
                            Some(job) if job.job_id == monitor_job => {
                                if job.cancelled {
                                    Some(Ok(None))
                                } else {
                                    match job.child.as_mut() {
                                        Some(ProcessHandle::System { child, .. }) => match child.try_wait() {
                                            Ok(Some(status)) => Some(Ok(status.code())),
                                            Ok(None) => None,
                                            Err(_) => Some(Err(())),
                                        },
                                        _ => Some(Ok(None)),
                                    }
                                }
                            }
                            _ => Some(Ok(None)),
                        }
                    } else {
                        Some(Err(()))
                    }
                };
                match poll_result {
                    Some(Ok(code)) => {
                        exit_code = code;
                        break;
                    }
                    Some(Err(())) => break,
                    None => std::thread::sleep(Duration::from_millis(15)),
                }
            }

            let (cancelled, present) = {
                let guard = monitor_state.lock().ok();
                match guard.as_ref().and_then(|g| g.as_ref()) {
                    Some(job) if job.job_id == monitor_job => (job.cancelled, true),
                    _ => (false, false),
                }
            };
            if !present {
                return;
            }
            let password = fs::read_to_string(&out_file).ok().and_then(|text| {
                text.lines()
                    .next()
                    .map(str::trim_end)
                    .filter(|line| !line.is_empty() || text.contains('\n'))
                    .map(str::to_string)
            });
            let _ = take_active(&monitor_state, &monitor_job);
            let elapsed = started.elapsed().as_millis() as u64;
            let (tried, total) = last_progress.lock().map(|p| *p).unwrap_or((0, 0));
            if cancelled {
                emit_complete(&monitor_app, &monitor_job, "cancelled", None, tried, total, elapsed, None);
            } else if let Some(found) = password {
                emit_complete(&monitor_app, &monitor_job, "found", Some(found), tried.max(1), total, elapsed, None);
            } else if exit_code == Some(0) || exit_code == Some(1) {
                emit_complete(&monitor_app, &monitor_job, "exhausted", None, tried, total, elapsed, None);
            } else {
                let err_lines = stderr_buf.lock().map(|g| g.clone()).unwrap_or_default();
                let detail = if err_lines.is_empty() {
                    format!("hashcat 异常退出（code={:?}）。", exit_code)
                } else {
                    err_lines.join("；")
                };
                emit_complete(&monitor_app, &monitor_job, "error", None, tried, total, elapsed, Some(detail));
            }
        });
        }
    }

    Ok("started".into())
}

#[tauri::command]
fn pause_hashcat_job(state: State<'_, JobState>, job_id: String) -> Result<(), String> {
    let mut guard = state.inner().active.lock().map_err(|_| "任务状态锁失败")?;
    let job = guard
        .as_mut()
        .filter(|job| job.job_id == job_id)
        .ok_or_else(|| "未找到运行中的 Hashcat 任务。".to_string())?;
    job.child
        .as_mut()
        .ok_or_else(|| "Hashcat 子进程已结束。".to_string())?
        .write_stdin(b"p")
        .map_err(|e| format!("无法暂停 Hashcat：{e}"))
}

#[tauri::command]
fn resume_hashcat_job(state: State<'_, JobState>, job_id: String) -> Result<(), String> {
    let mut guard = state.inner().active.lock().map_err(|_| "任务状态锁失败")?;
    let job = guard
        .as_mut()
        .filter(|job| job.job_id == job_id)
        .ok_or_else(|| "未找到运行中的 Hashcat 任务。".to_string())?;
    job.child
        .as_mut()
        .ok_or_else(|| "Hashcat 子进程已结束。".to_string())?
        .write_stdin(b"r")
        .map_err(|e| format!("无法恢复 Hashcat：{e}"))
}

#[tauri::command]
fn cancel_hashcat_job(
    app: AppHandle,
    state: State<'_, JobState>,
    job_id: String,
) -> Result<(), String> {
    let shared = state.inner().active.clone();
    if cancel_job_impl(&app, &shared, &job_id) {
        return Ok(());
    }
    if valid_job_id(&job_id) {
        record_cancelled_job(&state.inner().cancelled_jobs, &job_id);
    }
    Err("未找到运行中的 Hashcat 任务。".into())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app = tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .manage(JobState::default())
        .invoke_handler(tauri::generate_handler![
            detect_hashcat_engine,
            start_hashcat_job,
            pause_hashcat_job,
            resume_hashcat_job,
            cancel_hashcat_job
        ])
        .build(tauri::generate_context!())
        .expect("error while building NaiwaHashKey");

    app.run(|app_handle, event| {
        if matches!(event, tauri::RunEvent::Exit) {
            if let Some(state) = app_handle.try_state::<JobState>() {
                if let Ok(mut guard) = state.inner().active.lock() {
                    if let Some(mut job) = guard.take() {
                        job.cancelled = true;
                        if let Some(child) = job.child.take() {
                            child.kill();
                        }
                    }
                }
            }
        }
    });
}

#[cfg(test)]
mod tests {
    use super::*;

    fn rules_config(enabled_rules: &[&str], include_original: bool) -> RulesConfig {
        RulesConfig {
            enabled_rules: enabled_rules.iter().map(|rule| (*rule).to_string()).collect(),
            include_original,
        }
    }

    #[test]
    fn hashcat_rules_cover_all_presets_without_candidate_expansion() {
        let lines = hashcat_rule_lines(&rules_config(
            &[
                "capitalize",
                "upper",
                "lower",
                "reverse",
                "duplicate",
                "appendDigits",
                "appendYears",
                "appendSymbols",
                "leet",
            ],
            true,
        ))
        .unwrap();
        assert_eq!(lines[0], ":");
        assert_eq!(
            lines[1..6].iter().map(String::as_str).collect::<Vec<_>>(),
            vec!["c", "u", "l", "r", "d"]
        );
        assert!(lines.contains(&"$1".to_string()));
        assert!(lines.contains(&"$1 $2 $3".to_string()));
        assert!(lines.contains(&"$2 $0 $2 $6".to_string()));
        assert!(lines.contains(&"$1 $2 $3 $!".to_string()));
        assert!(lines.contains(&"sa4 sA4 se3 sE3 si1 sI1 so0 sO0 ss5 sS5".to_string()));
    }

    #[test]
    fn hashcat_rules_reject_unknown_presets_and_empty_rule_sets() {
        assert!(hashcat_rule_lines(&rules_config(&["not-a-rule"], true)).is_err());
        assert!(hashcat_rule_lines(&rules_config(&[], false)).is_err());
    }

    #[test]
    fn parse_hashcat_devices_detects_gpu_and_cpu_entries() {
        let sample = "\
CUDA Info:
==========

CUDA.Version.: 12.4

Backend Device ID #1
  Name...........: NVIDIA GeForce RTX 4090
  Processor(s)...: 128

OpenCL Info:
============

OpenCL Platform ID #1
  Backend Device ID #2
    Type...........: CPU
    Name...........: Intel(R) Xeon(R) CPU
";
        let devices = parse_hashcat_devices(sample);
        assert_eq!(devices.len(), 2);
        assert_eq!(devices[0].id, 1);
        assert_eq!(devices[0].device_type, "gpu");
        assert_eq!(devices[0].name, "NVIDIA GeForce RTX 4090");
        assert_eq!(devices[1].id, 2);
        assert_eq!(devices[1].device_type, "cpu");
    }

    #[test]
    fn parse_hashcat_devices_handles_tesla_t4_and_skips_opencl_aliases() {
        let sample = "\
CUDA Info:
==========

CUDA.Version.: 13.0

Backend Device ID #1
  Name...........: Tesla T4
  Processor(s)...: 40

OpenCL Info:
============

OpenCL Platform ID #1
  Vendor..: NVIDIA Corporation
  Name....: NVIDIA CUDA
  Version.: OpenCL 3.0 CUDA 13.0.97

  Backend Device ID #2 (Alias: #1)
    Type...........: GPU
    Vendor.ID......: 32
    Name...........: Tesla T4

OpenCL Platform ID #2
  Vendor..: The pocl project
  Name....: Portable Computing Language
  Version.: OpenCL 3.0 PoCL

  Backend Device ID #3
    Type...........: CPU
    Name...........: cpu-skylake-avx512-Intel(R) Xeon(R) CPU @ 2.00GHz
";
        let devices = parse_hashcat_devices(sample);
        assert_eq!(devices.len(), 2);
        assert_eq!(devices[0].id, 1);
        assert_eq!(devices[0].device_type, "gpu");
        assert_eq!(devices[0].name, "Tesla T4");
        assert_eq!(devices[1].id, 3);
        assert_eq!(devices[1].device_type, "cpu");
        assert!(devices[1].name.contains("Xeon"));
    }

    #[test]
    fn find_portable_hashcat_discovers_local_hashcat_directory() {
        let base = create_temp_dir("portable-test").unwrap();
        let hc_dir = base.join("hashcat");
        fs::create_dir_all(&hc_dir).unwrap();
        #[cfg(windows)]
        let bin = hc_dir.join("hashcat.exe");
        #[cfg(not(windows))]
        let bin = hc_dir.join("hashcat");
        fs::write(&bin, b"stub").unwrap();
        let found = find_portable_hashcat_in_dir(&base);
        assert_eq!(found, Some((bin, hc_dir)));
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn find_portable_hashcat_supports_nested_archive_folder() {
        let base = create_temp_dir("portable-nested-test").unwrap();
        let nested_dir = base.join("hashcat").join("hashcat-8.1.0");
        fs::create_dir_all(&nested_dir).unwrap();
        #[cfg(windows)]
        let bin = nested_dir.join("hashcat.exe");
        #[cfg(not(windows))]
        let bin = nested_dir.join("hashcat");
        fs::write(&bin, b"stub").unwrap();
        let found = find_portable_hashcat_in_dir(&base);
        assert_eq!(found, Some((bin, nested_dir)));
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn normalize_working_dir_strips_windows_verbatim_prefix() {
        assert_eq!(
            normalize_working_dir(PathBuf::from(r"\\?\C:\Program Files\NaiwaHashKey\hashcat")),
            PathBuf::from(r"C:\Program Files\NaiwaHashKey\hashcat")
        );
        assert_eq!(
            normalize_working_dir(PathBuf::from(r"\\?\UNC\server\share\hashcat")),
            PathBuf::from(r"\\server\share\hashcat")
        );
    }

    #[test]
    fn number_field_clamps_wide_128_bit_progress_strings() {
        let json = serde_json::json!(["340282366920938463463374607431768211455", 42]);
        assert_eq!(number_field(&json, 0), u64::MAX);
        assert_eq!(number_field(&json, 1), 42);
    }

    #[test]
    fn build_device_and_workload_args_enforces_gpu_default_and_fallbacks() {
        assert_eq!(
            build_device_and_workload_args("gpu", 3, true).unwrap(),
            vec!["-w", "3", "-D", "2"]
        );
        assert!(build_device_and_workload_args("gpu", 3, false).is_err());
        assert_eq!(
            build_device_and_workload_args("auto", 3, true).unwrap(),
            vec!["-w", "3", "-D", "2"]
        );
        assert_eq!(
            build_device_and_workload_args("auto", 2, false).unwrap(),
            vec!["-w", "2"]
        );
        assert_eq!(
            build_device_and_workload_args("cpu", 1, true).unwrap(),
            vec!["-w", "1", "-D", "1"]
        );
        assert!(build_device_and_workload_args("gpu", 5, true).is_err());
    }

    #[test]
    fn brute_mask_escapes_literal_question_mark_in_custom_charset() {
        let config = BruteConfig {
            digits: true,
            lower: false,
            upper: false,
            symbols: false,
            custom_chars: "a?b".into(),
            min_length: 1,
            max_length: 3,
        };
        let (charset, mask) = brute_mask(&config).unwrap();
        assert_eq!(charset.unwrap(), "0123456789a??b");
        assert_eq!(mask, "?1?1?1");
    }

    #[test]
    fn drain_json_lines_handles_split_and_multi_record_chunks() {
        let mut buf = String::new();
        let part1 = br#"{"progress":[1,10],"devices":[{"speed":50}"#;
        let part2 = b"]}\n{\"progress\":[2,10]}\n{\"progress\":[3,10]}";
        assert!(drain_json_lines(&mut buf, part1).is_empty());
        let rows = drain_json_lines(&mut buf, part2);
        assert_eq!(rows.len(), 2);
        assert_eq!(rows[0]["progress"][0], 1);
        assert_eq!(rows[1]["progress"][0], 2);
        let tail = flush_json_line(&mut buf).unwrap();
        assert_eq!(tail["progress"][0], 3);
        assert!(flush_json_line(&mut buf).is_none());
    }

    #[test]
    fn cancelled_job_tracker_records_and_consumes_pending_cancellations() {
        let queue = Arc::new(Mutex::new(VecDeque::new()));
        record_cancelled_job(&queue, "job-early-cancel");
        assert!(take_cancelled_job(&queue, "job-early-cancel"));
        assert!(!take_cancelled_job(&queue, "job-early-cancel"));
    }
}
