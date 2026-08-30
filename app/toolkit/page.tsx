import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { FeatureGrid } from "@/components/layout/placeholder-page";
import { Button } from "@/components/ui/button";
import {
  BookOpen,
  ClipboardCheck,
  FileSearch,
  Sparkles,
  Wand2,
} from "lucide-react";

const TOOLS = [
  {
    icon: FileSearch,
    title: "Question extractor",
    body: "Pull structured questions from PDF question papers — used in Exams.",
    href: "/exams/upload",
    active: true,
  },
  {
    icon: ClipboardCheck,
    title: "Answer mapper",
    body: "Match handwritten answers to questions with OCR regions.",
    href: "/exams/upload",
    active: true,
  },
  {
    icon: Wand2,
    title: "AI grader",
    body: "Generate marks and feedback per question automatically.",
    href: "/exams/upload",
    active: true,
  },
  {
    icon: BookOpen,
    title: "Lesson planner",
    body: "Draft lesson plans from syllabus topics (coming soon).",
    href: "#",
    active: false,
  },
];

export default function ToolkitPage() {
  return (
    <AppShell headerTitle="AI Toolkit">
      <div className="rounded-2xl border border-border bg-white p-8 shadow-sm lg:p-10">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-charcoal text-coral">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-charcoal">
                AI Teacher&apos;s Toolkit
              </h2>
              <p className="text-sm text-muted-foreground">
                Smart tools to save time on grading and prep
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {TOOLS.map((tool) => (
              <div
                key={tool.title}
                className="flex flex-col rounded-xl border border-border p-5 transition-colors hover:border-coral/30"
              >
                <tool.icon className="h-6 w-6 text-coral" />
                <p className="mt-3 text-sm font-semibold text-charcoal">
                  {tool.title}
                </p>
                <p className="mt-1 flex-1 text-xs leading-relaxed text-muted-foreground">
                  {tool.body}
                </p>
                {tool.active ? (
                  <Button asChild variant="outline" size="sm" className="mt-4 w-fit">
                    <Link href={tool.href}>Open in Exams</Link>
                  </Button>
                ) : (
                  <span className="mt-4 text-xs font-medium text-muted-foreground">
                    Coming soon
                  </span>
                )}
              </div>
            ))}
          </div>

          <FeatureGrid
            items={[
              {
                title: "Gemini multimodal",
                body: "Server-side only — keys never exposed to the browser.",
              },
              {
                title: "PDF + images",
                body: "Supports PDF, PNG, JPG, and WebP up to 10MB.",
              },
            ]}
          />
        </div>
      </div>
    </AppShell>
  );
}
