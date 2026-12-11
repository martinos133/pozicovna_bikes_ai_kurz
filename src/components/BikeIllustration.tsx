import type { BikeType } from "@/lib/bikes";

/** Bez `label` je ilustrácia len ozdobná a čítačky obrazovky ju preskočia. */
type Props = { color: string; type: BikeType; className?: string; label?: string };

/** Jednoduchá SVG ilustrácia bicykla, aby web fungoval aj bez fotiek. */
export function BikeIllustration({ color, type, className, label }: Props) {
  const tire = type === "horsky" || type === "elektro" ? 6 : type === "cestny" ? 3 : 4.5;
  const r = type === "detsky" ? 32 : 38;
  return (
    <svg
      viewBox="0 0 240 150"
      className={className}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true, focusable: false })}
    >
      {/* kolesá */}
      {[60, 180].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={102} r={r} fill="none" stroke="#1d1d1b" strokeWidth={tire} />
          <circle cx={cx} cy={102} r={r - tire} fill="none" stroke="#1d1d1b" strokeOpacity={0.15} strokeWidth={1} />
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i * Math.PI) / 8;
            const d = r - tire;
            return (
              <line
                key={i}
                x1={cx - Math.cos(a) * d}
                y1={102 - Math.sin(a) * d}
                x2={cx + Math.cos(a) * d}
                y2={102 + Math.sin(a) * d}
                stroke="#1d1d1b"
                strokeOpacity={0.25}
                strokeWidth={0.8}
              />
            );
          })}
          <circle cx={cx} cy={102} r={3} fill="#1d1d1b" />
        </g>
      ))}

      {/* rám */}
      <g stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M60 102 L115 102 L100 52 Z" />
        <path d={type === "mestsky" ? "M100 52 L168 66" : "M100 52 L163 48"} />
        <path d={type === "mestsky" ? "M115 102 L168 66" : "M115 102 L166 62"} />
        <path d="M163 46 L180 102" />
      </g>

      {/* batéria elektrobicykla */}
      {type === "elektro" && (
        <rect
          x={126}
          y={70}
          width={34}
          height={11}
          rx={4}
          transform="rotate(-37 143 75)"
          fill="#1d1d1b"
        />
      )}

      {/* sedlo a sedlovka */}
      <line x1={100} y1={52} x2={96} y2={36} stroke="#1d1d1b" strokeWidth={3} />
      <path d="M84 35 Q96 30 110 34" stroke="#1d1d1b" strokeWidth={5} strokeLinecap="round" fill="none" />

      {/* riadidlá */}
      <line x1={163} y1={46} x2={160} y2={32} stroke="#1d1d1b" strokeWidth={3} />
      {type === "cestny" ? (
        <path d="M160 32 L172 31 Q180 32 178 42 Q176 48 170 46" stroke="#1d1d1b" strokeWidth={3.5} fill="none" strokeLinecap="round" />
      ) : type === "mestsky" ? (
        <path d="M150 28 Q158 34 166 30 L172 26" stroke="#1d1d1b" strokeWidth={3.5} fill="none" strokeLinecap="round" />
      ) : (
        <line x1={152} y1={31} x2={170} y2={30} stroke="#1d1d1b" strokeWidth={3.5} strokeLinecap="round" />
      )}

      {/* košík mestského bicykla */}
      {type === "mestsky" && (
        <path d="M172 40 L196 40 L192 58 L176 58 Z" fill="none" stroke="#8a6a3c" strokeWidth={2.5} strokeLinejoin="round" />
      )}

      {/* kľuky */}
      <circle cx={115} cy={102} r={8} fill="none" stroke="#1d1d1b" strokeWidth={2.5} />
      <line x1={115} y1={102} x2={124} y2={114} stroke="#1d1d1b" strokeWidth={3} strokeLinecap="round" />
    </svg>
  );
}
