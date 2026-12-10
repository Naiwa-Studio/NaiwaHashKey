import { BlobReader, BlobWriter, ZipReader, ZipWriter } from "@zip.js/zip.js";
import type { Entry, FileEntry } from "@zip.js/zip.js";
import { invoke } from "@tauri-apps/api/core";
import { isTauriDesktop } from "./crack/sshClient.ts";

function isFileEntry(entry: Entry): entry is FileEntry {
  return !entry.directory && typeof entry.getData === "function";
}

export interface ExtractOutcome {
  ok: boolean;
  message: string;
}

/**
 * One-click extraction after password recovery:
 * - On Tauri desktop with a known native path, extracts directly next to the archive and opens the folder.
 * - For ZIP files without a native path (browser / file picker), decrypts in-memory using @zip.js/zip.js
 *   and downloads an unlocked copy (or the single file directly if the archive contains just 1 file).
 */
export async function oneClickExtractArchive(params: {
  file: File;
  password: string;
  archiveFormat: "zip" | "rar5" | "7z";
  nativePath?: string | null;
}): Promise<ExtractOutcome> {
  const { file, password, archiveFormat, nativePath } = params;

  if (isTauriDesktop() && nativePath) {
    try {
      const outDir = await invoke<string>("extract_archive_with_password", {
        request: {
          archivePath: nativePath,
          passphrase: password,
        },
      });
      return { ok: true, message: `已自动解压并打开目录：${outDir}` };
    } catch (err) {
      // If ZIP, fall through to pure JS decryption download so the user still gets their files!
      if (archiveFormat !== "zip") {
        return {
          ok: false,
          message: err instanceof Error ? err.message : String(err),
        };
      }
    }
  }

  if (archiveFormat !== "zip") {
    return {
      ok: false,
      message: "RAR5 / 7z 请点击「复制密码」后，用 7-Zip 或 WinRAR 解压原文件。",
    };
  }

  // Pure in-memory ZIP decryption via @zip.js/zip.js (supports ZipCrypto + WinZip AES)
  const reader = new ZipReader(new BlobReader(file), { password });
  try {
    const entries = await reader.getEntries();
    const files = entries.filter(isFileEntry);
    if (files.length === 0) {
      return { ok: false, message: "压缩包内没有可导出的文件条目。" };
    }

    if (files.length === 1) {
      const single = files[0];
      const blob = await single.getData(new BlobWriter(), { password });
      const fileName = single.filename.split("/").pop() || "extracted";
      triggerDownload(blob, fileName);
      return { ok: true, message: `已解密并开始下载「${fileName}」` };
    }

    // Repackage all decrypted entries into an unlocked ZIP for one-click download
    const outWriter = new BlobWriter("application/zip");
    const writer = new ZipWriter(outWriter);
    for (const entry of files) {
      const dataBlob = await entry.getData(new BlobWriter(), { password });
      await writer.add(entry.filename, new BlobReader(dataBlob));
    }
    const unlockedZip = await writer.close();
    const baseName = file.name.replace(/\.zip$/i, "");
    triggerDownload(unlockedZip, `${baseName}_已解锁.zip`);
    return { ok: true, message: `已生成无密码压缩包「${baseName}_已解锁.zip」并开始下载（共 ${files.length} 个文件）` };
  } catch (err) {
    return {
      ok: false,
      message: `自动解压失败（${err instanceof Error ? err.message : String(err)}），请点击「复制密码」手动解压。`,
    };
  } finally {
    await reader.close().catch(() => undefined);
  }
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}
