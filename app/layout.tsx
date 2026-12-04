import type React from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "Ahmad Al-Habal | Senior QA Engineer & Product Quality",
    template: "%s | Ahmad Al-Habal",
  },
  description:
    "Ahmad Al-Habal is a Senior QA Engineer with 5+ years of experience in software testing, QA leadership, product quality, technical ownership, and software development.",
  applicationName: "Ahmad Al-Habal Portfolio",
  authors: [{ name: "Ahmad Al-Habal" }],
  creator: "Ahmad Al-Habal",
  robots: {
    index: true,
    follow: true,
  },
  keywords: [
    "Ahmad Al-Habal",
    "QA Specialist",
    "Quality Assurance",
    "Web Engineer",
    "Product Owner",
    "Portfolio",
    "Web Development",
  ],
  openGraph: {
    title: "Ahmad Al-Habal | Senior QA Engineer & Product Quality",
    description:
      "Explore Ahmad Al-Habal's experience in quality assurance, QA leadership, product quality, technical ownership, and software development.",
    type: "website",
    locale: "en_US",
    siteName: "Ahmad Al-Habal Portfolio",
  },
  twitter: {
    card: "summary",
    title: "Ahmad Al-Habal | Senior QA Engineer & Product Quality",
    description:
      "Senior QA engineering, product quality, QA leadership, product ownership, and software development portfolio by Ahmad Al-Habal.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
