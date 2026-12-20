import { cn } from "@/lib/utils/cn";

export interface CertificateProps {
  heading: string;
  awardedTo: string;
  name: string;
  reason: string;
  accountLabel: string;
  account: string;
  netLabel: string;
  net: string;
  netTone: "profit" | "loss" | "neutral";
  gainLabel: string;
  gain: string | null;
  stats: { label: string; value: string }[];
  issuedLabel: string;
  issued: string;
  numberLabel: string;
  certNo: string;
  signature: string;
  note: string;
  sealMonth: string;
  sealYear: string;
}

const SERIF = '"Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif';

/** Guilloché rosette (security-print pattern): rotated, modulated roses woven into a net. Drawing only — plain numbers are fine here. */
function rosettePaths(cx: number, cy: number) {
  const curves = 48, lobes = 18, steps = 720;
  return Array.from({ length: curves }, (_, i) => {
    const phase = (i / curves) * Math.PI * 2;
    let d = "";
    for (let s = 0; s <= steps; s++) {
      const t = (s / steps) * Math.PI * 2;
      const r = 74 + 13 * Math.cos(lobes * t + phase) + 7 * Math.sin(5 * t - phase * 2);
      const x = cx + r * Math.cos(t), y = cy + r * Math.sin(t);
      d += `${s ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`;
    }
    return d + "Z";
  });
}
const ROSETTE = rosettePaths(110, 110);

function Seal({ month, year }: { month: string; year: string }) {
  return (
    <svg viewBox="0 0 220 220" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="cert-seal" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#1B2540" />
          <stop offset="100%" stopColor="#0B1020" />
        </radialGradient>
      </defs>
      <g fill="none" stroke="#C9A35B" strokeWidth="0.3" opacity="0.9">
        {ROSETTE.map((d, i) => <path key={i} d={d} />)}
      </g>
      <circle cx="110" cy="110" r="50" fill="url(#cert-seal)" stroke="#C9A35B" strokeWidth="1.2" />
      <circle cx="110" cy="110" r="45" fill="none" stroke="#C9A35B" strokeWidth="0.5" strokeDasharray="1.5 2.5" />
      <text x="110" y="100" textAnchor="middle" fill="#EBD3A0" fontFamily={SERIF} fontSize="15" fontStyle="italic">{month}</text>
      <text x="110" y="124" textAnchor="middle" fill="#EEE7D7" fontFamily={SERIF} fontSize="20" letterSpacing="2">{year}</text>
      <text x="110" y="141" textAnchor="middle" fill="#C9A35B" fontSize="6.5" letterSpacing="2.4" fontWeight="600">EDGELOG</text>
    </svg>
  );
}

/**
 * Monthly certificate, laid out on an A4-landscape canvas (297 × 210). All sizes use container units (cqi),
 * so the same markup scales on screen and prints at exactly one page.
 */
