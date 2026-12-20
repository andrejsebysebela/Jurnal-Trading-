import { BRAND, V_LEFT, V_RIGHT } from "@/lib/brand";
import { cn } from "@/lib/utils/cn";

export function Logo({ collapsed, className }: { collapsed?: boolean; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <svg viewBox="0 0 100 100" className="size-7 shrink-0" aria-hidden>
        <path d={V_LEFT} fill="#F2B24A" />
        <path d={V_RIGHT} fill="#FF7A1A" stroke="var(--color-bg)" strokeWidth="4" paintOrder="stroke" />
      </svg>
      {!collapsed && <span className="text-[15px] font-extrabold tracking-[0.3em] text-fg">{BRAND.toUpperCase()}</span>}
    </div>
  );
}
