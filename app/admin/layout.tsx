import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin" };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="site-shell admin-shell">
      <main className="page admin-page">{children}</main>
    </div>
  );
}
