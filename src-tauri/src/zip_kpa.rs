use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::Instant;

const CRC32_POLY: u32 = 0xedb8_8320;
const MULT: u32 = 134_775_813; // 0x08088405
const MULT_INV: u32 = 0xd94f_a8cd; // MULT * MULT_INV == 1 (mod 2^32)
const MAX_Z_REDUCE_BYTES: usize = 65_536;

#[derive(Clone, Debug)]
pub struct ZipKpaProgressUpdate {
    pub phase: &'static str, // "z-reduce" | "search"
    pub done: usize,
    pub total: usize,
    pub z_candidates_remaining: usize,
    pub speed: f64,
    pub elapsed_ms: u64,
    pub eta_seconds: Option<f64>,
}

#[derive(Clone, Debug)]
pub struct ZipKpaOutcome {
    pub status: &'static str, // "found" | "not_found" | "cancelled" | "error"
    pub candidates: Vec<[u32; 3]>,
    pub z_candidates_checked: usize,
    pub z_candidates_total: usize,
    pub elapsed_ms: u64,
    pub error_message: Option<String>,
}

struct KpaTables {
    crc_tab: [u32; 256],
    crc_inv: [u8; 256],
    z14_for_k: Vec<[u16; 64]>,
    /// Indexed by `(k << 6) | top6`, storing packed `(idx6 << 16) | z14`.
    z14_by_k_top6: Vec<Vec<u32>>,
    /// Combined `msb_prod[need]` + `msb_prod[need - 1]` in a flat cache-friendly array.
    msb_prod_pair: [[u8; 4]; 256],
    msb_prod_pair_len: [u8; 256],
    /// Combined `msb_prod_inv[need - 1..=need + 1]` in a flat cache-friendly array.
    msb_inv_triple: [[u8; 6]; 256],
    msb_inv_triple_len: [u8; 256],
}

impl KpaTables {
    fn new() -> Self {
        let mut crc_tab = [0u32; 256];
        let mut crc_inv = [0u8; 256];
        for n in 0..256u32 {
            let mut c = n;
            for _ in 0..8 {
                c = if (c & 1) != 0 {
                    CRC32_POLY ^ (c >> 1)
                } else {
                    c >> 1
                };
            }
            crc_tab[n as usize] = c;
            crc_inv[(c >> 24) as usize] = n as u8;
        }

        let mut z14_lists: Vec<Vec<u16>> = vec![Vec::with_capacity(64); 256];
        let mut z14_by_k_top6: Vec<Vec<u32>> = vec![Vec::new(); 256 * 64];
        for z14 in (0u32..0x10000).step_by(4) {
            let temp = z14 | 2;
            let k = ((temp.wrapping_mul(temp ^ 1)) >> 8) as u8;
            let idx6 = z14_lists[k as usize].len() as u32;
            z14_lists[k as usize].push(z14 as u16);
            let top6 = ((z14 >> 10) & 0x3f) as usize;
            z14_by_k_top6[((k as usize) << 6) | top6].push((idx6 << 16) | z14);
        }

        let z14_for_k: Vec<[u16; 64]> = z14_lists
            .into_iter()
            .map(|v| {
                let mut arr = [0u16; 64];
                arr.copy_from_slice(&v[..64]);
                arr
            })
            .collect();

        let mut msb_prod: Vec<Vec<u8>> = vec![Vec::new(); 256];
        let mut msb_prod_inv: Vec<Vec<u8>> = vec![Vec::new(); 256];
        for b in 0..256u32 {
            let p = (b.wrapping_mul(MULT) >> 24) as usize;
            msb_prod[p].push(b as u8);
            let pi = (b.wrapping_mul(MULT_INV) >> 24) as usize;
            msb_prod_inv[pi].push(b as u8);
        }

        let mut msb_prod_pair = [[0u8; 4]; 256];
        let mut msb_prod_pair_len = [0u8; 256];
        let mut msb_inv_triple = [[0u8; 6]; 256];
        let mut msb_inv_triple_len = [0u8; 256];
        for need in 0..256usize {
            let mut p_len = 0usize;
            for carry in [0u8, 1u8] {
                for &v in &msb_prod[(need as u8).wrapping_sub(carry) as usize] {
                    msb_prod_pair[need][p_len] = v;
                    p_len += 1;
                }
            }
            msb_prod_pair_len[need] = p_len as u8;

            let mut i_len = 0usize;
            for off in [255u8, 0u8, 1u8] {
                for &v in &msb_prod_inv[(need as u8).wrapping_add(off) as usize] {
                    msb_inv_triple[need][i_len] = v;
                    i_len += 1;
                }
            }
            msb_inv_triple_len[need] = i_len as u8;
        }

        Self {
            crc_tab,
            crc_inv,
            z14_for_k,
            z14_by_k_top6,
            msb_prod_pair,
            msb_prod_pair_len,
            msb_inv_triple,
            msb_inv_triple_len,
        }
    }
}

