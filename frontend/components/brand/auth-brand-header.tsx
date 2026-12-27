"use client";

import { BrandTagline } from "@/components/brand/brand-tagline";
import { InternAILogo } from "@/components/brand/internai-logo";

export function AuthBrandHeader() {
  return (
    <div className="auth-brand mb-6 flex flex-col items-center gap-3">
      {/* Icon and wordmark follow the appearance; the full logo file has its own dark backdrop. */}
      <InternAILogo href="/" />
      <BrandTagline />
    </div>
  );
}
