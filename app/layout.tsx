import type { Metadata, Viewport } from "next";
import { Inter, Inter_Tight } from "next/font/google";
import "./globals.css";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { getUser, getUserPermissions } from "@/config/auth-dal";
import { RootProviders } from "@/components/providers/Provider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
});

const META_THEME_COLORS = {
  light: "#ffffff",
  dark: "#09090b",
};

export const metadata: Metadata = {
  title: "Capcons",
  description:
    "Capcons is a modern web application focused on performance, accessibility, and seamless user experience",
};

export const viewport: Viewport = {
  width: "device-width",
  maximumScale: 1.0,
  initialScale: 1.0,
  userScalable: false,
  colorScheme: "light dark",
  themeColor: META_THEME_COLORS.light,
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const queryClient = new QueryClient();

  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: ["user"],
      queryFn: getUser,
    }),
    queryClient.prefetchQuery({
      queryKey: ["permissions"],
      queryFn: getUserPermissions,
    }),
  ]);

  const dehydratedState = dehydrate(queryClient);

  return (
    <html lang="en">
      <body className={`${inter.className} ${interTight.variable} antialiased`}>
        <RootProviders>
          <HydrationBoundary state={dehydratedState}>
            {children}
          </HydrationBoundary>
        </RootProviders>
      </body>
    </html>
  );
}
