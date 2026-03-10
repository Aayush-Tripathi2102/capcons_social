export default function AuthRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="min-h-svh bg-zinc-50 dark:bg-background w-full flex items-center justify-center">
      {children}
    </main>
  );
}
