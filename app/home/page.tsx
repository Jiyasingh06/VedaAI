"use client";

import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { FeatureGrid } from "@/components/layout/placeholder-page";
import { Button } from "@/components/ui/button";
import { useUser } from "@/lib/context/user-context";
import { ClipboardList, Sparkles, Upload } from "lucide-react";

export default function HomePage() {
  const { user } = useUser();

  return (
    <AppShell headerTitle="Home" backHref="/home" showBack={false}>
      <div className="rounded-2xl border border-border bg-white p-8 shadow-sm lg:p-10">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm font-medium text-coral">
            Welcome back, {user.name.split(" ")[0]}
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-charcoal lg:text-3xl">
            Your AI-powered teaching dashboard
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground lg:text-base">
            This assessment focuses on the Exams workflow — upload a question
            paper and answer sheet, then review AI-mapped results with grading
            insights.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/exams/upload">
                <Upload className="h-4 w-4" />
                Upload exam files
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/toolkit">
                <Sparkles className="h-4 w-4" />
                AI Toolkit
              </Link>
            </Button>
          </div>

          <FeatureGrid
            items={[
              {
                title: "Exams — fully functional",
                body: "End-to-end pipeline: extract questions, map answers, optional AI grading.",
              },
              {
                title: "Answer sheet highlights",
                body: "Bounding boxes synced with selected questions in the review screen.",
              },
              {
                title: "Other sections",
                body: "Home, Classroom, Assignments, and Library are UI placeholders for the product shell.",
              },
              {
                title: "Need help?",
                body: "Click the ? icon in the header for a step-by-step guide.",
              },
            ]}
          />

          <div className="mt-8 flex items-center gap-2 rounded-xl border border-coral/20 bg-[#FFF4EF] px-4 py-3 text-sm text-charcoal">
            <ClipboardList className="h-4 w-4 shrink-0 text-coral" />
            <span>
              Ready to submit your assessment? Start at{" "}
              <Link href="/exams/upload" className="font-semibold text-coral hover:underline">
                Exams → Upload
              </Link>
            </span>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
