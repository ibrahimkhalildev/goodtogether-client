import { HeroSection } from "@/components/home/hero-section";
import { PastEventsGallery } from "@/components/home/past-events-gallery";
import { PlatformFeatures } from "@/components/home/platform-features";
import { RecentUpcomingEvents } from "@/components/home/recent-upcoming-events";

export default function Home() {
  return (
    <>
      <HeroSection />
      <PlatformFeatures />
      <RecentUpcomingEvents />
      <PastEventsGallery />
    </>
  );
}
