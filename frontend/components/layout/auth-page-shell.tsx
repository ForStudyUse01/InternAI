import Image from "next/image";
import { SCREENS } from "@/components/home/studio/screens";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import type { AuthRole } from "@/lib/session";

const PANELS: Record<
  AuthRole,
  { label: string; headline: string; points: string[]; screen?: { src: string; alt: string } }
> = {
  intern: {
    label: "Student access",
    headline: "Your next internship starts here.",
    points: ["Build your profile and resume", "Find and apply for internships", "Track every application and interview"],
    screen: SCREENS.dashboard
  },
  company: {
    label: "Company access",
    headline: "Meet the interns you want to hire.",
    points: ["Post internships", "Review and shortlist applicants", "Run interviews and track the pipeline"],
    screen: SCREENS.company
  },
  admin: {
    label: "Administrator access",
    headline: "Keep the platform trustworthy.",
    points: ["Verify company accounts", "Review certifications", "Manage hiring score templates"]
  }
};

type AuthPageShellProps = {
  role: AuthRole;
  children: React.ReactNode;
};

export function AuthPageShell({ role, children }: AuthPageShellProps) {
  const panel = PANELS[role];
  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen focus:outline-none">
      <Navbar />
      <section className="auth-stage">
        <aside className="auth-aside">
          <p className="auth-label">{panel.label}</p>
          <p className="auth-headline">{panel.headline}</p>
          <ol className="auth-points">
            {panel.points.map((point, index) => (
              <li key={point}>
                <span className="auth-label" aria-hidden>
                  {String(index + 1).padStart(2, "0")}
                </span>
                {point}
              </li>
            ))}
          </ol>
          {panel.screen ? (
            <div className="auth-screen">
              <Image src={panel.screen.src} alt={panel.screen.alt} width={2200} height={1450} sizes="(min-width: 1024px) 45vw, 1px" quality={90} />
            </div>
          ) : null}
        </aside>
        <div className="auth-form ds-animate-in">{children}</div>
      </section>
      <Footer />
    </main>
  );
}
