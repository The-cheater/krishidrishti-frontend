import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Krishidrishti — Your Farm, Your Digital Twin",
  description:
    "A clearer view of your soil, crops and farm. Meet your digital twin from Krishidrishti.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
