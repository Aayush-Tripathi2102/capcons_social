import { HomeSidebar } from "../../_components/HomeSidebar";
import { API_URL, API_ENDPOINTS } from "@/config/constants";
import { cookies } from "next/headers";

interface ProfileLayoutProps {
  children: React.ReactNode;
  params: Promise<{ userslug: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ userslug: string }>;
}) {
  const { userslug } = await params;
  console.log(`${API_URL}${API_ENDPOINTS.profile.userBySlug(userslug)}`);

  try {
    const cookieStore = await cookies();
    const res = await fetch(`${API_URL}${API_ENDPOINTS.profile.userBySlug(userslug)}`, {
      headers: {
        Cookie: cookieStore.toString(),
      },
    });
    if (!res.ok) throw new Error("Failed to fetch");
    const user = await res.json();
    console.log(res,user)
    return {
      title: `${user?.data?.name} (@${user?.data?.name})`,
      description: user?.data?.description,
      openGraph: {
        images: [user?.data?.pfp_url].filter(Boolean),
      },
      twitter: {
        card: "summary_large_image",
        title: user?.data?.name,
        description: user?.data?.description,
        images: [user?.data?.pfp_url].filter(Boolean),
      },
    };
  } catch (error) {
    console.log(error);
    return {
      title: "Profile Not Found",
    };
  }
}

export default function ProfileLayout({ children }: ProfileLayoutProps) {
  return (
    <>
      <div className="bg-card md:max-w-150! w-full min-w-0  pb-20 min-h-svh">{children}</div>
      <div className="w-90 hidden md:block shrink-0  float-right  h-screen">
        <HomeSidebar />
      </div>
    </>
  );
}
