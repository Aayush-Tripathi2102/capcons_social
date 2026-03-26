import { fetchProfile } from "@/lib/api/profile.api";
import { HomeSidebar } from "../../_components/HomeSidebar";

interface ProfileLayoutProps {
  children: React.ReactNode;
  params: Promise<{ userId: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;

  try {
    const user = await fetchProfile(userId);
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
  return (
    <div className="w-full flex-1 flex flex-row">
      <div className="bg-card max-w-150! w-full min-w-0  pb-20 min-h-svh">{children}</div>
      <div className="w-100 hidden md:block shrink-0  float-right  h-screen">
        <HomeSidebar />
      </div>
    </div>
  );
}
