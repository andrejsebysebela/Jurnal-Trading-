"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n/client";
import { fill } from "@/lib/i18n/config";
import { flattenErrors, payoutSchema } from "@/lib/validation/schemas";
import { savePayout } from "@/server/actions/payouts";

const localToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export function PayoutDialog({ accountId, currency, trigger }: { accountId: string; currency: string; trigger: React.ReactNode }) {
  const { t } = useI18n();
  const C = t.certificates;
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const init = () => ({ accountId, amount: "", paidOn: localToday(), note: "" });
  const [v, setV] = useState(init);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = payoutSchema(t, localToday()).safeParse(v);
    if (!parsed.success) { setErrors(flattenErrors(parsed.error)); return; }
    start(async () => {
      const r = await savePayout(v);
      if (!r.ok) { setErrors(r.fieldErrors ?? {}); toast.error(r.error); return; }
      toast.success(C.payoutSaved);
      setOpen(false);
      router.refresh();
    });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (o) { setV(init()); setErrors({}); } }}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent title={C.payoutTitle}>
        <form onSubmit={submit} className="grid grid-cols-2 gap-4" noValidate>
          <Field label={fill(C.amount, { currency })} error={errors.amount}>
            <Input name="amount" value={v.amount} onChange={(e) => setV({ ...v, amount: e.target.value })} inputMode="decimal" placeholder="2500" aria-invalid={!!errors.amount} autoFocus />
          </Field>
          <Field label={C.paidOn} error={errors.paidOn}>
            <Input name="paidOn" type="date" value={v.paidOn} max={localToday()} onChange={(e) => setV({ ...v, paidOn: e.target.value })} aria-invalid={!!errors.paidOn} />
          </Field>
          <Field label={`${C.note} (${t.common.optional})`} error={errors.note} className="col-span-2">
            <Input name="note" value={v.note} onChange={(e) => setV({ ...v, note: e.target.value })} placeholder={C.notePlaceholder} maxLength={500} />
          </Field>
          <div className="col-span-2 flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>{t.common.cancel}</Button>
            <Button type="submit" variant="primary" disabled={pending}>{pending ? t.common.saving : C.recordPayout}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
