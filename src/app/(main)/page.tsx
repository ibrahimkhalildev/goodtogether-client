import { HeroSection } from "@/components/home/hero-section";
import { PlatformFeatures } from "@/components/home/platform-features";
import { RecentUpcomingEvents } from "@/components/home/recent-upcoming-events";

export default function Home() {
  return (
    <>
      <HeroSection />
      <PlatformFeatures />
      <RecentUpcomingEvents />
    </>
  );
}
