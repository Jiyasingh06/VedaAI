import type { LucideIcon } from "lucide-react";
import {
  ClipboardList,
  Clock,
  FileText,
  LayoutGrid,
  Monitor,
} from "lucide-react";

export interface NavItem {
  label: string;
  icon: LucideIcon;
  href: string;
  description?: string;
}

export const navItems: NavItem[] = [
  {
    label: "Home",
    icon: LayoutGrid,
    href: "/home",
    description: "Dashboard overview and quick actions",
  },
  {
    label: "My Classroom",
    icon: Monitor,
    href: "/classroom",
    description: "Classes, students, and sections",
  },
  {
    label: "Assignments",
    icon: FileText,
    href: "/assignments",
    description: "Create and review assignments",
  },
  {
    label: "Exams",
    icon: ClipboardList,
    href: "/exams/upload",
    description: "Upload papers and map answers",
  },
  {
    label: "My Library",
    icon: Clock,
    href: "/library",
    description: "Saved resources and past uploads",
  },
];

export function isNavActive(pathname: string, href: string): boolean {
  if (href.startsWith("/exams")) {
    return pathname.startsWith("/exams");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
