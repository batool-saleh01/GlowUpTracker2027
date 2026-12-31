import { measures } from "@/domain/bodyfat/body";

const points: Record<string, [number, number]> = {
  neck: [50, 32], shoulders: [32, 42], chest: [50, 52], underChest: [50, 64], waist: [50, 76], belly: [50, 88],
  hips: [50, 100], upperArm: [24, 58], forearm: [18, 88], thigh: [41, 122], calf: [40, 162],
};

export default function Figure({ sex, selected, onPick }: { sex: "male" | "female"; selected: string; onPick: (key: string) => void }) {
  const torso = sex === "male" ? "M28 40 H72 L64 80 L66 104 H34 L36 80 Z" : "M34 40 H66 L60 76 L72 104 H28 L40 76 Z";
  return (
    <svg viewBox="0 0 100 195" className="mx-auto h-96" role="group" aria-label="مجسم القياسات">
      <g className="fill-border stroke-border" strokeWidth="9" strokeLinecap="round">
        <circle cx="50" cy="17" r="11" strokeWidth="0" />
        <path d={torso} strokeWidth="2" />
        <path d="M30 44 L16 100 M70 44 L84 100 M42 104 L39 186 M58 104 L61 186" fill="none" />
      </g>
      {measures.filter((m) => points[m.key]).map((m) => (
        <circle key={m.key} cx={points[m.key][0]} cy={points[m.key][1]} r="4.5" role="button" tabIndex={0} aria-label={m.name}
          className={`cursor-pointer ${selected === m.key ? "fill-secondary" : "fill-primary"}`}
          onClick={() => onPick(m.key)} onKeyDown={(e) => e.key === "Enter" && onPick(m.key)} />
      ))}
    </svg>
  );
}  