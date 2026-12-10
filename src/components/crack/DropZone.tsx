import { useRef, useState } from "react";
import type { ChangeEvent, DragEvent } from "react";
import type { ArchiveFormat } from "../../core/types.ts";
import { formatBytes } from "../format.ts";
import { IconArchive } from "../icons/Icons.tsx";

interface DropZoneProps {
  selectedFile: {
    name: string;
    size: number;
    archiveFormat?: ArchiveFormat;
    encryptionLabel?: string;
  } | null;
  isInspecting: boolean;
  disabled?: boolean;
  onSelectFile: (file: File) => void;
}

const FORMAT_CHIP_LABEL: Record<ArchiveFormat, string> = {
  zip: "ZIP",
  rar5: "RAR5",
  "7z": "7Z",
};

export function DropZone({
  selectedFile,
  isInspecting,
  disabled,
  onSelectFile,
}: DropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  function openPicker() {
    if (disabled) return;
    inputRef.current?.click();
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) onSelectFile(file);
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const file = event.dataTransfer.files[0];
    if (file) onSelectFile(file);
  }

  const chipLabel = selectedFile?.archiveFormat
    ? FORMAT_CHIP_LABEL[selectedFile.archiveFormat]
    : "ARC";

  return (
    <>
      <input
        ref={inputRef}
        hidden
        type="file"
        accept=".zip,.rar,.7z,application/zip,application/x-zip-compressed,application/vnd.rar,application/x-rar-compressed,application/x-7z-compressed"
        onChange={handleChange}
      />

      {!selectedFile ? (
        <button
          type="button"
          className={`drop-zone${isDragging ? " is-dragging" : ""}`}
          disabled={disabled}
          onClick={openPicker}
          onDragEnter={(event) => {
            event.preventDefault();
            if (!disabled) setIsDragging(true);
          }}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <span className="drop-icon" aria-hidden="true">
            <IconArchive size={24} />
          </span>
          <strong className="drop-title">
            {isInspecting ? "正在解析压缩包…" : "拖入或选择加密压缩包"}
          </strong>
          <p className="drop-sub">
            ZIP · RAR5 · 7z — 本地切片解析，不上传原文件
          </p>
        </button>
      ) : (
        <section
          className={`file-summary${isDragging ? " is-dragging" : ""}`}
          aria-label="已选文件摘要"
          onDragEnter={(event) => {
            event.preventDefault();
            if (!disabled) setIsDragging(true);
          }}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <div className="file-summary-meta">
            <span className="file-chip-icon" aria-hidden="true">
              {chipLabel}
            </span>
            <div className="file-summary-text">
              <strong title={selectedFile.name}>{selectedFile.name}</strong>
              <span>
                {formatBytes(selectedFile.size)}
                {selectedFile.encryptionLabel ? ` · ${selectedFile.encryptionLabel}` : ""}
                {" · 可直接拖入新文件替换"}
              </span>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm"
            disabled={disabled}
            onClick={openPicker}
          >
            更换文件
          </button>
        </section>
      )}
    </>
  );
}
