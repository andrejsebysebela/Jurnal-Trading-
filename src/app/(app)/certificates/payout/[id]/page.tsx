import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { payoutCertificateProps } from "@/components/certificates/build";
import { Certificate } from "@/components/certificates/certificate";
import { PrintButton } from "@/components/certificates/print-button";
import { requireUser } from "@/lib/db/session";
import { getI18n } from "@/lib/i18n/server";
import { listAccounts, listPayouts } from "@/lib/db/queries";
import { certificateName } from "@/server/services/certificate-service";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: `${t.certificates.heading} ${t.certificates.ofPayout}` };
}

export default async function PayoutCertificatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const ctx = await requireUser();
  const { t, f } = await getI18n();
  const [payouts, accounts] = await Promise.all([listPayouts(ctx.supabase), listAccounts(ctx.supabase)]);
  const payout = payouts.find((p) => p.id === id);
  const account = accounts.find((a) => a.id === payout?.account_id);
  if (!payout || !account) notFound();
  return (
    <>
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link href="/certificates" className="inline-flex items-center gap-1 text-sm text-fg-2 hover:text-fg"><ArrowLeft className="size-4" />{t.certificates.back}</Link>
        <PrintButton label={t.certificates.print} />
      </div>
      <div className="print-area mx-auto max-w-6xl">
        <Certificate {...payoutCertificateProps({ t, f, account, name: certificateName(ctx, t.topbar.trader) }, payout, payouts.filter((p) => p.account_id === account.id))} />
      </div>
    </>
  );
}
