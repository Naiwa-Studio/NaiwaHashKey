export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes;
  let unit = "B";
  for (const next of units) {
    if (value < 1024) break;
    value /= 1024;
    unit = next;
  }
  return `${value.toFixed(value >= 100 ? 0 : 1)} ${unit}`;
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat("zh-CN").format(Math.round(n));
}

export function formatBigCount(n: bigint): string {
  if (n <= 0n) return "0";
  if (n < 1_000_000_000n) {
    return new Intl.NumberFormat("zh-CN").format(Number(n));
  }
  const s = n.toString();
  const exp = s.length - 1;
  const mantissa = `${s[0]}.${s.slice(1, 3)}`;
  return `${mantissa} × 10^${exp}`;
}

export function formatDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return "--";
  if (ms < 1000) return `${Math.max(1, Math.round(ms))} ms`;
  const totalSec = ms / 1000;
  if (totalSec < 60) return `${totalSec.toFixed(1)} 秒`;
  const mins = Math.floor(totalSec / 60);
  const secs = Math.floor(totalSec % 60);
  if (mins < 60) return `${mins} 分 ${secs} 秒`;
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  return `${hours} 时 ${remMins} 分`;
}

export function formatEta(seconds: number | null): string {
  if (seconds === null || !Number.isFinite(seconds) || seconds < 0) return "计算中…";
  if (seconds < 1) return "< 1 秒";
  return formatDuration(seconds * 1000);
}

export function formatSpeed(perSec: number): string {
  if (!Number.isFinite(perSec) || perSec <= 0) return "0 /秒";
  if (perSec >= 1_000_000) return `${(perSec / 1_000_000).toFixed(2)}M /秒`;
  if (perSec >= 1_000) return `${(perSec / 1_000).toFixed(1)}k /秒`;
  return `${Math.round(perSec)} /秒`;
}

export function formatDateTime(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
