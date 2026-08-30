import {
  FeatureGrid,
  PlaceholderPage,
} from "@/components/layout/placeholder-page";

export default function LibraryPage() {
  return (
    <PlaceholderPage
      title="My"
      highlight="Library"
      description="Saved question papers, answer keys, and past uploads. Completed exam reviews can be accessed from Exams after processing."
      actionLabel="Upload new exam"
      actionHref="/exams/upload"
    >
      <FeatureGrid
        items={[
          {
            title: "Recent uploads",
            body: "Science Class VIII — Chapter 04 Electricity",
          },
          {
            title: "Templates",
            body: "MCQ, short answer, and mixed format templates",
          },
          {
            title: "Shared resources",
            body: "Department-wide question banks (demo)",
          },
          {
            title: "Export",
            body: "Download mapped results as JSON (via review session)",
          },
        ]}
      />
    </PlaceholderPage>
  );
}
