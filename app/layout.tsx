import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AssessmentProvider } from "@/lib/context/assessment-context";
import { ShellProvider } from "@/lib/context/shell-context";
import { UserProvider } from "@/lib/context/user-context";
import { AuthGuard } from "@/components/layout/auth-guard";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "VedaAI — Assessment Extraction & Answer Mapping",
  description:
    "Upload question papers and handwritten answer sheets for AI-powered extraction, mapping, and grading.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full`}>
      <body className="min-h-full font-sans antialiased">
        <AssessmentProvider>
          <UserProvider>
            <ShellProvider>
              <AuthGuard>{children}</AuthGuard>
            </ShellProvider>
          </UserProvider>
        </AssessmentProvider>
      </body>
    </html>
  );
}
