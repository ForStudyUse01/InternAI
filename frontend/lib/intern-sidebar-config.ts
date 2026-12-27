import type { LucideIcon } from "lucide-react";
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Bookmark,
  Bot,
  Box,
  Brain,
  Briefcase,
  Calendar,
  CalendarClock,
  ClipboardList,
  Code2,
  FileText,
  FolderKanban,
  Gauge,
  GraduationCap,
  HelpCircle,
  IdCard,
  LayoutGrid,
  LifeBuoy,
  LineChart,
  Lightbulb,
  MessageSquare,
  Mic,
  Radar,
  Rocket,
  Search,
  ThumbsUp,
  UserCheck,
  UserPen
} from "lucide-react";
import { FEATURE_FLAGS } from "@/constants/featureFlags";

export type InternSidebarItemConfig = {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: number;
  navVariant?: "muted";
};

export type InternSidebarSectionConfig = {
  title: string;
  items: InternSidebarItemConfig[];
  collapsible?: boolean;
  collapsibleIcon?: LucideIcon;
};

// Icons are unique on purpose: the collapsed rail shows nothing else.
const BASE_SECTIONS: InternSidebarSectionConfig[] = [
  {
    title: "Main",
    items: [
      { label: "Dashboard Overview", href: "/dashboard/intern", icon: LayoutGrid },
      { label: "Placement Hub", href: "/dashboard/intern/placement-hub", icon: Rocket }
    ]
  },
  {
    title: "My Profile",
    collapsible: true,
    items: [
      { label: "Profile", href: "/dashboard/intern/profile", icon: IdCard },
      { label: "Edit Profile", href: "/dashboard/intern/profile/edit", icon: UserPen, navVariant: "muted" },
      { label: "Resume", href: "/dashboard/intern/resume", icon: FileText },
      { label: "Resume Score", href: "/dashboard/intern/resume/score", icon: Gauge, navVariant: "muted" },
      ...(FEATURE_FLAGS.ENABLE_3D_PORTFOLIO
        ? [{ label: "3D Portfolio", href: "/dashboard/intern/portfolio", icon: Box }]
        : []),
      { label: "Skill Gap Analysis", href: "/dashboard/intern/skill-gap", icon: BarChart3 }
    ]
  },
  {
    title: "Find Internships",
    collapsible: true,
    collapsibleIcon: Briefcase,
    items: [
      { label: "Recommended Internships", href: "/dashboard/intern/internships/recommended", icon: ThumbsUp },
      { label: "Search Internships", href: "/dashboard/intern/internships/search", icon: Search },
      { label: "Saved Internships", href: "/dashboard/intern/internships/saved", icon: Bookmark }
    ]
  },
  {
    title: "AI Assistance",
    collapsible: true,
    collapsibleIcon: Bot,
    items: [{ label: "LinkedIn Scraper", href: "/dashboard/intern/ai-assistance/linkedin", icon: Radar }]
  },
  {
    title: "Applications",
    collapsible: true,
    collapsibleIcon: FolderKanban,
    items: [
      { label: "My Applications", href: "/dashboard/intern/applications", icon: ClipboardList },
      { label: "Scheduled Interviews", href: "/dashboard/intern/interviews", icon: CalendarClock },
      { label: "Personal Calendar", href: "/dashboard/intern/calendar", icon: Calendar },
      { label: "Analytics Center", href: "/dashboard/intern/track-progress", icon: LineChart }
    ]
  },
  {
    title: "Learning",
    collapsible: true,
    collapsibleIcon: GraduationCap,
    items: [
      { label: "Courses", href: "/dashboard/intern/learning/courses", icon: BookOpen },
      { label: "Certifications", href: "/dashboard/intern/learning/certifications", icon: Award },
      { label: "Mock Aptitude Test", href: "/dashboard/intern/learning/mock-aptitude", icon: Brain },
      { label: "Mock Technical Test", href: "/dashboard/intern/learning/mock-technical", icon: Code2 },
      { label: "Mock Interview", href: "/dashboard/intern/learning/mock-interview", icon: Mic }
    ]
  },
  {
    title: "Feedback & Support",
    collapsible: true,
    collapsibleIcon: LifeBuoy,
    items: [
      { label: "Notifications", href: "/dashboard/intern/notifications", icon: Bell },
      ...(FEATURE_FLAGS.ENABLE_CHAT
        ? [{ label: "Messages", href: "/dashboard/intern/chat", icon: MessageSquare }]
        : []),
      { label: "HR Feedback", href: "/dashboard/intern/feedback/hr", icon: UserCheck },
      { label: "Suggestions", href: "/dashboard/intern/feedback/suggestions", icon: Lightbulb },
      { label: "Help / Support", href: "/dashboard/intern/support", icon: HelpCircle }
    ]
  }
];

export function getInternSidebarSections(chatUnread = 0): InternSidebarSectionConfig[] {
  if (!FEATURE_FLAGS.ENABLE_CHAT || chatUnread <= 0) return BASE_SECTIONS;

  return BASE_SECTIONS.map((section) => {
    if (section.title !== "Feedback & Support") return section;
    return {
      ...section,
      items: section.items.map((item) =>
        item.href === "/dashboard/intern/chat" ? { ...item, badge: chatUnread > 9 ? 9 : chatUnread } : item
      )
    };
  });
}

export function isInternSidebarItemActive(pathname: string, href: string) {
  // These have a child route with its own sidebar item (profile/edit, resume/score): match exactly,
  // or both items claim to be the current page.
  const exact = ["/dashboard/intern", "/dashboard/intern/profile", "/dashboard/intern/resume"];
  if (exact.includes(href)) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}
