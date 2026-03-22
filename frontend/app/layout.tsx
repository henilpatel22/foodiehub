import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/store/StoreProvider";
import { ThemeProvider } from "next-themes";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AIChatbot from "@/components/ai/AIChatbot";
import { NotificationContainer } from "@/components/ui/Notification";
import { GoogleAuthProvider } from "@/providers/GoogleAuthProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Restaurant & Table Booking System",
  description: "Modern food ordering and table reservation platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100 flex flex-col min-h-screen transition-colors duration-300`}
      >
        <StoreProvider>
          <GoogleAuthProvider>
            <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
              <Navbar />
              <main className="flex-grow">
                {children}
              </main>
              <Footer />
              <AIChatbot />
              <NotificationContainer />
            </ThemeProvider>
          </GoogleAuthProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
