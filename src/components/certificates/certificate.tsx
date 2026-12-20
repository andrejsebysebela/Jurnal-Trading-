import "@fontsource/playfair-display/600.css";
import "@fontsource/playfair-display/700.css";
import "@fontsource/playfair-display/600-italic.css";
import "@fontsource/mrs-saint-delafield/400.css";
import { cn } from "@/lib/utils/cn";

/** Issuer brand and the founder's initials used as the signature. */
export const CERT_BRAND = "Velqor";
export const FOUNDER = { initials: "AJ" };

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
  signature: { name: string; role: string };
  disclaimer: string;
  sealTop: string;
  sealBottom: string;
}

const SERIF = '"Playfair Display", "Iowan Old Style", Georgia, serif';
const SCRIPT = '"Mrs Saint Delafield", "Snell Roundhand", cursive';
const FIRE = "linear-gradient(100deg, #FFB347 0%, #FF7A1A 45%, #E4570F 70%, #F2C14E 100%)";

// Drawing only — plain numbers are fine here (no money).
function rosette(cx: number, cy: number, curves: number, lobes: number, base: number, amp: number) {
  return Array.from({ length: curves }, (_, i) => {
    const ph = (i / curves) * Math.PI * 2;
    let d = "";
    for (let s = 0; s <= 540; s++) {
      const t = (s / 540) * Math.PI * 2;
      const r = base + amp * Math.cos(lobes * t + ph) + amp * 0.4 * Math.sin(7 * t - ph * 2);
      d += `${s ? "L" : "M"}${(cx + r * Math.cos(t)).toFixed(2)} ${(cy + r * Math.sin(t)).toFixed(2)}`;
    }
    return d + "Z";
  });
}
const hexagon = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
const RING = rosette(120, 120, 36, 18, 96, 9);

/** Velqor V-mark: a V whose right arm climbs higher than the left — a bounce off the low. Drawn in a 100 × 100 box. */
const V_LEFT = "M4 14 H26 L56 92 H40 Z";
const V_RIGHT = "M40 92 L76 4 H98 L56 92 Z";

/** The Velqor seal: V-mark and wordmark in a double hexagon, wrapped in an orange guilloché ring. */
function Seal({ top, bottom }: { top: string; bottom: string }) {
  return (
    <svg viewBox="0 0 240 270" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="vq-fire" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#FFD27A" /><stop offset="50%" stopColor="#FF7A1A" /><stop offset="100%" stopColor="#C2410C" /></linearGradient>
        <linearGradient id="vq-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FFE7B0" /><stop offset="55%" stopColor="#F2B24A" /><stop offset="100%" stopColor="#B86B12" /></linearGradient>
        <radialGradient id="vq-core" cx="50%" cy="40%" r="60%"><stop offset="0%" stopColor="#2A1608" /><stop offset="100%" stopColor="#0B0806" /></radialGradient>
        <path id="vq-arc" d="M120 120 m-82 0 a82 82 0 1 1 164 0 a82 82 0 1 1 -164 0" />
      </defs>
      <g fill="none" stroke="url(#vq-fire)" strokeWidth="0.35" opacity="0.85">{RING.map((d, i) => <path key={i} d={d} />)}</g>
      <polygon points={hexagon(120, 120, 74)} fill="url(#vq-core)" stroke="url(#vq-fire)" strokeWidth="2.2" />
      <polygon points={hexagon(120, 120, 66)} fill="none" stroke="#F2B24A" strokeWidth="0.6" opacity="0.7" />
      <text fill="#FF9A3C" fontSize="7.4" letterSpacing="3.4" fontWeight="700">
        <textPath href="#vq-arc" startOffset="1%">{`${CERT_BRAND.toUpperCase()} · TRADING DISCIPLINE · ${CERT_BRAND.toUpperCase()} · TRADING DISCIPLINE ·`}</textPath>
      </text>
      <g transform="translate(86 74) scale(0.68)">
        <path d={V_LEFT} fill="url(#vq-gold)" />
        <path d={V_RIGHT} fill="url(#vq-fire)" stroke="#0B0806" strokeWidth="3" paintOrder="stroke" />
      </g>
      <text x="120" y="160" textAnchor="middle" fill="#F3EDE4" fontSize="10" fontWeight="800" letterSpacing="4.5">{CERT_BRAND.toUpperCase()}</text>
      {/* ribbon with the period */}
      <path d="M22 222 h196 l-12 14 12 14 h-196 l12 -14 z" fill="url(#vq-fire)" />
      <text x="120" y="240" textAnchor="middle" fill="#120A04" fontSize="11" fontWeight="800" letterSpacing="2">{`${top} ${bottom}`.toUpperCase()}</text>
    </svg>
  );
}

