import Link from "next/link";
import { ShieldCheck, Wallet, CalendarClock, RotateCcw, BadgePercent } from "lucide-react";

import { PAYMENT_POLICY } from "@/lib/constants";
import { PAYMENT_PLAN_PATH } from "@/lib/payment-plans";

export function PaymentPolicy() {
  return (
    <div className="rounded-2xl bg-card ring-1 ring-foreground/10 p-5">
      <h3 className="font-semibold text-foreground mb-4">Payment &amp; Cancellation</h3>
      <ul className="space-y-3 text-sm">
        <li className="flex items-start gap-3">
          <Wallet className="size-4 text-accent shrink-0 mt-0.5" />
          <span className="text-muted-foreground">
            <span className="font-medium text-foreground">{PAYMENT_POLICY.depositPercent} deposit</span>{" "}
            {PAYMENT_POLICY.depositNote}
          </span>
        </li>
        <li className="flex items-start gap-3">
          <CalendarClock className="size-4 text-accent shrink-0 mt-0.5" />
          <span className="text-muted-foreground">
            Balance due <span className="font-medium text-foreground">{PAYMENT_POLICY.balanceDue}</span>
          </span>
        </li>
        <li className="flex items-start gap-3">
          <BadgePercent className="size-4 text-accent shrink-0 mt-0.5" />
          <span className="text-muted-foreground">
            <span className="font-medium text-foreground">Lipa Mdogo Mdogo</span> available on any
            package — pay the balance in 3–12 monthly instalments at 0% interest.{" "}
            <Link href={PAYMENT_PLAN_PATH} className="font-medium text-primary hover:underline">
              See how it works
            </Link>
          </span>
        </li>
        <li className="flex items-start gap-3">
          <RotateCcw className="size-4 text-accent shrink-0 mt-0.5" />
          <span className="text-muted-foreground">{PAYMENT_POLICY.freeCancellation}</span>
        </li>
        <li className="flex items-start gap-3">
          <ShieldCheck className="size-4 text-accent shrink-0 mt-0.5" />
          <span className="text-muted-foreground">
            {PAYMENT_POLICY.partialRefund}; {PAYMENT_POLICY.noRefund}
          </span>
        </li>
      </ul>
    </div>
  );
}