#[inline(always)]
fn keystream_byte(z: u32) -> u8 {
    let temp = z | 2;
    (temp.wrapping_mul(temp ^ 1) >> 8) as u8
}

#[inline(always)]
fn crc32_update(crc_tab: &[u32; 256], crc: u32, byte: u8) -> u32 {
    (crc >> 8) ^ crc_tab[((crc ^ byte as u32) & 0xff) as usize]
}

#[inline(always)]
fn update_keys(crc_tab: &[u32; 256], keys: &mut [u32; 3], plain: u8) {
    keys[0] = crc32_update(crc_tab, keys[0], plain);
    keys[1] = keys[1].wrapping_add(keys[0] & 0xff);
    keys[1] = keys[1].wrapping_mul(MULT).wrapping_add(1);
    keys[2] = crc32_update(crc_tab, keys[2], (keys[1] >> 24) as u8);
}

fn rewind_keys(tables: &KpaTables, mut keys: [u32; 3], ciphertext: &[u8], pos: usize) -> [u32; 3] {
    for i in (0..pos).rev() {
        let idx_z = tables.crc_inv[(keys[2] >> 24) as usize];
        let z_prev =
            ((keys[2] ^ tables.crc_tab[idx_z as usize]) << 8) | (idx_z ^ (keys[1] >> 24) as u8) as u32;
        let p = ciphertext[i] ^ keystream_byte(z_prev);
        let y_prev = keys[1]
            .wrapping_sub(1)
            .wrapping_mul(MULT_INV)
            .wrapping_sub(keys[0] & 0xff);
        let idx_x = tables.crc_inv[(keys[0] >> 24) as usize];
        let x_prev = ((keys[0] ^ tables.crc_tab[idx_x as usize]) << 8) | (idx_x ^ p) as u32;
        keys = [x_prev, y_prev, z_prev];
    }
    keys
}

fn verify_header_and_stream(
    tables: &KpaTables,
    initial_keys: [u32; 3],
    ciphertext: &[u8],
    plaintext: &[u8],
    offset: usize,
    check_byte: u8,
) -> bool {
    if ciphertext.len() < 12 {
        return false;
    }
    let mut keys = initial_keys;
    for i in 0..12 {
        let p = ciphertext[i] ^ keystream_byte(keys[2]);
        if i == 11 && p != check_byte {
            return false;
        }
        update_keys(&tables.crc_tab, &mut keys, p);
    }
    // Check additional plaintext bytes forward if offset >= 12 (or from 12 onwards)
    let verify_end = (offset + plaintext.len()).min(ciphertext.len()).min(offset + 64);
    for pos in 12..verify_end {
        let p = ciphertext[pos] ^ keystream_byte(keys[2]);
        if pos >= offset && p != plaintext[pos - offset] {
            return false;
        }
        update_keys(&tables.crc_tab, &mut keys, p);
    }
    true
}

