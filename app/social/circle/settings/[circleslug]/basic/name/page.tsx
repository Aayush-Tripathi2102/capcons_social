import { cookies } from "next/headers";
import { API_URL, API_ENDPOINTS } from "@/config/constants";
import SettingHeader from "../../../_components/SettingHeader";

async function fetchCircleNameBySlug(slug: string): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const res = await fetch(
      `${API_URL}/${API_ENDPOINTS.circles.profileBySlug(slug)}`,
      {
        headers: { Cookie: cookieStore.toString() },
        next: { revalidate: 60 },
      },
    );
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: { circle_name?: string } };
    const name = json?.data?.circle_name;
    return typeof name === "string" && name.trim() ? name.trim() : null;
  } catch {
    return null;
  }
}

export default async function NamePage({
  params,
}: {
  params: Promise<{ circleslug: string }>;
}) {
  const { circleslug } = await params;
  const basicHref = `/social/circle/settings/${circleslug}/basic`;
  const circleName = await fetchCircleNameBySlug(circleslug);
  const displayName = circleName ?? circleslug;

  return (
    <>
      <SettingHeader
        items={[
          { label: "Settings", href: "/social/circle/settings" },
          { label: "Circle Settings", href: basicHref },
          { label: "Name" },
        ]}
      />
      <div className="flex-1 md:max-w-150! w-full min-w-0 pb-20 p-4">
        <p className="text-[12.6px] text-muted-foreground mb-4">
          This is the name associated with your circle account and how others
          see you on CapCons.
        </p>
        <h1 className="text-[14px] font-medium">Name</h1>
        <p className="text-[12.6px] text-muted-foreground mb-4">
          Your Circle name is permanent and cannot be changed once created to
          maintain the integrity of connections within.
        </p>
        <p className="p-2 rounded bg-muted text-sm font-medium">{displayName}</p>
      </div>
    </>
  );
}
