"use client";
import { ArrowRight, Award, BarChart3, CalendarDays, Layers, Monitor, NotebookPen, Smartphone, TabletSmartphone, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { LanguageSwitcher } from "@/components/layout/topbar";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/client";
import { fill } from "@/lib/i18n/config";
import { cn } from "@/lib/utils/cn";
import { InstallButton } from "./install-button";

/** Illustrative phone screen: the journal and today's meals side by side in one app. */
function PhonePreview() {
  const { t, f } = useI18n();
  const P = t.landing.preview;
  const trades = [
    { pair: "NQ", result: "250", r: "2.5" },
    { pair: "EUR/USD", result: "-100", r: "-1" },
  ];
  return (
    <figure className="mx-auto w-full max-w-[300px]">
      <div className="rounded-[2.5rem] border border-line bg-bg p-5 pb-7 shadow-2xl shadow-black/60">
        <Logo className="mb-5 mt-1" />
        <div className="grid grid-cols-2 gap-2">
          {[{ label: t.stats.winRate, value: f.pct("58.3"), tone: "text-fg" }, { label: t.stats.avgR, value: f.r("0.84"), tone: "text-profit" }].map((k) => (
            <div key={k.label} className="rounded-xl border border-line bg-card px-3 py-2.5">
              <p className="truncate text-[11px] text-fg-2">{k.label}</p>
              <p className={cn("num mt-1 text-lg font-semibold", k.tone)}>{k.value}</p>
            </div>
          ))}
        </div>
        <p className="mb-2 mt-5 text-xs font-medium text-fg-2">{t.nav.trades}</p>
        <ul className="divide-y divide-line rounded-xl border border-line bg-card px-3 text-sm">
          {trades.map((x) => {
            const tone = x.result.startsWith("-") ? "text-loss" : "text-profit";
            return (
              <li key={x.pair} className="flex items-center justify-between py-2.5">
                <span className="font-medium">{x.pair}</span>
                <span className={cn("num text-right", tone)}>{f.money(x.result, "USD", { sign: true })}<span className="ml-2 text-xs">{f.r(x.r)}</span></span>
              </li>
            );
          })}
        </ul>
        <p className="mb-2 mt-5 text-xs font-medium text-fg-2">{t.nav.mealPlan}</p>
        <ul className="divide-y divide-line rounded-xl border border-line bg-card px-3 text-sm">
          {([["breakfast", P.breakfast], ["lunch", P.lunch], ["dinner", P.dinner]] as const).map(([slot, meal]) => (
            <li key={slot} className="flex items-center justify-between gap-3 py-2.5"><span className="text-fg-2">{t.recipes.slots[slot]}</span><span className="truncate">{meal}</span></li>
          ))}
        </ul>
      </div>
      <figcaption className="mt-3 text-center text-xs text-fg-2">{t.landing.sample}</figcaption>
    </figure>
  );
}

export function Landing({ signedIn }: { signedIn: boolean }) {
  const { t } = useI18n();
  const L = t.landing;
  const features = [
    { icon: NotebookPen, ...L.features.journal },
    { icon: BarChart3, ...L.features.stats },
    { icon: CalendarDays, ...L.features.calendar },
    { icon: Layers, ...L.features.accounts },
    { icon: Award, ...L.features.certificates },
    { icon: UtensilsCrossed, ...L.features.kitchen },
  ];
  const devices = [
    { icon: TabletSmartphone, ...L.install.ios },
    { icon: Smartphone, ...L.install.android },
    { icon: Monitor, ...L.install.computer },
  ];

  return (
    <div className="relative bg-bg text-fg">
      {/* Colour theme: slow-moving brand glows (orange, amber, copper) over the warm black background */}
      <div className="fixed inset-0 z-0 overflow-hidden bg-[#080706]" aria-hidden>
        <div className="landing-glow landing-glow-orange" />
        <div className="landing-glow landing-glow-amber-deep" />
        <div className="landing-glow landing-glow-copper" />
        <div className="landing-glow landing-glow-amber" />
        {/* fine grain keeps the gradients from banding */}
        <div className="landing-grain absolute inset-0 opacity-[0.06] mix-blend-overlay" />
        {/* readability vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(130%_95%_at_50%_45%,transparent_45%,rgba(7,9,12,0.6)_100%)]" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-10">
        <header className="flex h-20 items-center justify-between gap-3">
          <Link href="/" aria-label="Velqor"><Logo /></Link>
          <nav className="flex items-center gap-2">
            <div className="hidden sm:block"><LanguageSwitcher compact /></div>
            {signedIn
              ? <Button asChild size="sm"><Link href="/dashboard">{L.open}</Link></Button>
              : <Button asChild size="sm"><Link href="/login">{L.signIn}</Link></Button>}
          </nav>
        </header>

        <main>
          <section className="grid items-center gap-14 pb-24 pt-10 lg:grid-cols-[1.3fr_1fr] lg:pt-16">
            <div>
              <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
                {L.hero.title1}<br /><span className="text-gold">{L.hero.title2}</span>
              </h1>
              <p className="mt-6 max-w-lg text-base leading-relaxed text-fg-2 sm:text-lg">{L.hero.body}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <InstallButton label={L.install.button} />
                {signedIn
                  ? <Button asChild size="lg"><Link href="/dashboard">{L.open}<ArrowRight /></Link></Button>
                  : <Button asChild size="lg"><Link href="/signup">{L.start}</Link></Button>}
              </div>
              <p className="mt-4 text-sm text-fg-2">{L.hero.note}</p>
            </div>
            <PhonePreview />
          </section>

          <section className="pb-24">
            <h2 className="text-3xl font-semibold tracking-tight">{L.features.title}</h2>
            <ul className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {features.map(({ icon: Icon, title, body }) => (
                <li key={title} className="border-t border-white/15 pt-5">
                  <h3 className="flex items-center gap-2.5 text-lg font-semibold"><Icon className="size-5 text-gold" aria-hidden />{title}</h3>
                  <p className="mt-2 leading-relaxed text-fg-2">{body}</p>
                </li>
              ))}
            </ul>
          </section>

          <section id="install" className="scroll-mt-6 pb-24">
            <h2 className="text-3xl font-semibold tracking-tight">{L.install.title}</h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-fg-2">{L.install.body}</p>
            <div className="mt-8 grid gap-4 lg:grid-cols-3">
              {devices.map(({ icon: Icon, title, steps }) => (
                <div key={title} className="rounded-2xl border border-line bg-card p-6">
                  <h3 className="flex items-center gap-2.5 text-lg font-semibold"><Icon className="size-5 text-gold" aria-hidden />{title}</h3>
                  <ol className="mt-4 list-decimal space-y-2.5 pl-5 leading-relaxed text-fg-2 marker:text-fg">
                    {steps.map((s) => <li key={s} className="pl-1">{s}</li>)}
                  </ol>
                </div>
              ))}
            </div>
            <p className="mt-5 text-sm text-fg-2">{L.install.online}</p>
          </section>
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 py-8 text-sm text-fg-2">
          {fill(L.footer, { year: new Date().getFullYear() })}
          <div className="sm:hidden"><LanguageSwitcher compact /></div>
        </footer>
      </div>
    </div>
  );
}