fn reduce_z_candidates<F>(
    tables: &KpaTables,
    keystream: &[u8],
    cancel: &AtomicBool,
    started_at: Instant,
    on_progress: &F,
) -> Option<Vec<u32>>
where
    F: Fn(ZipKpaProgressUpdate) + Send + Sync,
{
    let limit = keystream.len().min(MAX_Z_REDUCE_BYTES);
    let start_idx = limit - 1;
    let target_idx = 11usize;
    let total_steps = start_idx.saturating_sub(target_idx);

    let z14_init = &tables.z14_for_k[keystream[start_idx] as usize];
    let mut cur = Vec::with_capacity(1 << 22);
    for hi in 0..0x10000u32 {
        let hi_shifted = hi << 16;
        for &z14 in z14_init.iter() {
            cur.push(hi_shifted | z14 as u32);
        }
    }

    on_progress(ZipKpaProgressUpdate {
        phase: "z-reduce",
        done: 0,
        total: total_steps.max(1),
        z_candidates_remaining: cur.len(),
        speed: 0.0,
        elapsed_ms: started_at.elapsed().as_millis() as u64,
        eta_seconds: None,
    });

    if total_steps == 0 {
        return Some(cur);
    }

    let mut bitset = vec![0u8; 1 << 19]; // 512 KB
    let mut next = Vec::with_capacity(1 << 22);
    let mut last_report = Instant::now();

    for i in (target_idx + 1..=start_idx).rev() {
        if cancel.load(Ordering::Relaxed) {
            return None;
        }
        bitset.fill(0);
        next.clear();
        let k_prev_base = (keystream[i - 1] as usize) << 6;

        for &zi in &cur {
            let idx = tables.crc_inv[(zi >> 24) as usize] as usize;
            let z_prev_top22 = ((zi ^ tables.crc_tab[idx]) << 8) & 0xffff_fc00;
            let top6 = ((z_prev_top22 >> 10) & 0x3f) as usize;
            let hi_prev = (z_prev_top22 >> 16) as usize;
            let hi_shifted = (hi_prev as u32) << 16;
            let hi_bit_base = hi_prev << 6;

            for &packed in &tables.z14_by_k_top6[k_prev_base | top6] {
                let idx6 = (packed >> 16) as usize;
                let bit_pos = hi_bit_base | idx6;
                let byte_idx = bit_pos >> 3;
                let mask = 1u8 << (bit_pos & 7);
                if (bitset[byte_idx] & mask) == 0 {
                    bitset[byte_idx] |= mask;
                    next.push(hi_shifted | (packed & 0xffff));
                }
            }
        }

        std::mem::swap(&mut cur, &mut next);
        let done_steps = start_idx - i + 1;
        if last_report.elapsed().as_millis() >= 100 || done_steps == total_steps {
            let elapsed_ms = started_at.elapsed().as_millis() as u64;
            let speed = if elapsed_ms > 0 {
                (done_steps as f64 / elapsed_ms as f64) * 1000.0
            } else {
                0.0
            };
            let eta = if speed > 0.0 && total_steps > done_steps {
                Some((total_steps - done_steps) as f64 / speed)
            } else {
                None
            };
            on_progress(ZipKpaProgressUpdate {
                phase: "z-reduce",
                done: done_steps,
                total: total_steps,
                z_candidates_remaining: cur.len(),
                speed,
                elapsed_ms,
                eta_seconds: eta,
            });
            last_report = Instant::now();
        }
    }

    Some(cur)
}

