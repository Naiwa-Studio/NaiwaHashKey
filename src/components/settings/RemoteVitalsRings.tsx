import type { RemoteWorkerVitals } from "../../core/types.ts";

interface RemoteVitalsRingsProps {
  vitals: RemoteWorkerVitals | null;
}

type RingTone = "success" | "warning" | "danger" | "muted";

interface RingSpec {
  key: string;
  label: string;
  percent: number | null;
  display: string;
  tone: RingTone;
}

const RING_RADIUS = 26;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function temperatureTone(tempC: number | null): RingTone {
  if (tempC === null) return "muted";
  if (tempC >= 85) return "danger";
  if (tempC >= 70) return "warning";
  return "success";
}

function utilTone(utilPercent: number | null): RingTone {
  if (utilPercent === null) return "muted";
  if (utilPercent >= 95) return "warning";
  return "success";
}

function memoryTone(usedPercent: number): RingTone {
  if (usedPercent >= 90) return "danger";
  if (usedPercent >= 75) return "warning";
  return "success";
}

function Ring({ spec }: { spec: RingSpec }) {
  const percent = spec.percent === null ? 0 : Math.max(0, Math.min(100, spec.percent));
  const offset = RING_CIRCUMFERENCE * (1 - percent / 100);
  return (
    <div className="vitals-ring">
      <svg viewBox="0 0 64 64" width="56" height="56">
        <circle className="vitals-ring-track" cx="32" cy="32" r={RING_RADIUS} />
        <circle
          className={`vitals-ring-fill tone-${spec.tone}`}
          cx="32"
          cy="32"
          r={RING_RADIUS}
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={offset}
          transform="rotate(-90 32 32)"
        />
        <text x="32" y="36" textAnchor="middle" className="vitals-ring-text">
          {spec.display}
        </text>
      </svg>
      <span className="vitals-ring-label">{spec.label}</span>
    </div>
  );
}

export function RemoteVitalsRings({ vitals }: RemoteVitalsRingsProps) {
  if (!vitals) return null;

  const gpuTemps = vitals.gpu.map((d) => d.tempC).filter((t): t is number => t !== null);
  const gpuUtils = vitals.gpu.map((d) => d.utilPercent).filter((u): u is number => u !== null);
  const maxTemp = gpuTemps.length > 0 ? Math.max(...gpuTemps) : null;
  const avgUtil = gpuUtils.length > 0 ? gpuUtils.reduce((a, b) => a + b, 0) / gpuUtils.length : null;
  const memPercent = vitals.memory.usedPercent;

  const specs: RingSpec[] = [
    {
      key: "temp",
      label: "GPU 温度",
      percent: maxTemp,
      display: maxTemp === null ? "—" : `${Math.round(maxTemp)}°C`,
      tone: temperatureTone(maxTemp),
    },
    {
      key: "util",
      label: "GPU 利用率",
      percent: avgUtil,
      display: avgUtil === null ? "—" : `${Math.round(avgUtil)}%`,
      tone: utilTone(avgUtil),
    },
    {
      key: "memory",
      label: "系统内存",
      percent: memPercent,
      display: `${Math.round(memPercent)}%`,
      tone: memoryTone(memPercent),
    },
  ];

  return (
    <div className="vitals-rings-row">
      {specs.map((spec) => (
        <Ring key={spec.key} spec={spec} />
      ))}
      {vitals.gpu.length === 0 && (
        <span className="vitals-rings-note">GPU 遥测暂不可用（未检测到 nvidia-smi 或节点无 NVIDIA GPU）</span>
      )}
    </div>
  );
}
