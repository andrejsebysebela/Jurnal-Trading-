import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/mrs-saint-delafield/400.css";
import { cn } from "@/lib/utils/cn";

/** Issuer shown on certificates. Signatories are fictional placeholders until the owner supplies real ones. */
export const CERT_BRAND = "Goldwick";
export const SIGNATORIES = [
  { name: "Adrian Vale", roleKey: "ceo" },
  { name: "Elena Marsh", roleKey: "headPerformance" },
] as const;

export interface CertificateProps {
  heading: string;
  subheading: string;
  presentedTo: string;
  name: string;
  reason: string;
  amount: string;
  amountTone: "gold" | "loss";
  amountCaption: string;
  facts: { label: string; value: string }[];
  numberLabel: string;
  certNo: string;
  issuedLabel: string;
  issued: string;
  signatures: { name: string; role: string }[];
  disclaimer: string;
  sealTop: string;
  sealBottom: string;
}

const SERIF = '"Cormorant Garamond", "Iowan Old Style", Georgia, serif';
const SCRIPT = '"Mrs Saint Delafield", "Snell Roundhand", cursive';
const GOLD_TEXT = "linear-gradient(180deg, #F6E3B4 0%, #D9B46A 45%, #A87F37 100%)";

// Drawing only — plain numbers are fine here (no money).
function rosette(cx: number, cy: number, curves: number, lobes: number, base: number, amp: number) {
  return Array.from({ length: curves }, (_, i) => {
    const ph = (i / curves) * Math.PI * 2;
    let d = "";
    for (let s = 0; s <= 540; s++) {
      const t = (s / 540) * Math.PI * 2;
      const r = base + amp * Math.cos(lobes * t + ph) + amp * 0.45 * Math.sin(5 * t - ph * 2);
      d += `${s ? "L" : "M"}${(cx + r * Math.cos(t)).toFixed(2)} ${(cy + r * Math.sin(t)).toFixed(2)}`;
    }
    return d + "Z";
  });
}
/** Banknote-style interlaced waves across the full width. */
function waves(width: number, lines: number) {
  return Array.from({ length: lines }, (_, i) => {
    const ph = (i / lines) * Math.PI * 2;
    let d = "";
    for (let x = 0; x <= width; x += 4) {
      const y = 14 + 9 * Math.sin(x / 38 + ph) + 3 * Math.sin(x / 11 - ph * 3);
      d += `${x ? "L" : "M"}${x} ${y.toFixed(2)}`;
    }
    return d;
  });
}
const SEAL = rosette(100, 100, 40, 16, 70, 12);
const WAVES = waves(1188, 14);

function Wave({ flip }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 1188 28" preserveAspectRatio="none" className={cn("absolute left-[2cqi] h-[2cqi] w-[calc(100%-4cqi)]", flip ? "bottom-[2.6cqi] rotate-180" : "top-[2.6cqi]")} aria-hidden>
      <g fill="none" stroke="#C9A35B" strokeWidth="0.45" opacity="0.55">{WAVES.map((d, i) => <path key={i} d={d} />)}</g>
    </svg>
  );
}

function Seal({ top, bottom }: { top: string; bottom: string }) {
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="gw-seal" cx="50%" cy="40%" r="60%"><stop offset="0%" stopColor="#1E2A4A" /><stop offset="100%" stopColor="#0A0F1E" /></radialGradient>
        <path id="gw-ring" d="M100 100 m-47 0 a47 47 0 1 1 94 0 a47 47 0 1 1 -94 0" />
      </defs>
      <g fill="none" stroke="#C9A35B" strokeWidth="0.32" opacity="0.9">{SEAL.map((d, i) => <path key={i} d={d} />)}</g>
      <circle cx="100" cy="100" r="56" fill="url(#gw-seal)" stroke="#D9B46A" strokeWidth="1.4" />
      <circle cx="100" cy="100" r="40" fill="none" stroke="#C9A35B" strokeWidth="0.5" />
      <text fill="#C9A35B" fontSize="7.2" letterSpacing="3.2" fontWeight="600"><textPath href="#gw-ring" startOffset="2%">{`${CERT_BRAND.toUpperCase()} · CERTIFIED · ${CERT_BRAND.toUpperCase()} · CERTIFIED ·`}</textPath></text>
      <g transform="translate(94 73)"><line x1="6" y1="0" x2="6" y2="24" stroke="#EBD3A0" strokeWidth="1.4" strokeLinecap="round" /><rect x="1.5" y="6" width="9" height="11" rx="1.2" fill="#EBD3A0" /></g>
      <text x="100" y="112" textAnchor="middle" fill="#F3E6C6" fontFamily={SERIF} fontSize="12" fontWeight="600">{top}</text>
      <text x="100" y="125" textAnchor="middle" fill="#C9A35B" fontFamily={SERIF} fontSize="10" letterSpacing="1.5">{bottom}</text>
    </svg>
  );
}

