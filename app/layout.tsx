import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import AccessibilityPanel from "../components/AccessibilityPanel";
import { AuthProvider } from "../contexts/AuthContext";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Personal Finance Chatbot",
  description: "AI-powered personal finance assistant with voice support",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} antialiased`}
      >
        <AuthProvider>
          <Navbar />
          <main style={{ minHeight: "calc(100vh - 120px)", padding: "20px" }}>
            {children}
          </main>
          <Footer />
          <AccessibilityPanel />
        </AuthProvider>
      </body>
    </html>
  );
}
