import type { Metadata } from "next";
import "./globals.css";
import { FinanceProvider } from "@/context/FinanceContext";
import { Navigation, MobileNavigation } from "@/components/ui/Navigation";

export const metadata: Metadata = {
  title: "FinanceAI - Smart Personal Finance Manager",
  description: "AI-powered personal finance manager to track expenses, analyze spending, and get smart recommendations",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased bg-gray-50">
        <FinanceProvider>
          <Navigation />
          <main className="md:ml-64 min-h-screen pb-20 md:pb-0">
            <div className="max-w-7xl mx-auto p-4 md:p-8">
              {children}
            </div>
          </main>
          <MobileNavigation />
        </FinanceProvider>
      </body>
    </html>
  );
}