function Wordmark() {
  return (
    <div className="flex items-center gap-[0.9cqi]">
      {/* candle with a gold wick: the Goldwick mark */}
      <svg viewBox="0 0 24 32" className="h-[3.2cqi]" aria-hidden>
        <line x1="12" y1="1" x2="12" y2="31" stroke="#D9B46A" strokeWidth="1.6" strokeLinecap="round" />
        <rect x="6" y="8" width="12" height="15" rx="1.6" fill="#D9B46A" />
      </svg>
      <span className="text-[2.2cqi] font-semibold tracking-[0.32em]" style={{ fontFamily: SERIF, color: "#EEE2C4" }}>{CERT_BRAND.toUpperCase()}</span>
    </div>
  );
}

/** A4-landscape certificate (297 × 210); every size is in container units so screen and print match. */
export function Certificate(p: CertificateProps) {
  return (
    <article
      className="certificate @container relative aspect-[297/210] w-full overflow-hidden text-[#EDE6D6] shadow-2xl shadow-black/50"
      style={{ background: "radial-gradient(90% 70% at 50% 38%, #18213A 0%, #0F1629 55%, #080C18 100%)" }}
    >
      <div className="pointer-events-none absolute inset-[1.5cqi] border border-[#C9A35B]/70" />
      <div className="pointer-events-none absolute inset-[2cqi] border border-[#C9A35B]/25" />
      <Wave />
      <Wave flip />

      <div className="relative flex h-full flex-col items-center px-[7cqi] pb-[7cqi] pt-[5.6cqi] text-center [&>*]:shrink-0">
        <div className="flex w-full items-center justify-between">
          <Wordmark />
          <p className="text-[1.1cqi] tracking-wide text-[#9A927F]">{p.numberLabel} <span className="num text-[#EDE6D6]">{p.certNo}</span></p>
        </div>

        <h2 className="mt-[1.4cqi] bg-clip-text text-[5.4cqi] font-semibold leading-none tracking-[0.18em] text-transparent" style={{ fontFamily: SERIF, backgroundImage: GOLD_TEXT }}>
          {p.heading.toUpperCase()}
        </h2>
        <p className="mt-[0.4cqi] text-[2cqi] italic text-[#D9C9A2]" style={{ fontFamily: SERIF }}>{p.subheading}</p>

        <p className="mt-[1.8cqi] text-[1.25cqi] tracking-[0.08em] text-[#9A927F]">{p.presentedTo}</p>
        <p className="mt-[0.4cqi] max-w-full truncate px-[2cqi] text-[4.6cqi] font-medium leading-[1.15]" style={{ fontFamily: SERIF }}>{p.name}</p>
        <div className="mt-[0.4cqi] h-px w-[46cqi] bg-gradient-to-r from-transparent via-[#C9A35B] to-transparent" />
        <p className="mt-[1.2cqi] max-w-[70cqi] text-[1.5cqi] leading-snug text-[#CFC6B2]">{p.reason}</p>

        <p className={cn("num mt-[1.5cqi] text-[4.3cqi] font-semibold leading-none tracking-tight", p.amountTone === "loss" ? "text-[#F0857E]" : "bg-clip-text text-transparent")}
          style={p.amountTone === "gold" ? { backgroundImage: GOLD_TEXT } : undefined}>{p.amount}</p>
        <p className="mt-[0.6cqi] text-[1.2cqi] text-[#9A927F]">{p.amountCaption}</p>

        <dl className="mt-[1.6cqi] grid w-full max-w-[78cqi] border-y border-[#C9A35B]/30 py-[1.2cqi]" style={{ gridTemplateColumns: `repeat(${p.facts.length}, minmax(0, 1fr))` }}>
          {p.facts.map((f, i) => (
            <div key={f.label} className={cn("min-w-0 px-[0.8cqi]", i > 0 && "border-l border-[#C9A35B]/20")}>
              <dt className="truncate text-[1cqi] text-[#9A927F]">{f.label}</dt>
              <dd className="num mt-[0.3cqi] truncate text-[1.5cqi] font-semibold">{f.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-auto grid w-full grid-cols-[1fr_auto_1fr] items-end gap-[3cqi] pt-[1cqi]">
          {[p.signatures[0], null, p.signatures[1]].map((s) =>
            s ? (
              <div key={s.name} className="flex flex-col items-center">
                <p className="h-[3.2cqi] text-[3.1cqi] leading-none text-[#EBD3A0]" style={{ fontFamily: SCRIPT }}>{s.name}</p>
                <div className="my-[0.5cqi] h-px w-[22cqi] bg-[#C9A35B]/60" />
                <p className="text-[1.2cqi] font-medium">{s.name}</p>
                <p className="text-[1cqi] text-[#9A927F]">{s.role}, {CERT_BRAND}</p>
              </div>
            ) : (
              <div key="seal" className="flex flex-col items-center">
                <div className="aspect-square w-[11.5cqi]"><Seal top={p.sealTop} bottom={p.sealBottom} /></div>
                <p className="mt-[0.2cqi] text-[1cqi] text-[#9A927F]">{p.issuedLabel} <span className="text-[#EDE6D6]">{p.issued}</span></p>
              </div>
            ),
          )}
        </div>
        <p className="absolute inset-x-[8cqi] bottom-[4.9cqi] text-[0.85cqi] leading-snug text-[#6E6A60]">{p.disclaimer}</p>
      </div>
    </article>
  );
}
