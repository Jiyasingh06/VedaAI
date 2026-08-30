import { Suspense } from "react";
import ProcessingPageClient from "./processing-client";

export default function ProcessingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-surface text-sm text-muted-foreground">
          Loading...
        </div>
      }
    >
      <ProcessingPageClient />
    </Suspense>
  );
}
