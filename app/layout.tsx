import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: "Capcons Dashboard",
  description: "Multi-tenant dashboard for capcons.ai",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const queryClient = new QueryClient();

  // Prefetch critical data for SSR/Hydration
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
