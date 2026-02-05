import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/app/login/authProvider";
import { Toaster } from "sonner";
import Navbar from "@/components/navbar/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Invoicing System",
  description: "Generate Invoices out of your excel sheet",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body
        suppressHydrationWarning
        className={`antialiased  min-h-full flex flex-col bg-gray-50`}
      >
        <AuthProvider>
          <Navbar />
          <Toaster richColors position="top-right" />
          <div className="flex-1 flex flex-col pt-16">{children}</div>
        </AuthProvider>
      </body>
    </html>
  );
}
