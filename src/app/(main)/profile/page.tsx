import type { Metadata } from "next";
import { ProfileView } from "@/components/profile/profile-view";

export const metadata: Metadata = {
  title: "Profile — GoodTogether",
  description:
    "View and update your GoodTogether member profile, preferred community causes, and volunteer activity.",
};

export default function ProfilePage() {
  return (
    <section aria-label="My GoodTogether profile" className="w-full">
      <ProfileView />
    </section>
  );
}
