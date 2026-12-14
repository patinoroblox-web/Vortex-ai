import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vortex — A space to think clearly",
  description: "Ask questions, develop ideas, and get useful work done with Vortex.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
