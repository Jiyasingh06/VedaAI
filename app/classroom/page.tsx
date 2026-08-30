import {
  FeatureGrid,
  PlaceholderPage,
} from "@/components/layout/placeholder-page";

export default function ClassroomPage() {
  return (
    <PlaceholderPage
      title="My"
      highlight="Classroom"
      description="Manage classes, sections, and student rosters. This section is a UI placeholder — the core assessment demo lives under Exams."
      actionLabel="Go to Exams"
      actionHref="/exams/upload"
    >
      <FeatureGrid
        items={[
          { title: "Class VIII — Science", body: "32 students · 2 sections" },
          { title: "Class VII — Maths", body: "28 students · 1 section" },
          { title: "Attendance", body: "Track daily attendance (demo)" },
          { title: "Announcements", body: "Post updates to students (demo)" },
        ]}
      />
    </PlaceholderPage>
  );
}
