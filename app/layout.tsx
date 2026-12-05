import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Duit Tracker",
  description: "Pantau duit masuk dan keluar dari semua akaun",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const RootLayout = ({ children }: LayoutProps<"/">) => (
  <html lang="ms" className="h-full antialiased">
    <body className="flex min-h-full flex-col font-sans">{children}</body>
  </html>
);

export default RootLayout;