#[inline]
#[allow(clippy::too_many_arguments)]
fn check_xy_and_verify(
    tables: &KpaTables,
    y8: u32,
    z8: u32,
    lsb_x8: u8,
    lsb_x9: u8,
    lsb_x10: u8,
    lsb_x11: u8,
    keystream: &[u8],
    plaintext: &[u8],
    ciphertext: &[u8],
    offset: usize,
    check_byte: u8,
) -> Option<[u32; 3]> {
    let t8 = tables.crc_tab[(lsb_x8 ^ plaintext[8]) as usize];
    let t9 = tables.crc_tab[(lsb_x9 ^ plaintext[9]) as usize];
    let t10 = tables.crc_tab[(lsb_x10 ^ plaintext[10]) as usize];

    let b0 = lsb_x8 as u32;
    let b1 = ((lsb_x9 as u32) ^ (t8 & 0xff)) & 0xff;
    let b2 = ((lsb_x10 as u32) ^ ((t8 >> 8) & 0xff) ^ (t9 & 0xff)) & 0xff;
    let b3 = ((lsb_x11 as u32) ^ ((t8 >> 16) & 0xff) ^ ((t9 >> 8) & 0xff) ^ (t10 & 0xff)) & 0xff;
    let x8 = b0 | (b1 << 8) | (b2 << 16) | (b3 << 24);

    let mut x = x8;
    let mut y = y8;
    let mut z = z8;
    for j in (0..8).rev() {
        let idx_z = tables.crc_inv[(z >> 24) as usize];
        let z_prev =
            ((z ^ tables.crc_tab[idx_z as usize]) << 8) | (idx_z ^ (y >> 24) as u8) as u32;
        if keystream_byte(z_prev) != keystream[j] {
            return None;
        }
        let y_prev = y
            .wrapping_sub(1)
            .wrapping_mul(MULT_INV)
            .wrapping_sub(x & 0xff);
        let idx_x = tables.crc_inv[(x >> 24) as usize];
        let x_prev = ((x ^ tables.crc_tab[idx_x as usize]) << 8) | (idx_x ^ plaintext[j]) as u32;
        x = x_prev;
        y = y_prev;
        z = z_prev;
    }

    let initial = rewind_keys(tables, [x, y, z], ciphertext, offset);
    if verify_header_and_stream(tables, initial, ciphertext, plaintext, offset, check_byte) {
        Some(initial)
    } else {
        None
    }
}

