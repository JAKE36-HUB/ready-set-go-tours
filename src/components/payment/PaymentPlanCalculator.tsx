"use client";

import { useMemo, useState } from "react";
import { CreditCard, MessageCircle, Wallet } from "lucide-react";

import { PAYMENT_PLAN_DEPOSIT_RATE, PAYMENT_PLAN_MONTHS } from "@/lib/payment-plans";
import { whatsappLink } from "@/lib/constants";

const MIN_BUDGET = 500;
const MAX_BUDGET = 20_000;
const DEFAULT_BUDGET = 3_500;
const PRESETS = [2_000, 3_500, 5_000, 7_500];

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const money = (value: number) => usd.format(Math.round(value));
const clampBudget = (value: number) =>
  Math.max(MIN_BUDGET, Math.min(MAX_BUDGET, Math.round(value)));

export function PaymentPlanCalculator() {
  // Keep the numeric budget and the text shown in the field separate so the
  // field can be cleared while typing (no forced "0" to delete first) and so
  // out-of-range values do not silently disagree with the estimate.
  const [budget, setBudget] = useState(DEFAULT_BUDGET);
  const [budgetInput, setBudgetInput] = useState(String(DEFAULT_BUDGET));
  const [months, setMonths] = useState<number>(6);

  const plan = useMemo(() => {
    const total = clampBudget(budget || MIN_BUDGET);
    const deposit = Math.round(total * PAYMENT_PLAN_DEPOSIT_RATE);
    const balance = Math.max(0, total - deposit);
    const monthly = Math.ceil(balance / months);
    return { total, deposit, balance, monthly };
  }, [budget, months]);

  const numericInput = budgetInput === "" ? null : Number(budgetInput);
  const budgetInvalid =
    numericInput !== null && (numericInput < MIN_BUDGET || numericInput > MAX_BUDGET);
  const budgetHelp =
    numericInput === null
      ? `Enter a budget between ${money(MIN_BUDGET)} and ${money(MAX_BUDGET)}, or use the slider.`
      : numericInput < MIN_BUDGET
        ? `Minimum package budget is ${money(MIN_BUDGET)}.`
        : numericInput > MAX_BUDGET
          ? `Maximum package budget is ${money(MAX_BUDGET)}.`
          : `Between ${money(MIN_BUDGET)} and ${money(MAX_BUDGET)} per person.`;

  const handleBudgetInput = (raw: string) => {
    // Digits only, no leading zeroes, capped to the maximum's digit length.
    const digits = raw.replace(/[^\d]/g, "").replace(/^0+(?=\d)/, "").slice(0, 6);
    setBudgetInput(digits);
    if (!digits) return;
    const value = Number(digits);
    if (value >= MIN_BUDGET && value <= MAX_BUDGET) setBudget(value);
  };

  const commitBudgetInput = () => {
    const parsed = budgetInput === "" ? NaN : Number(budgetInput);
    const next = Number.isFinite(parsed) && parsed > 0 ? clampBudget(parsed) : budget;
    setBudget(next);
    setBudgetInput(String(next));
  };

  const selectBudget = (value: number) => {
    setBudget(value);
    setBudgetInput(String(value));
  };

  const message =
    `Hello Ready Set Go Safaris, I'd like a Lipa Mdogo Mdogo plan for a package budget of about ` +
    `${money(plan.total)} per person, with a 30% deposit and ${months} monthly instalments. ` +
    `Please send me a payment schedule.`;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
      <div className="rounded-[1.75rem] border border-border bg-card p-6 shadow-card sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Wallet className="size-5" />
          </span>
          <div>
            <h3 className="font-display text-xl font-normal text-foreground">Estimate your plan</h3>
            <p className="text-sm text-muted-foreground">Move the slider or type your own budget.</p>
          </div>
        </div>

        <div className="mt-7">
          <label htmlFor="safari-budget" className="text-sm font-medium text-foreground">
            Package budget per person (USD)
          </label>
          <div className="relative mt-2">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">
              $
            </span>
            <input
              id="safari-budget"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={budgetInput}
              onChange={(event) => handleBudgetInput(event.target.value)}
              onBlur={commitBudgetInput}
              onKeyDown={(event) => {
                if (event.key === "Enter") event.currentTarget.blur();
              }}
              placeholder={String(DEFAULT_BUDGET)}
              aria-invalid={budgetInvalid || undefined}
              aria-describedby="safari-budget-help"
              className={`h-12 w-full rounded-xl border bg-background pl-8 pr-4 text-base font-semibold text-foreground outline-none transition-colors focus:ring-3 focus:ring-accent/20 ${
                budgetInvalid
                  ? "border-destructive focus:border-destructive"
                  : "border-input focus:border-accent"
              }`}
            />
          </div>
          <p
            id="safari-budget-help"
            className={`mt-2 text-xs ${
              budgetInvalid ? "text-destructive" : "text-muted-foreground"
            }`}
          >
            {budgetHelp}
          </p>
          <input
            type="range"
            min={MIN_BUDGET}
            max={MAX_BUDGET}
            step={100}
            value={plan.total}
            onChange={(event) => selectBudget(Number(event.target.value))}
            aria-label="Package budget"
            className="mt-4 w-full accent-[#F5A623]"
          />
          <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
            <span>{money(MIN_BUDGET)}</span>
            <span>{money(MAX_BUDGET)}</span>
          </div>
        </div>

        <div className="mt-6">
          <label htmlFor="plan-months" className="text-sm font-medium text-foreground">
            Number of monthly instalments
          </label>
          <select
            id="plan-months"
            value={months}
            onChange={(event) => setMonths(Number(event.target.value))}
            className="mt-2 h-12 w-full rounded-xl border border-input bg-background px-4 text-sm font-medium text-foreground outline-none transition-colors focus:border-accent focus:ring-3 focus:ring-accent/20"
          >
            {PAYMENT_PLAN_MONTHS.map((option) => (
              <option key={option} value={option}>
                {option} months
              </option>
            ))}
          </select>
        </div>

        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Popular budgets
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => selectBudget(preset)}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  plan.total === preset
                    ? "border-primary/30 bg-primary/10 text-primary"
                    : "border-border bg-background text-muted-foreground hover:border-primary/30 hover:text-foreground"
                }`}
              >
                {money(preset)}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-7 text-xs leading-relaxed text-muted-foreground">
          The deposit is fixed at 30%. The final payment may be adjusted by a few dollars (or the
          KES equivalent) so the instalments add up to your exact balance.
        </p>
      </div>

      <div className="rounded-[1.75rem] gradient-primary p-6 text-white shadow-premium sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-white/10 text-[#F7CE84] ring-1 ring-white/15">
            <CreditCard className="size-5" />
          </span>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-white/55">Your example plan</p>
            <p className="text-sm text-white/75">Indicative, per person</p>
          </div>
        </div>

        <dl className="mt-7 space-y-4 text-sm" aria-live="polite">
          <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
            <dt className="text-white/65">Package budget</dt>
            <dd className="font-semibold text-white">{money(plan.total)}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
            <dt className="text-white/65">Deposit (30%)</dt>
            <dd className="font-semibold text-white">{money(plan.deposit)}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-white/65">Balance to spread</dt>
            <dd className="font-semibold text-white">{money(plan.balance)}</dd>
          </div>
        </dl>

        <div className="mt-6 rounded-2xl bg-white/10 p-5 ring-1 ring-white/15">
          <p className="text-xs uppercase tracking-[0.18em] text-white/55">Pay monthly</p>
          <p className="mt-1 font-display text-4xl font-normal text-white">{money(plan.monthly)}</p>
          <p className="mt-1 text-sm text-white/65">
            for {months} months · 0% interest
          </p>
        </div>

        <div className="mt-6">
          <div className="h-2 overflow-hidden rounded-full bg-white/15">
            <div className="h-full w-[30%] rounded-full bg-[#F7CE84]" />
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-white/55">
            <span>30% deposit</span>
            <span>70% in instalments</span>
          </div>
        </div>

        <div className="mt-7 space-y-3">
          <a
            href={whatsappLink(message)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#F8D79A] text-sm font-semibold text-[#0B2A4A] transition-colors hover:bg-[#FFB627]"
          >
            <MessageCircle className="size-4" />
            Ask about this plan
          </a>
          <a
            href="#payment-plan-faq"
            className="flex h-11 w-full items-center justify-center rounded-full bg-white/10 text-sm font-medium text-white ring-1 ring-white/20 transition-colors hover:bg-white/15"
          >
            Read the common questions
          </a>
        </div>

        <p className="mt-5 text-xs leading-relaxed text-white/50">
          This is an estimate, not a booking. Your consultant confirms the final schedule in
          writing once your dates and lodges are confirmed.
        </p>
      </div>
    </div>
  );
}
