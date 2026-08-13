"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { AgentSettings, Tenant } from "@prisma/client";

import {
  onboardingSchema,
  type OnboardingInput,
  WEEKDAYS,
  TONE_OPTIONS,
  LANGUAGE_OPTIONS,
} from "@/lib/onboarding-schema";
import { Label, Input, Textarea, FieldError } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

const DAY_LABELS: Record<(typeof WEEKDAYS)[number], string> = {
  mon: "Mon",
  tue: "Tue",
  wed: "Wed",
  thu: "Thu",
  fri: "Fri",
  sat: "Sat",
  sun: "Sun",
};

const INDUSTRY_OPTIONS = [
  "Dental Clinic",
  "Aesthetic Clinic",
  "Other Service Business",
];

const TIMEZONE_OPTIONS = [
  "Europe/Istanbul",
  "Europe/London",
  "Europe/Berlin",
  "America/New_York",
  "America/Los_Angeles",
];

const STEPS = ["Company Information", "AI Employee Setup"] as const;

export function OnboardingWizard({
  tenant,
}: {
  tenant: Tenant & { agentSettings: AgentSettings | null };
}) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<OnboardingInput>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      company: {
        companyName: tenant.name,
        industry: tenant.industry ?? "",
        website: tenant.website ?? "",
        phone: tenant.phone ?? "",
        email: tenant.email ?? "",
        address: tenant.address ?? "",
        timezone: tenant.timezone,
        businessDays: ["mon", "tue", "wed", "thu", "fri"],
        openTime: "09:00",
        closeTime: "18:00",
      },
      agent: {
        agentName: tenant.agentSettings?.agentName ?? "AI Employee",
        tone: tenant.agentSettings?.tone ?? "PROFESSIONAL",
        language: tenant.agentSettings?.language ?? "tr",
        servicesDescription: tenant.agentSettings?.servicesDescription ?? "",
        targetCustomerDescription: tenant.agentSettings?.targetCustomerDescription ?? "",
        handoffInstructions: tenant.agentSettings?.handoffInstructions ?? "",
      },
    },
  });

  async function goNext() {
    const valid = await trigger("company");
    if (valid) setStep(1);
  }

  async function onSubmit(values: OnboardingInput) {
    setServerError(null);
    const res = await fetch("/api/onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setServerError(data.error ?? "Something went wrong. Please try again.");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="w-full max-w-2xl rounded-2xl border border-border bg-white p-8 shadow-sm">
      <div className="mb-8 flex items-center gap-3">
        {STEPS.map((label, i) => (
          <div key={label} className="flex flex-1 items-center gap-3">
            <div className="flex items-center gap-2">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                  i <= step ? "bg-brand text-white" : "bg-surface-muted text-muted"
                }`}
              >
                {i + 1}
              </div>
              <span className={`text-sm font-medium ${i === step ? "text-slate-900" : "text-muted"}`}>
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && <div className="h-px flex-1 bg-border" />}
          </div>
        ))}
      </div>

      {serverError && (
        <div className="mb-6">
          <Alert>{serverError}</Alert>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)}>
        {step === 0 && (
          <div className="space-y-4">
            <div>
              <Label htmlFor="companyName">Company name</Label>
              <Input id="companyName" {...register("company.companyName")} />
              <FieldError>{errors.company?.companyName?.message}</FieldError>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="industry">Industry</Label>
                <select
                  id="industry"
                  className="w-full rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  {...register("company.industry")}
                >
                  <option value="">Select an industry</option>
                  {INDUSTRY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <FieldError>{errors.company?.industry?.message}</FieldError>
              </div>
              <div>
                <Label htmlFor="timezone">Timezone</Label>
                <select
                  id="timezone"
                  className="w-full rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  {...register("company.timezone")}
                >
                  {TIMEZONE_OPTIONS.map((tz) => (
                    <option key={tz} value={tz}>
                      {tz}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="website">Website</Label>
                <Input id="website" placeholder="https://novadental.com" {...register("company.website")} />
                <FieldError>{errors.company?.website?.message}</FieldError>
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" placeholder="+90 555 000 00 00" {...register("company.phone")} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="email">Company email</Label>
                <Input id="email" type="email" placeholder="info@novadental.com" {...register("company.email")} />
                <FieldError>{errors.company?.email?.message}</FieldError>
              </div>
              <div>
                <Label htmlFor="address">Address</Label>
                <Input id="address" placeholder="Istanbul, Türkiye" {...register("company.address")} />
              </div>
            </div>

            <div>
              <Label>Business days</Label>
              <div className="flex flex-wrap gap-2">
                {WEEKDAYS.map((day) => (
                  <label
                    key={day}
                    className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm has-checked:border-brand has-checked:bg-brand-light has-checked:text-brand-dark"
                  >
                    <input type="checkbox" value={day} className="sr-only" {...register("company.businessDays")} />
                    {DAY_LABELS[day]}
                  </label>
                ))}
              </div>
              <FieldError>{errors.company?.businessDays?.message}</FieldError>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="openTime">Opens at</Label>
                <Input id="openTime" type="time" {...register("company.openTime")} />
              </div>
              <div>
                <Label htmlFor="closeTime">Closes at</Label>
                <Input id="closeTime" type="time" {...register("company.closeTime")} />
              </div>
            </div>

            <div className="pt-2">
              <Button type="button" className="w-full" onClick={goNext}>
                Continue
              </Button>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="agentName">What should the AI assistant call itself?</Label>
                <Input id="agentName" placeholder="Nova Assistant" {...register("agent.agentName")} />
                <FieldError>{errors.agent?.agentName?.message}</FieldError>
              </div>
              <div>
                <Label htmlFor="language">Language</Label>
                <select
                  id="language"
                  className="w-full rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  {...register("agent.language")}
                >
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <Label>Preferred tone of voice</Label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {TONE_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm has-checked:border-brand has-checked:bg-brand-light has-checked:text-brand-dark"
                  >
                    <input type="radio" value={opt.value} className="sr-only" {...register("agent.tone")} />
                    {opt.label}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="servicesDescription">What services do you provide?</Label>
              <Textarea
                id="servicesDescription"
                rows={3}
                placeholder="e.g. Dental implants, teeth whitening, Invisalign, routine cleaning…"
                {...register("agent.servicesDescription")}
              />
              <FieldError>{errors.agent?.servicesDescription?.message}</FieldError>
            </div>

            <div>
              <Label htmlFor="targetCustomerDescription">What kind of customers do you serve?</Label>
              <Textarea
                id="targetCustomerDescription"
                rows={3}
                placeholder="e.g. Adults looking for cosmetic and restorative dental care in Istanbul…"
                {...register("agent.targetCustomerDescription")}
              />
              <FieldError>{errors.agent?.targetCustomerDescription?.message}</FieldError>
            </div>

            <div>
              <Label htmlFor="handoffInstructions">When should conversations be transferred to a human?</Label>
              <Textarea
                id="handoffInstructions"
                rows={2}
                placeholder="e.g. When a customer asks for a discount, complains, or requests medical advice…"
                {...register("agent.handoffInstructions")}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="button" variant="secondary" className="flex-1" onClick={() => setStep(0)}>
                Back
              </Button>
              <Button type="submit" className="flex-1" disabled={isSubmitting}>
                {isSubmitting ? "Finishing…" : "Finish setup"}
              </Button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
