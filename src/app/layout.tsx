import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AKIOSTIC",
  description: "AKIOSTIC: the music of AKIO.",
  keywords: ["AKIO", "AKIOSTIC", "music"],
  authors: [{ name: "AKIO" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "AKIOSTIC",
    description: "AKIOSTIC: the music of AKIO.",
    siteName: "AKIOSTIC",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AKIOSTIC",
    description: "AKIOSTIC: the music of AKIO.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
      </body>
    </html>
  );
}
