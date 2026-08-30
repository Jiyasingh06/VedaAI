"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

interface PlaceholderPageProps {
  title: string;
  highlight?: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  children?: React.ReactNode;
}

export function PlaceholderPage({
  title,
  highlight,
  description,
  actionLabel = "Go to Exams",
  actionHref = "/exams/upload",
  children,
}: PlaceholderPageProps) {
  return (
    <AppShell headerTitle={title}>
      <div className="rounded-2xl border border-border bg-white p-8 shadow-sm lg:p-10">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-semibold tracking-tight text-charcoal lg:text-3xl">
            {title}{" "}
            {highlight && <span className="text-coral">{highlight}</span>}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground lg:text-base">
            {description}
          </p>
          {children}
          <div className="mt-8">
            <Button asChild size="lg">
              <Link href={actionHref}>
                {actionLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

export function FeatureGrid({
  items,
}: {
  items: { title: string; body: string }[];
}) {
  return (
    <div className="mt-8 grid gap-3 text-left sm:grid-cols-2">
      {items.map((item) => (
        <div
          key={item.title}
          className={cn(
            "rounded-xl border border-border bg-muted/30 p-4 transition-colors hover:border-coral/30",
          )}
        >
          <p className="text-sm font-semibold text-charcoal">{item.title}</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {item.body}
          </p>
        </div>
      ))}
    </div>
  );
}
