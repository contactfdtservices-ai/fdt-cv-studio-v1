import type { Metadata, Viewport } from "next";
import Sidebar from "./sidebar";
import EnregistrerSw from "./enregistrer-sw";
import "./globals.css";

export const metadata: Metadata = {
  title: "FDT CV Studio",
  description: "Tableau de bord de gestion des dossiers CV",
  applicationName: "FDT CV Studio",
  appleWebApp: {
    capable: true,
    title: "FDT CV",
    statusBarStyle: "default",
  },
  icons: {
    icon: [{ url: "/icons/192", sizes: "192x192", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#172a25",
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
        <EnregistrerSw />
      </body>
    </html>
  );
}
