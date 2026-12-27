"use client";

import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { SectionPanel } from "@/components/dashboard/shared/section-panel";
import { CertificationsModule } from "@/components/dashboard/intern/certifications-module";

export default function LearningCertificationsPage() {
  return (
    <div className="space-y-5">
    <DashboardPageHeader eyebrow="Learning" title="Certifications" subtitle="Upload course completion proof. Only admin-approved certifications become Verified." />
    <SectionPanel title="Certifications" hideTitle>
      <CertificationsModule />
    </SectionPanel>
    </div>
  );
}
