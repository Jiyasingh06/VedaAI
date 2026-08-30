import {
  FeatureGrid,
  PlaceholderPage,
} from "@/components/layout/placeholder-page";

export default function AssignmentsPage() {
  return (
    <PlaceholderPage
      title="Assignments"
      description="Create, distribute, and grade assignments. For this hiring assessment, use Exams to demonstrate question extraction and answer mapping."
      actionLabel="Open Exams"
      actionHref="/exams/upload"
    >
      <FeatureGrid
        items={[
          {
            title: "Draft assignments",
            body: "3 drafts waiting to publish (demo data)",
          },
          {
            title: "Due this week",
            body: "Photosynthesis worksheet — Class VIII",
          },
          {
            title: "Auto-grading",
            body: "Powered by the same Gemini pipeline as Exams",
          },
          {
            title: "Rubrics",
            body: "Define marking schemes per question (demo)",
          },
        ]}
      />
    </PlaceholderPage>
  );
}