export function Certificate(p: CertificateProps) {
  return (
    <article
      className="certificate @container relative aspect-[297/210] w-full overflow-hidden rounded-[0.6cqi] text-[#EEE7D7] shadow-2xl shadow-black/50"
      style={{ background: "radial-gradient(120% 90% at 85% 15%, #1A2440 0%, #121A2E 40%, #0B1020 100%)" }}
    >
      {/* double frame */}
      <div className="pointer-events-none absolute inset-[1.6cqi] rounded-[0.4cqi] border border-[#C9A35B]/60" />
      <div className="pointer-events-none absolute inset-[2.1cqi] rounded-[0.3cqi] border border-[#C9A35B]/20" />

      <div className="absolute right-[3.5cqi] top-[9cqi] aspect-square w-[34cqi]"><Seal month={p.sealMonth} year={p.sealYear} /></div>

      <div className="relative flex h-full flex-col px-[6cqi] pb-[4.6cqi] pt-[4.8cqi]">
        <header className="flex items-start justify-between">
          <div className="flex items-center gap-[1cqi]">
            <svg viewBox="0 0 32 32" className="size-[3.2cqi]" aria-hidden>
              <path d="M8 21.5 13 16l4 3.5 7-9" fill="none" stroke="#C9A35B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="24" cy="10.5" r="1.9" fill="#EBD3A0" />
            </svg>
            <span className="text-[1.7cqi] font-semibold tracking-[0.3em]">EDGE<span className="text-[#C9A35B]">LOG</span></span>
          </div>
          <p className="text-right text-[1.15cqi] text-[#8E8A7E]">{p.numberLabel} <span className="num text-[#EEE7D7]">{p.certNo}</span></p>
        </header>

        <div className="mt-[4.2cqi] max-w-[56cqi]">
          <h2 className="text-[3.4cqi] italic leading-none text-[#EBD3A0]" style={{ fontFamily: SERIF }}>{p.heading}</h2>
          <p className="mt-[3cqi] text-[1.3cqi] text-[#8E8A7E]">{p.awardedTo}</p>
          <p className="mt-[0.4cqi] truncate text-[6cqi] leading-[1.1]" style={{ fontFamily: SERIF }}>{p.name}</p>
          <div className="mt-[0.6cqi] h-px w-[40cqi] bg-gradient-to-r from-[#C9A35B] to-transparent" />
          <p className="mt-[1.4cqi] text-[1.6cqi] text-[#C8C1B0]">{p.reason}</p>
          <p className="mt-[0.4cqi] text-[1.3cqi] text-[#8E8A7E]">{p.accountLabel}: <span className="text-[#EEE7D7]">{p.account}</span></p>
        </div>

        <div className="mt-auto">
          <div className="flex items-end gap-[4cqi]">
            <div>
              <p className="text-[1.2cqi] text-[#8E8A7E]">{p.netLabel}</p>
              <p className={cn("num text-[4.4cqi] font-semibold leading-none tracking-tight", p.netTone === "profit" ? "text-[#3BD69B]" : p.netTone === "loss" ? "text-[#F0746E]" : "text-[#EEE7D7]")}>{p.net}</p>
            </div>
            {p.gain && (
              <div className="pb-[0.3cqi]">
                <p className="text-[1.2cqi] text-[#8E8A7E]">{p.gainLabel}</p>
                <p className="num text-[2.4cqi] font-semibold leading-none">{p.gain}</p>
              </div>
            )}
          </div>

          <dl className="mt-[2.4cqi] grid border-y border-[#C9A35B]/25 py-[1.6cqi]" style={{ gridTemplateColumns: `repeat(${p.stats.length}, minmax(0, 1fr))` }}>
            {p.stats.map((s, i) => (
              <div key={s.label} className={cn("min-w-0 px-[1.2cqi]", i > 0 && "border-l border-[#C9A35B]/15", i === 0 && "pl-0")}>
                <dt className="truncate text-[1.05cqi] text-[#8E8A7E]">{s.label}</dt>
                <dd className="num mt-[0.3cqi] truncate text-[1.75cqi] font-semibold">{s.value}</dd>
              </div>
            ))}
          </dl>

          <footer className="mt-[2.2cqi] flex items-end justify-between gap-[4cqi]">
            <div>
              <p className="text-[1.05cqi] text-[#8E8A7E]">{p.issuedLabel}</p>
              <p className="text-[1.45cqi]">{p.issued}</p>
            </div>
            <p className="max-w-[44cqi] text-center text-[0.95cqi] leading-snug text-[#6F6B61]">{p.note}</p>
            <div className="text-right">
              <p className="text-[2.3cqi] italic leading-none text-[#EBD3A0]" style={{ fontFamily: SERIF }}>Edgelog</p>
              <div className="my-[0.6cqi] ml-auto h-px w-[18cqi] bg-[#C9A35B]/50" />
              <p className="text-[1.05cqi] text-[#8E8A7E]">{p.signature}</p>
            </div>
          </footer>
        </div>
      </div>
    </article>
  );
}
