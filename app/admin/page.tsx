import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Admin",
};

export default function AdminPage() {
  return (
    <main className="page">
      <header className="page-header">
        <h1>Question bank</h1>
        <p>The admin dashboard is coming soon.</p>
      </header>
      <Link href="/">Back to the game</Link>
    </main>
  );
}
