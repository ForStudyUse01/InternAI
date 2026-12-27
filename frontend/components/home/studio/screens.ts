// Real screens of this app, taken with demo data. Retake them when the dashboards change.
const screen = (name: string, alt: string) => ({ src: `/home/${name}.webp`, alt });

export const SCREENS = {
  dashboard: screen("dashboard", "Intern dashboard with applications, readiness score and notifications"),
  placement: screen("placement", "Placement preparation hub with today's focus and readiness"),
  courses: screen("courses", "Free course library"),
  track: screen("track", "Progress analytics for an intern"),
  applications: screen("applications", "An intern's applications and their stages"),
  calendar: screen("calendar", "Personal calendar"),
  certifications: screen("certifications", "Certifications tracker"),
  interviews: screen("interviews", "Scheduled interviews"),
  search: screen("search", "Internship search"),
  support: screen("support", "Support page"),
  company: screen("company", "Company hiring dashboard"),
  pipeline: screen("pipeline", "Hiring pipeline board"),
  matching: screen("matching", "AI candidate matching"),
  analytics: screen("analytics", "Company analytics"),
  post: screen("post", "Post an internship form")
} as const;
