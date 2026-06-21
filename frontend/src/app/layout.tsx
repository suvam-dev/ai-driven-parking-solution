import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });

export const metadata: Metadata = {
  title: "UrbanFlow — AI Parking Intelligence for Bengaluru | Targeted Enforcement Dashboard",
  description: "AI-driven parking intelligence platform that detects illegal parking hotspots using DBSCAN clustering and quantifies their impact on traffic flow to enable targeted enforcement across Bengaluru.",
  keywords: ["parking violations", "traffic intelligence", "DBSCAN clustering", "enforcement", "Bengaluru", "congestion hotspots"],
} as Metadata & { keywords: string[] };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${jakarta.variable} font-sans`}>
        {children}
      </body>
    </html>
  );
}