/** Autograph: the founder's initials in a pen script with one fast underline stroke. */
function Signature({ initials }: { initials: string }) {
  return (
    <svg viewBox="0 0 220 80" className="-ml-[0.6cqi] h-[6cqi]" role="img" aria-label={initials}>
      <text x="14" y="58" fill="#FFB347" fontFamily={SCRIPT} fontSize="74">{initials}</text>
      <path d="M8 68 C 70 60, 140 52, 206 36" fill="none" stroke="#FFB347" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function Wordmark() {
  return (
    <div className="flex items-center gap-[0.9cqi]">
      <svg viewBox="0 0 100 100" className="h-[2.8cqi]" aria-hidden>
        <path d={V_LEFT} fill="#F2B24A" />
        <path d={V_RIGHT} fill="#FF7A1A" stroke="#0A0908" strokeWidth="4" paintOrder="stroke" />
      </svg>
      <span className="text-[1.9cqi] font-extrabold tracking-[0.34em] text-white">{CERT_BRAND.toUpperCase()}</span>
    </div>
  );
}

/** A4-landscape certificate (297 × 210); every size is in container units so screen and print match. */
export function Certificate(p: CertificateProps) {
  return (
    <article className="certificate @container relative aspect-[297/210] w-full overflow-hidden bg-[#0A0908] text-[#F3EDE4] shadow-2xl shadow-black/60">
      {/* background: ember glow, racing stripes, giant V watermark */}
      <div aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(60% 75% at 92% 8%, rgba(255,122,26,0.34), transparent 60%), radial-gradient(45% 55% at 0% 100%, rgba(242,178,74,0.16), transparent 65%)" }} />
      <div aria-hidden className="absolute -right-[8cqi] bottom-[6cqi] h-[1.1cqi] w-[60cqi] -rotate-[24deg]" style={{ backgroundImage: FIRE }} />
      <div aria-hidden className="absolute -right-[8cqi] bottom-[3.4cqi] h-[0.45cqi] w-[56cqi] -rotate-[24deg] bg-[#F2B24A]/70" />
      <svg aria-hidden viewBox="0 0 100 100" className="pointer-events-none absolute -left-[4cqi] top-[10cqi] w-[52cqi] fill-white/[0.03]"><path d={V_LEFT} /><path d={V_RIGHT} /></svg>
      <div aria-hidden className="absolute inset-x-0 top-0 h-[0.7cqi]" style={{ backgroundImage: FIRE }} />
      <div aria-hidden className="pointer-events-none absolute inset-[1.8cqi] border border-[#FF7A1A]/35" />

      <div className="relative flex h-full flex-col px-[6cqi] pb-[4.6cqi] pt-[4.4cqi] [&>*]:shrink-0">
        <div className="flex items-center justify-between">
          <Wordmark />
          <div className="text-right text-[1.1cqi] tracking-wide text-[#9C8F80]">
            <p>{p.numberLabel} <span className="num font-semibold text-white">{p.certNo}</span></p>
            <p className="mt-[0.3cqi]">{p.issuedLabel} <span className="font-semibold text-white">{p.issued}</span></p>
          </div>
        </div>

        <div className="mt-[2.6cqi] grid grid-cols-[minmax(0,1fr)_25cqi] items-center gap-[4cqi]">
          <div className="min-w-0">
            <h2 className="text-[6.6cqi] font-black uppercase leading-[0.9] tracking-[0.06em] text-white">{p.heading}</h2>
            <p className="mt-[0.6cqi] bg-clip-text text-[2.3cqi] italic text-transparent" style={{ fontFamily: SERIF, backgroundImage: FIRE }}>{p.subheading}</p>

            <p className="mt-[2.6cqi] text-[1.2cqi] uppercase tracking-[0.28em] text-[#9C8F80]">{p.presentedTo}</p>
            <p className="mt-[0.3cqi] truncate text-[4.6cqi] font-semibold leading-[1.15]" style={{ fontFamily: SERIF }}>{p.name}</p>
            <div className="mt-[0.5cqi] h-[0.25cqi] w-[14cqi]" style={{ backgroundImage: FIRE }} />
            <p className="mt-[1.2cqi] max-w-[56cqi] text-[1.45cqi] leading-snug text-[#CDBFAE]">{p.reason}</p>

            <div className="mt-[2cqi] flex items-baseline gap-[1.6cqi]">
              <p className={cn("num text-[4.6cqi] font-extrabold leading-none tracking-tight", p.amountTone === "loss" ? "text-[#FF6B5E]" : "bg-clip-text text-transparent")}
                style={p.amountTone === "gold" ? { backgroundImage: FIRE } : undefined}>{p.amount}</p>
              <p className="text-[1.2cqi] text-[#9C8F80]">{p.amountCaption}</p>
            </div>
          </div>
          <div className="aspect-[240/270] w-full"><Seal top={p.sealTop} bottom={p.sealBottom} /></div>
        </div>

        <dl className="mt-[2.4cqi] grid border-t border-[#FF7A1A]/30 pt-[1.2cqi]" style={{ gridTemplateColumns: `repeat(${p.facts.length}, minmax(0, 1fr))` }}>
          {p.facts.map((f, i) => (
            <div key={f.label} className={cn("min-w-0 pr-[1cqi]", i > 0 && "border-l border-white/10 pl-[1.2cqi]")}>
              <dt className="truncate text-[1cqi] uppercase tracking-[0.14em] text-[#9C8F80]">{f.label}</dt>
              <dd className="num mt-[0.4cqi] truncate text-[1.6cqi] font-bold">{f.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-auto flex items-end justify-between gap-[3cqi]">
          <div>
            <Signature initials={p.signature.name} />
            <div className="mb-[0.5cqi] h-px w-[22cqi] bg-[#FF7A1A]/60" />
            <p className="text-[1.15cqi] font-semibold tracking-wide">{p.signature.role}</p>
            <p className="text-[1cqi] text-[#9C8F80]">{CERT_BRAND}</p>
          </div>
          <p className="max-w-[40cqi] pb-[0.2cqi] text-center text-[0.85cqi] leading-snug text-[#6F665C]">{p.disclaimer}</p>
          <div aria-hidden className="w-[22cqi]" />
        </div>
      </div>
    </article>
  );
}
