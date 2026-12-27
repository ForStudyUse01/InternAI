import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { StudioHero, StudioWall } from "@/components/home/studio/studio-hero";
import {
  StudioAudience,
  StudioCta,
  StudioRoute,
  StudioServices,
  StudioStatement
} from "@/components/home/studio/studio-sections";
import { SmoothScroll } from "@/components/landing/SmoothScroll";
import { BrandVideoBand } from "@/components/landing/StoryScroll/BrandVideoBand";
import "./homepage.css";

export default function HomePage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="internai-home min-h-screen overflow-x-clip focus:outline-none"
    >
      <SmoothScroll />

      <div className="internai-home-content">
        <Navbar theme="dark" />

        <div className="hp-main">
          <StudioHero />
          <StudioWall />
          <StudioStatement />
          <StudioServices />
          <StudioRoute />
          <StudioAudience />
          <BrandVideoBand />
          <StudioCta />
        </div>

        <Footer theme="dark" />
      </div>
    </main>
  );
}
