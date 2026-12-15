import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Smart Coastal Flood Monitoring and Early Warning System",
  description: "Educational IoT prototype. Not an official flood forecast or emergency warning.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body className="min-h-screen antialiased">{children}</body></html>);
}
