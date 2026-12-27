import { ApplicationPipelineStepper } from "@/components/dashboard/intern/application-pipeline-stepper";
import type { Application } from "@/lib/intern-portal";

type ApplicationCardProps = {
  app: Application;
  /** Label and value pairs shown between the heading and the progress track. */
  fields?: Array<{ label: string; value: React.ReactNode }>;
  /** Actions, placed beside the heading. */
  children?: React.ReactNode;
};

/** One application: role and company, its key fields, and pipeline progress. */
export function ApplicationCard({ app, fields, children }: ApplicationCardProps) {
  const titleId = `application-${app._id}`;
  const company = app.internship?.company?.companyName || "Company";
  const location = app.internship?.location;

  return (
    <article className="ds-card intern-row ds-animate-in" aria-labelledby={titleId}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 id={titleId} className="ds-h3">
            {app.internship?.role || "Internship"}
          </h3>
          <p className="ds-caption mt-0.5">{location ? `${company} · ${location}` : company}</p>
        </div>
        {children ? <div className="flex flex-wrap items-center gap-2">{children}</div> : null}
      </div>

      {fields ? (
        <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-4">
          {fields.map((field) => (
            <div key={field.label} className="min-w-0">
              <dt className="ds-label">{field.label}</dt>
              <dd className="mt-1 text-sm font-semibold text-[var(--ds-text)]">{field.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      <div className="mt-5 border-t border-[var(--ds-border)] pt-4">
        <ApplicationPipelineStepper status={app.status} compact />
      </div>
    </article>
  );
}
