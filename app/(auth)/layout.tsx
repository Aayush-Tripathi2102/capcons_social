export default function AuthRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-background  flex items-center justify-center">
      {children}
    </main>
  );
}
