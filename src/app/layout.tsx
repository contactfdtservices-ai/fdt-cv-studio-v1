import type { Metadata } from "next";
import Sidebar from "./sidebar";
import "./globals.css";

export const metadata: Metadata = {
  title: "FDT CV Studio",
  description: "Tableau de bord de gestion des dossiers CV",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>
        <div className="min-h-screen bg-[#f6f7f5] text-[#26342e] md:flex">
          <Sidebar />
          <div className="min-w-0 flex-1">{children}</div>
        </div>
      </body>
    </html>
  );
}