#[allow(clippy::too_many_arguments)]
fn search_y_from_msbs(
    tables: &KpaTables,
    y_msb: &[u8; 12],
    z8: u32,
    keystream: &[u8],
    plaintext: &[u8],
    ciphertext: &[u8],
    offset: usize,
    check_byte: u8,
    stop_on_first: bool,
    out: &mut Vec<[u32; 3]>,
) {
    let m11 = y_msb[11];
    let m10 = y_msb[10];
    let m9 = y_msb[9];
    let m8 = y_msb[8];
    let m7 = y_msb[7];
    let m6 = y_msb[6];

    let m10_plus1 = m10.wrapping_add(1);
    let m9_plus1 = m9.wrapping_add(1);
    let m8_plus1 = m8.wrapping_add(1);
    let m7_plus1 = m7.wrapping_add(1);
    let m6_plus1 = m6.wrapping_add(1);

    for iter in 0..=65_536u32 {
        let v11_hi = if iter < 65_536 {
            ((m10 as u32) << 24) | (iter << 8)
        } else {
            (m10_plus1 as u32) << 24
        };
        let base11 = v11_hi.wrapping_mul(MULT).wrapping_add(1);
        let need11 = m11.wrapping_sub((base11 >> 24) as u8) as usize;
        let len11 = tables.msb_prod_pair_len[need11] as usize;

        for &v0 in &tables.msb_prod_pair[need11][..len11] {
            let y11 = base11.wrapping_add((v0 as u32).wrapping_mul(MULT));
            if (y11 >> 24) as u8 != m11 {
                continue;
            }
            let v11 = v11_hi | (v0 as u32);

            let base10 = v11.wrapping_sub(256).wrapping_mul(MULT_INV);
            let need10 = m9.wrapping_sub((base10 >> 24) as u8) as usize;
            let len10 = tables.msb_inv_triple_len[need10] as usize;
            for &d11 in &tables.msb_inv_triple[need10][..len10] {
                let v10 = base10.wrapping_add((d11 as u32).wrapping_mul(MULT_INV));
                let v10_msb = (v10 >> 24) as u8;
                if v10_msb != m9 && !(v10_msb == m9_plus1 && (v10 & 0x00ff_ffff) < 256) {
                    continue;
                }
                let lsb_x11 = 255u8 - d11;
                let y10 = v11.wrapping_sub(lsb_x11 as u32);
                if (y10 >> 24) as u8 != m10 {
                    continue;
                }

                let base9 = v10.wrapping_sub(256).wrapping_mul(MULT_INV);
                let need9 = m8.wrapping_sub((base9 >> 24) as u8) as usize;
                let len9 = tables.msb_inv_triple_len[need9] as usize;
                for &d10 in &tables.msb_inv_triple[need9][..len9] {
                    let v9 = base9.wrapping_add((d10 as u32).wrapping_mul(MULT_INV));
                    let v9_msb = (v9 >> 24) as u8;
                    if v9_msb != m8 && !(v9_msb == m8_plus1 && (v9 & 0x00ff_ffff) < 256) {
                        continue;
                    }
                    let lsb_x10 = 255u8 - d10;
                    let y9 = v10.wrapping_sub(lsb_x10 as u32);
                    if (y9 >> 24) as u8 != m9 {
                        continue;
                    }

                    let base8 = v9.wrapping_sub(256).wrapping_mul(MULT_INV);
                    let need8 = m7.wrapping_sub((base8 >> 24) as u8) as usize;
                    let len8 = tables.msb_inv_triple_len[need8] as usize;
                    for &d9 in &tables.msb_inv_triple[need8][..len8] {
                        let v8 = base8.wrapping_add((d9 as u32).wrapping_mul(MULT_INV));
                        let v8_msb = (v8 >> 24) as u8;
                        if v8_msb != m7 && !(v8_msb == m7_plus1 && (v8 & 0x00ff_ffff) < 256) {
                            continue;
                        }
                        let lsb_x9 = 255u8 - d9;
                        let y8 = v9.wrapping_sub(lsb_x9 as u32);
                        if (y8 >> 24) as u8 != m8 {
                            continue;
                        }

                        let base7 = v8.wrapping_sub(256).wrapping_mul(MULT_INV);
                        let need7 = m6.wrapping_sub((base7 >> 24) as u8) as usize;
                        let len7 = tables.msb_inv_triple_len[need7] as usize;
                        for &d8 in &tables.msb_inv_triple[need7][..len7] {
                            let v7 = base7.wrapping_add((d8 as u32).wrapping_mul(MULT_INV));
                            let v7_msb = (v7 >> 24) as u8;
                            if v7_msb != m6 && !(v7_msb == m6_plus1 && (v7 & 0x00ff_ffff) < 256) {
                                continue;
                            }
                            let lsb_x8 = 255u8 - d8;
                            let y7 = v8.wrapping_sub(lsb_x8 as u32);
                            if (y7 >> 24) as u8 != m7 {
                                continue;
                            }

                            if let Some(found) = check_xy_and_verify(
                                tables, y8, z8, lsb_x8, lsb_x9, lsb_x10, lsb_x11, keystream,
                                plaintext, ciphertext, offset, check_byte,
                            ) {
                                out.push(found);
                                if stop_on_first {
                                    return;
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

#[allow(clippy::too_many_arguments)]
fn recurse_z(
    tables: &KpaTables,
    idx: usize,
    zi30: u32,
    z_full: &mut [u32; 12],
    y_msb: &mut [u8; 12],
    keystream: &[u8],
    plaintext: &[u8],
    ciphertext: &[u8],
    offset: usize,
    check_byte: u8,
    stop_on_first: bool,
    out: &mut Vec<[u32; 3]>,
) {
    let crc_idx = tables.crc_inv[(zi30 >> 24) as usize] as usize;
    let z_prev_top22 = ((zi30 ^ tables.crc_tab[crc_idx]) << 8) & 0xffff_fc00;
    let top6 = ((z_prev_top22 >> 10) & 0x3f) as usize;
    let bucket = &tables.z14_by_k_top6[((keystream[idx - 1] as usize) << 6) | top6];
    let hi_shifted = z_prev_top22 & 0xffff_0000;

    for &packed in bucket {
        let z14 = packed & 0xffff;
        let z_prev30 = hi_shifted | z14;
        let z_full_cur = zi30 | (((z_prev30 >> 8) ^ tables.crc_tab[crc_idx]) & 0x03);
        z_full[idx] = z_full_cur;

        if idx <= 10 {
            let next_crc_idx = tables.crc_inv[(z_full[idx + 1] >> 24) as usize];
            y_msb[idx + 1] = next_crc_idx ^ (z_full_cur as u8);
        }

        if idx == 5 {
            search_y_from_msbs(
                tables,
                y_msb,
                z_full[8],
                keystream,
                plaintext,
                ciphertext,
                offset,
                check_byte,
                stop_on_first,
                out,
            );
            if stop_on_first && !out.is_empty() {
                return;
            }
        } else {
            recurse_z(
                tables,
                idx - 1,
                z_prev30,
                z_full,
                y_msb,
                keystream,
                plaintext,
                ciphertext,
                offset,
                check_byte,
                stop_on_first,
                out,
            );
            if stop_on_first && !out.is_empty() {
                return;
            }
        }
    }
}

/// Multi-threaded Biham-Kocher Known-Plaintext Attack for legacy ZipCrypto archives.
pub fn run_zip_kpa_search<F>(
    ciphertext: Vec<u8>,
    plaintext: Vec<u8>,
    offset: usize,
    check_byte: u8,
    cancel: Arc<AtomicBool>,
    on_progress: F,
) -> ZipKpaOutcome
where
    F: Fn(ZipKpaProgressUpdate) + Send + Sync + 'static,
{
    let started_at = Instant::now();
    if plaintext.len() < 12 {
        return ZipKpaOutcome {
            status: "error",
            candidates: Vec::new(),
            z_candidates_checked: 0,
            z_candidates_total: 0,
            elapsed_ms: 0,
            error_message: Some("已知明文长度至少需要 12 字节。".to_string()),
        };
    }
    if offset + plaintext.len() > ciphertext.len() || ciphertext.len() < 12 {
        return ZipKpaOutcome {
            status: "error",
            candidates: Vec::new(),
            z_candidates_checked: 0,
            z_candidates_total: 0,
            elapsed_ms: 0,
            error_message: Some("已知明文范围超出加密条目数据长度。".to_string()),
        };
    }

    let tables = Arc::new(KpaTables::new());
    let keystream: Vec<u8> = plaintext
        .iter()
        .enumerate()
        .map(|(i, &p)| ciphertext[offset + i] ^ p)
        .collect();

    let z_candidates = match reduce_z_candidates(&tables, &keystream, &cancel, started_at, &on_progress) {
        Some(list) => Arc::new(list),
        None => {
            return ZipKpaOutcome {
                status: "cancelled",
                candidates: Vec::new(),
                z_candidates_checked: 0,
                z_candidates_total: 0,
                elapsed_ms: started_at.elapsed().as_millis() as u64,
                error_message: None,
            };
        }
    };

    let total = z_candidates.len();
    let search_started = Instant::now();
    on_progress(ZipKpaProgressUpdate {
        phase: "search",
        done: 0,
        total,
        z_candidates_remaining: total,
        speed: 0.0,
        elapsed_ms: started_at.elapsed().as_millis() as u64,
        eta_seconds: None,
    });

    if total == 0 {
        return ZipKpaOutcome {
            status: "not_found",
            candidates: Vec::new(),
            z_candidates_checked: 0,
            z_candidates_total: 0,
            elapsed_ms: started_at.elapsed().as_millis() as u64,
            error_message: None,
        };
    }

    // With >= 16 bytes of plaintext (128+ bits vs 96-bit key), the first verified key is unique.
    let stop_on_first = plaintext.len() >= 16;
    let found_flag = Arc::new(AtomicBool::new(false));
    let next_index = Arc::new(AtomicUsize::new(0));
    let checked_count = Arc::new(AtomicUsize::new(0));
    let results: Arc<Mutex<Vec<[u32; 3]>>> = Arc::new(Mutex::new(Vec::new()));

    let keystream = Arc::new(keystream);
    let plaintext = Arc::new(plaintext);
    let ciphertext = Arc::new(ciphertext);
    let on_progress = Arc::new(on_progress);

    let worker_count = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4)
        .min(total.max(1));

    let mut handles = Vec::with_capacity(worker_count);
    for _ in 0..worker_count {
        let tables = Arc::clone(&tables);
        let z_candidates = Arc::clone(&z_candidates);
        let keystream = Arc::clone(&keystream);
        let plaintext = Arc::clone(&plaintext);
        let ciphertext = Arc::clone(&ciphertext);
        let cancel = Arc::clone(&cancel);
        let found_flag = Arc::clone(&found_flag);
        let next_index = Arc::clone(&next_index);
        let checked_count = Arc::clone(&checked_count);
        let results = Arc::clone(&results);

        handles.push(thread::spawn(move || {
            let mut z_full = [0u32; 12];
            let mut y_msb = [0u8; 12];
            let mut local_out = Vec::new();
            const BATCH: usize = 32;

            loop {
                if cancel.load(Ordering::Relaxed)
                    || (stop_on_first && found_flag.load(Ordering::Relaxed))
                {
                    break;
                }
                let start = next_index.fetch_add(BATCH, Ordering::Relaxed);
                if start >= total {
                    break;
                }
                let end = (start + BATCH).min(total);
                let mut local_checked = 0usize;

                for &z11_30 in &z_candidates[start..end] {
                    if cancel.load(Ordering::Relaxed)
                        || (stop_on_first && found_flag.load(Ordering::Relaxed))
                    {
                        break;
                    }
                    local_out.clear();
                    recurse_z(
                        &tables,
                        11,
                        z11_30,
                        &mut z_full,
                        &mut y_msb,
                        &keystream,
                        &plaintext,
                        &ciphertext,
                        offset,
                        check_byte,
                        stop_on_first,
                        &mut local_out,
                    );
                    local_checked += 1;
                    if !local_out.is_empty() {
                        if let Ok(mut guard) = results.lock() {
                            guard.extend_from_slice(&local_out);
                        }
                        if stop_on_first {
                            found_flag.store(true, Ordering::Relaxed);
                            break;
                        }
                    }
                }
                checked_count.fetch_add(local_checked, Ordering::Relaxed);
            }
        }));
    }

    // Progress reporter loop on the coordinator thread while workers run
    loop {
        let all_done = handles.iter().all(|h| h.is_finished());
        let done = checked_count.load(Ordering::Relaxed).min(total);
        let search_ms = search_started.elapsed().as_millis() as u64;
        let speed = if search_ms > 0 {
            (done as f64 / search_ms as f64) * 1000.0
        } else {
            0.0
        };
        let eta = if speed > 0.0 && total > done {
            Some((total - done) as f64 / speed)
        } else {
            None
        };
        on_progress(ZipKpaProgressUpdate {
            phase: "search",
            done,
            total,
            z_candidates_remaining: total.saturating_sub(done),
            speed,
            elapsed_ms: started_at.elapsed().as_millis() as u64,
            eta_seconds: eta,
        });
        if all_done {
            break;
        }
        thread::sleep(std::time::Duration::from_millis(120));
    }

    for handle in handles {
        let _ = handle.join();
    }

    let checked = checked_count.load(Ordering::Relaxed).min(total);
    let elapsed_ms = started_at.elapsed().as_millis() as u64;
    let found_list = results.lock().map(|g| g.clone()).unwrap_or_default();

    if !found_list.is_empty() {
        ZipKpaOutcome {
            status: "found",
            candidates: found_list,
            z_candidates_checked: checked,
            z_candidates_total: total,
            elapsed_ms,
            error_message: None,
        }
    } else if cancel.load(Ordering::Relaxed) {
        ZipKpaOutcome {
            status: "cancelled",
            candidates: Vec::new(),
            z_candidates_checked: checked,
            z_candidates_total: total,
            elapsed_ms,
            error_message: None,
        }
    } else {
        ZipKpaOutcome {
            status: "not_found",
            candidates: Vec::new(),
            z_candidates_checked: checked,
            z_candidates_total: total,
            elapsed_ms,
            error_message: None,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn derive_fixture_state(tables: &KpaTables, seed_bytes: &[u8]) -> [u32; 3] {
        let mut keys = [0x1234_5678u32, 0x2345_6789u32, 0x3456_7890u32];
        for &b in seed_bytes {
            update_keys(&tables.crc_tab, &mut keys, b);
        }
        keys
    }

    #[test]
    fn recovers_exact_keys_from_known_plaintext() {
        let tables = KpaTables::new();
        let fixture_seed: Vec<u8> = (0..21u8).map(|i| 33u8.wrapping_add(i.wrapping_mul(4))).collect();
        let expected_keys = derive_fixture_state(&tables, &fixture_seed);
        let mut payload = vec![0u8; 4000];
        for (i, byte) in payload.iter_mut().enumerate() {
            *byte = (((i * 37 + 13) ^ (i >> 3)) & 0xff) as u8;
        }
        let check_byte = 0xab_u8;
        let mut full_plain = Vec::with_capacity(12 + payload.len());
        full_plain.extend_from_slice(&[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, check_byte]);
        full_plain.extend_from_slice(&payload);

        let mut ciphertext = vec![0u8; full_plain.len()];
        let mut keys = expected_keys;
        for (i, &p) in full_plain.iter().enumerate() {
            ciphertext[i] = p ^ keystream_byte(keys[2]);
            update_keys(&tables.crc_tab, &mut keys, p);
        }

        // Prepend check_byte at offset 11 (matches prepareZipKpaInput)
        let mut known = Vec::with_capacity(1 + payload.len());
        known.push(check_byte);
        known.extend_from_slice(&payload);

        let outcome = run_zip_kpa_search(
            ciphertext,
            known,
            11,
            check_byte,
            Arc::new(AtomicBool::new(false)),
            |_| {},
        );
        assert_eq!(outcome.status, "found");
        assert!(outcome.candidates.contains(&expected_keys));
    }

    #[test]
    fn rewinds_keys_accurately_from_nonzero_offset() {
        let tables = KpaTables::new();
        let fixture_seed: Vec<u8> = (0..15u8).map(|i| 48u8.wrapping_add(i.wrapping_mul(3))).collect();
        let initial = derive_fixture_state(&tables, &fixture_seed);
        let plain = b"0123456789abcdef_hello_world_known_plaintext";
        let mut cipher = vec![0u8; plain.len()];
        let mut k = initial;
        for (i, &p) in plain.iter().enumerate() {
            cipher[i] = p ^ keystream_byte(k[2]);
            update_keys(&tables.crc_tab, &mut k, p);
        }
        let rewound = rewind_keys(&tables, k, &cipher, plain.len());
        assert_eq!(rewound, initial);
    }
}
