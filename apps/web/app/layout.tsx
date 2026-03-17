import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "Astraveda Yoga OS",
  description: "One system to run your entire yoga center.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

