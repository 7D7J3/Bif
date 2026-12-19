import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bac-Info 3al-Tayer",
  description: "Cours vidéo et suivi de progression pour le Bac Informatique",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
