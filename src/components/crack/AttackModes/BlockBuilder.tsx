import {
  compileVisualBlocks,
  VISUAL_BLOCK_PRESETS,
} from "../../../core/crack/autoPipeline.ts";
import type { VisualBlockKind, VisualFormatBlock } from "../../../core/crack/autoPipeline.ts";
import { formatBigCount } from "../../format.ts";

interface BlockBuilderProps {
  blocks: VisualFormatBlock[];
  disabled?: boolean;
  onChange: (next: VisualFormatBlock[]) => void;
}

const KIND_LABELS: Record<VisualBlockKind, string> = {
  literal: "固定文字",
  choices: "多选片段",
  digits: "数字",
  lower: "小写字母",
  upper: "大写字母",
  alnum: "数字+字母",
  symbols: "常见符号",
};

const ADD_BUTTONS: Array<{ kind: VisualBlockKind; label: string }> = [
  { kind: "literal", label: "+ 固定文字" },
  { kind: "choices", label: "+ 多选片段" },
  { kind: "digits", label: "+ 数字" },
  { kind: "lower", label: "+ 小写字母" },
  { kind: "upper", label: "+ 大写字母" },
  { kind: "alnum", label: "+ 数字+字母" },
  { kind: "symbols", label: "+ 符号" },
];

let blockSeq = 1;
function makeBlock(kind: VisualBlockKind): VisualFormatBlock {
  const id = `blk-${Date.now().toString(36)}-${blockSeq++}`;
  if (kind === "literal") return { id, kind, value: "abc" };
  if (kind === "choices") return { id, kind, choices: ["12", "@"], optional: true };
  if (kind === "digits") return { id, kind, count: 4 };
  return { id, kind, count: 2 };
}

export function BlockBuilder({ blocks, disabled, onChange }: BlockBuilderProps) {
  const compiled = compileVisualBlocks(blocks);

  function addBlock(kind: VisualBlockKind) {
    if (disabled) return;
    onChange([...blocks, makeBlock(kind)]);
  }

  function updateBlock(id: string, patch: Partial<VisualFormatBlock>) {
    onChange(blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  }

  function removeBlock(id: string) {
    onChange(blocks.filter((b) => b.id !== id));
  }

  function applyPreset(presetBlocks: VisualFormatBlock[]) {
    if (disabled) return;
    onChange(
      presetBlocks.map((b, idx) => ({
        ...b,
        id: `preset-${Date.now().toString(36)}-${idx}-${blockSeq++}`,
        choices: b.choices ? [...b.choices] : undefined,
      })),
    );
  }

  return (
    <div className="block-builder">
      <div>
        <span className="sub-label">常用格式模板（点一下直接套用）：</span>
        <div className="token-row">
          {VISUAL_BLOCK_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className="token-chip"
              disabled={disabled}
              onClick={() => applyPreset(preset.blocks)}
            >
              <span>{preset.label}</span>
              <code>{preset.desc}</code>
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="sub-label">密码拼接积木（从左到右按顺序拼出密码）：</span>
        <div className="block-track">
          {blocks.length === 0 && (
            <span className="block-empty-hint">还没有积木，点下方按钮添加…</span>
          )}
          {blocks.map((block, index) => (
            <div key={block.id} className="format-block-wrap">
              {index > 0 && <span className="block-plus" aria-hidden="true">+</span>}
              <div className={`format-block kind-${block.kind}`}>
                <div className="format-block-head">
                  <span className="format-block-kind">{KIND_LABELS[block.kind]}</span>
                  <button
                    type="button"
                    className="block-remove-btn"
                    disabled={disabled}
                    aria-label={`移除${KIND_LABELS[block.kind]}`}
                    onClick={() => removeBlock(block.id)}
                  >
                    ×
                  </button>
                </div>

                {block.kind === "literal" && (
                  <input
                    type="text"
                    className="block-inline-input mono"
                    value={block.value ?? ""}
                    disabled={disabled}
                    placeholder="如 abc"
                    aria-label="固定文字内容"
                    onChange={(e) => updateBlock(block.id, { value: e.target.value })}
                  />
                )}

                {block.kind === "choices" && (
                  <div className="block-choices-body">
                    <input
                      type="text"
                      className="block-inline-input mono"
                      value={(block.choices ?? []).join(", ")}
                      disabled={disabled}
                      placeholder="用逗号隔开，如 12, @"
                      aria-label="多选片段内容"
                      onChange={(e) =>
                        updateBlock(block.id, {
                          choices: e.target.value
                            .split(/[,，/]+/)
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                    />
                    <label className="block-opt-check">
                      <input
                        type="checkbox"
                        checked={Boolean(block.optional)}
                        disabled={disabled}
                        onChange={(e) => updateBlock(block.id, { optional: e.target.checked })}
                      />
                      <span>可省略</span>
                    </label>
                  </div>
                )}

                {block.kind !== "literal" && block.kind !== "choices" && (
                  <div className="block-stepper">
                    <button
                      type="button"
                      className="step-mini-btn"
                      disabled={disabled || (block.count ?? 1) <= 1}
                      aria-label="减少位数"
                      onClick={() => updateBlock(block.id, { count: Math.max(1, (block.count ?? 1) - 1) })}
                    >
                      −
                    </button>
                    <strong className="mono">{block.count ?? 1} 位</strong>
                    <button
                      type="button"
                      className="step-mini-btn"
                      disabled={disabled || (block.count ?? 1) >= 12}
                      aria-label="增加位数"
                      onClick={() => updateBlock(block.id, { count: Math.min(12, (block.count ?? 1) + 1) })}
                    >
                      +
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <span className="sub-label">继续往后拼接积木：</span>
        <div className="token-row">
          {ADD_BUTTONS.map((btn) => (
            <button
              key={btn.kind}
              type="button"
              className="token-chip"
              disabled={disabled}
              onClick={() => addBlock(btn.kind)}
            >
              <span>{btn.label}</span>
            </button>
          ))}
          {blocks.length > 0 && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              disabled={disabled}
              onClick={() => onChange([])}
            >
              清空积木
            </button>
          )}
        </div>
      </div>

      {compiled.error && (
        <div className="notice warning-notice" role="status">
          <strong>{compiled.error}</strong>
        </div>
      )}

      {!compiled.error && compiled.preview.length > 0 && (
        <div className="block-preview-box">
          <div className="block-preview-head">
            <span>拼出格式：{compiled.summary}</span>
            <span className="mono">共 {formatBigCount(compiled.keyspace)} 种组合</span>
          </div>
          <div className="preview-strip">
            {compiled.preview.map((sample) => (
              <span key={sample} className="preview-chip">
                {sample}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
