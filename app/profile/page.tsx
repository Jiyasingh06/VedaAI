"use client";

import { useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { useUser } from "@/lib/context/user-context";
import type { UserProfile } from "@/lib/types/user";
import { Mail, School, UserRound } from "lucide-react";

function ProfileForm({ user }: { user: UserProfile }) {
  const { updateUser } = useUser();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [role, setRole] = useState(user.role);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser({ name, email, role });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div>
        <label className="mb-1.5 flex items-center gap-2 text-xs font-medium text-charcoal">
          <UserRound className="h-3.5 w-3.5" />
          Full name
        </label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-11 w-full rounded-xl border border-border px-3 text-sm outline-none ring-coral/30 focus:ring-2"
        />
      </div>

      <div>
        <label className="mb-1.5 flex items-center gap-2 text-xs font-medium text-charcoal">
          <Mail className="h-3.5 w-3.5" />
          Email
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="h-11 w-full rounded-xl border border-border px-3 text-sm outline-none ring-coral/30 focus:ring-2"
        />
      </div>

      <div>
        <label className="mb-1.5 flex items-center gap-2 text-xs font-medium text-charcoal">
          <School className="h-3.5 w-3.5" />
          Role
        </label>
        <input
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="h-11 w-full rounded-xl border border-border px-3 text-sm outline-none ring-coral/30 focus:ring-2"
        />
      </div>

      <div className="rounded-xl border border-border bg-muted/30 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          School
        </p>
        <p className="mt-1 text-sm font-medium text-charcoal">
          {user.school}, {user.schoolLocation}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <Button type="submit">Save changes</Button>
        <Button asChild variant="outline">
          <Link href="/settings">Account settings</Link>
        </Button>
        {saved && (
          <span className="text-sm font-medium text-emerald-600">
            Profile updated
          </span>
        )}
      </div>
    </form>
  );
}

export default function ProfilePage() {
  const { user } = useUser();

  return (
    <AppShell headerTitle="Profile" backHref="/home">
      <div className="mx-auto max-w-2xl rounded-2xl border border-border bg-white p-8 shadow-sm">
        <div className="mb-8 flex items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-200 to-rose-300 text-2xl font-bold text-charcoal">
            {user.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)}
          </div>
          <div>
            <h2 className="text-xl font-semibold text-charcoal">{user.name}</h2>
            <p className="text-sm text-muted-foreground">{user.role}</p>
            <p className="mt-1 text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>

        <ProfileForm key={`${user.name}-${user.email}-${user.role}`} user={user} />
      </div>
    </AppShell>
  );
}
