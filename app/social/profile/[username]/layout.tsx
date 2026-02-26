import { fetchProfile } from "@/lib/api/profile.api";

interface ProfileLayoutProps {
  children: React.ReactNode;
  params: Promise<{ username: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;

  try {
    const user = await fetchProfile(username);
    return {
      title: `${user.displayName} (@${user.username})`,
      description: user.bio,
      openGraph: {
        images: [user.avatarUrl],
      },
      twitter: {
        card: "summary_large_image",
        title: user.displayName,
        description: user.bio,
        images: [user.avatarUrl],
      },
    };
  } catch (error) {
    return {
      title: "Profile Not Found",
    };
  }
}

export default function ProfileLayout({ children }: ProfileLayoutProps) {
  return <>{children}</>;
}
