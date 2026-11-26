import type { Metadata } from "next";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider } from "@/context/AuthContext";
import { Toaster } from 'react-hot-toast';
import UpvoteWidget from '@/components/UpvoteWidget';

import "./globals.css";

export const metadata: Metadata = {
  title: "FinGenius | AI Personal Finance",
  description: "Your intelligent AI financial mentor.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased font-sans">
      <body className="min-h-full flex flex-col bg-background text-foreground transition-colors duration-200 selection:bg-indigo-500/30">
        <ThemeProvider>
          <AuthProvider>
            <Toaster position="top-center" />
            <UpvoteWidget />

            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
