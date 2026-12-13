import type { Metadata } from "next";

// Page propre à chaque visiteur : pas utile dans Google.
export const metadata: Metadata = { title: "Mes favoris", robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
