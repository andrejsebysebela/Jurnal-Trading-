import "server-only";
import { certificateMonths } from "@/lib/analytics";
import { listAccounts, listTrades, toAnalytics } from "@/lib/db/queries";
import type { UserContext } from "@/lib/db/session";

/** Certificate months for every account. Each account is one currency, so money is never mixed. */
export async function loadCertificates(ctx: UserContext, accountId?: string) {
  const [accounts, rows] = await Promise.all([listAccounts(ctx.supabase), listTrades(ctx.supabase, { accountId })]);
  const trades = toAnalytics(rows);
  return accounts
    .filter((a) => !accountId || a.id === accountId)
    .map((account) => ({ account, months: certificateMonths(trades.filter((t) => t.accountId === account.id), account.starting_balance, ctx.profile.timezone) }));
}
