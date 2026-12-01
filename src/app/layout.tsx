import type { Metadata } from "next";
import { Fraunces, Nunito } from "next/font/google";
import Header from "@/components/Header";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  weight: ["700", "900"],
  variable: "--font-display",
});
const body = Nunito({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: "Ticket to Wonder",
  description: "Expand your intellect in any topic and learn something new.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <Header />
        <div className="awn" />
        <main>{children}</main>
      </body>
    </html>
  );
}
