"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button, type ButtonProps } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n/client";


export function ConfirmButton({ action, title, description, confirmLabel, success, children, redirectTo, tone = "danger", ...btn }: ButtonProps & {
  action: () => Promise<{ ok: boolean; error?: string }>; title: string; description: string; confirmLabel?: string; success?: string; redirectTo?: string;
  /** "primary" for confirmations that do not delete anything */ tone?: "danger" | "primary";
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button {...btn}>{children}</Button></DialogTrigger>
      <DialogContent title={title} description={description}>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setOpen(false)}>{t.common.cancel}</Button>
          <Button variant={tone} disabled={pending} onClick={() => start(async () => {
            const r = await action();
            if (!r.ok) { toast.error(r.error ?? t.common.genericError); return; }
            if (success) toast.success(success);
            setOpen(false);
            if (redirectTo) router.push(redirectTo); else router.refresh();
          })}>{pending ? (tone === "danger" ? t.common.deleting : t.common.saving) : confirmLabel ?? t.common.delete}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
