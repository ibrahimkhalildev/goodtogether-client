import { SiteHeader } from "@/components/layout/site-header";

// Public & private site pages: Top Header + Header (Footer will be added here).
export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">{children}</main>
    </>
  );
}
