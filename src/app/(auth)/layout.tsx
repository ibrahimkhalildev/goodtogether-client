// Standalone auth pages (Login / Register): no Top Header, Header, or Footer.
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <main className="flex flex-1 flex-col">{children}</main>;
}
