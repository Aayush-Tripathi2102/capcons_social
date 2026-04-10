import { API_URL, API_ENDPOINTS } from "@/config/constants";
import { HomeSidebar } from "../../_components/HomeSidebar";

interface CircleProfileLayoutProps {
  children: React.ReactNode;
  params: Promise<{ circleslug: string }>;
}

export async function generateMetadata({
  params,
}: CircleProfileLayoutProps) {
  const { circleslug } = await params;

  try {
    const res = await fetch(
      `${API_URL}/${API_ENDPOINTS.circles.profileBySlug(circleslug)}`,
    );
    if (!res.ok) throw new Error("Failed to fetch");
    const circle = await res.json();

    return {
      title: `${circle?.data?.circle_name} (@${circle?.data?.slug})`,
      description: circle?.data?.description,
      openGraph: {
        images: [circle?.data?.logo_url].filter(Boolean),
      },
      twitter: {
        card: "summary_large_image",
        title: circle?.data?.circle_name,
        description: circle?.data?.description,
        images: [circle?.data?.logo_url].filter(Boolean),
      },
    };
  } catch (error) {
    console.log(error);
    return {
      title: "Circle Not Found",
    };
  }
}

export default function ProfileLayout({ children }: CircleProfileLayoutProps) {
  return (
    <div className="w-full flex-1 flex flex-row">
      <div className="bg-card md:max-w-150! w-full min-w-0  pb-20 min-h-svh">
        {children}
      </div>
      <div className="w-90 hidden md:block shrink-0  float-right  h-screen">
        <HomeSidebar />
      </div>
    </div>
  );
}
