"use client";

import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { useUser } from "@/lib/context/user-context";

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-border p-4">
      <div>
        <p className="text-sm font-medium text-charcoal">{label}</p>
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
          checked ? "bg-coral" : "bg-muted"
        }`}
      >
        <span
          className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${
            checked ? "left-[22px]" : "left-0.5"
          }`}
        />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const { settings, updateSettings, signOut } = useUser();

  return (
    <AppShell headerTitle="Settings" backHref="/profile">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-charcoal">Preferences</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Control how VedaAI behaves during exam review.
          </p>

          <div className="mt-5 space-y-3">
            <ToggleRow
              label="Email notifications"
              description="Get notified when answer mapping completes."
              checked={settings.emailNotifications}
              onChange={(v) => updateSettings({ emailNotifications: v })}
            />
            <ToggleRow
              label="AI grading insights"
              description="Generate marks and feedback for mapped answers."
              checked={settings.gradingInsights}
              onChange={(v) => updateSettings({ gradingInsights: v })}
            />
            <ToggleRow
              label="Auto-expand questions"
              description="Expand the selected question card by default in review."
              checked={settings.autoExpandQuestions}
              onChange={(v) => updateSettings({ autoExpandQuestions: v })}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-charcoal">Account</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your profile and session.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button asChild variant="outline">
              <Link href="/profile">Edit profile</Link>
            </Button>
            <Button variant="outline" onClick={signOut}>
              Sign out
            </Button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
