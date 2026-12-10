import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "263 Mall — Shop. Discover. Connect. | Zimbabwe Marketplace & Business Hub",
  description:
    "Order products online via WhatsApp with zero buyer fees, discover verified Zimbabwean businesses and services, and read ZimBusiness News. Featuring Print Circuit.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${jetbrains.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#faf9fc] text-[#1a0b2e]">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
