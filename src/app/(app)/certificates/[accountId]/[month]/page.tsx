import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { monthlyCertificateProps } from "@/components/certificates/build";
import { Certificate } from "@/components/certificates/certificate";
import { PrintButton } from "@/components/certificates/print-button";
import { requireUser } from "@/lib/db/session";
import { getI18n } from "@/lib/i18n/server";
import { certificateName, loadCertificates } from "@/server/services/certificate-service";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: `${t.certificates.heading} ${t.certificates.ofMonthly}` };
}

export default async function MonthlyCertificatePage({ params }: { params: Promise<{ accountId: string; month: string }> }) {
  const { accountId, month } = await params;
  if (!/^[0-9a-f-]{36}$/.test(accountId) || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) notFound();
  const ctx = await requireUser();
  const { t, f } = await getI18n();
  const [entry] = await loadCertificates(ctx, accountId);
  const m = entry?.months.find((x) => x.month === month && x.earned);
  if (!entry || !m) notFound();
  return (
    <>
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link href="/certificates" className="inline-flex items-center gap-1 text-sm text-fg-2 hover:text-fg"><ArrowLeft className="size-4" />{t.certificates.back}</Link>
        <PrintButton label={t.certificates.print} />
      </div>
      <div className="print-area mx-auto max-w-6xl">
        <Certificate {...monthlyCertificateProps({ t, f, account: entry.account, name: certificateName(ctx, t.topbar.trader) }, m)} />
      </div>
    </>
  );
}
