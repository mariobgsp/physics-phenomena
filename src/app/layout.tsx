import type { Metadata, Viewport } from "next";
import { StrictMode } from "react";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "katex/dist/katex.min.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Physics Lab - Interactive Simulations",
  description:
    "Interactive physics simulations. Drag sliders to change parameters and see physics respond instantly. Every equation links to verified sources.",
  openGraph: {
    title: "Physics Lab - Interactive Simulations",
    description:
      "Interactive physics simulations. Drag sliders to change parameters and see physics respond instantly.",
    type: "website",
  },
  icons: {
    icon: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0b0d",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <StrictMode>{children}</StrictMode>
      </body>
    </html>
  );
}
