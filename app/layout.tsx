import React from "react"
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Splace",
  description:
    "A powerful multi-tenant platform to manage tenants, control features, and manage wallets easily and securely.",
  generator: "v0.app",
  icons: {
    icon: "/icon-splace.png",
    shortcut: "/icon-splace.png",
    apple: "/icon-splace.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
