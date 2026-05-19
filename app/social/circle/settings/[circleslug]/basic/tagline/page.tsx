import { cookies } from "next/headers";

import { API_URL, API_ENDPOINTS } from "@/config/constants";

import SettingHeader from "../../../_components/SettingHeader";
import TaglineForm from "./TaglineForm";

async function fetchCircleTaglineBySlug(slug: string): Promise<string | null> {
  try {
    const cookieStore = await cookies();

    const res = await fetch(
      `${API_URL}/${API_ENDPOINTS.circles.profileBySlug(slug)}`,
      {
        headers: {
          Cookie: cookieStore.toString(),
        },
        next: {
          revalidate: 60,
        },
      },
    );

    if (!res.ok) return null;

    const json = (await res.json()) as {
      data?: {
        tagline?: string;
      };
    };

    const tagline = json?.data?.tagline;

    return typeof tagline === "string" ? tagline : null;
  } catch {
    return null;
  }
}

export default async function TaglinePage({
  params,
}: {
  params: Promise<{ circleslug: string }>;
}) {
  const { circleslug } = await params;

  const basicHref = `/social/circle/settings/${circleslug}/basic`;

  const tagline = await fetchCircleTaglineBySlug(circleslug);

  return (
    <>
      <SettingHeader
        items={[
          {
            label: "Settings",
            href: "/social/circle/settings",
          },
          {
            label: "Circle Settings",
            href: basicHref,
          },
          {
            label: "Tagline",
          },
        ]}
      />

      <div className="flex-1 md:max-w-150! w-full min-w-0 pb-20 p-4">
        <p className="text-[12.6px] text-muted-foreground mb-4">
          This is the name associated with your circle account and how others
          see you on CapCons.
        </p>

        <h1 className="text-[14px] font-medium">Tagline</h1>

        <p className="text-[12.6px] text-muted-foreground mb-4">
          Your Circle name is permanent and cannot be changed once created to
          maintain the integrity of connections within.
        </p>

        <TaglineForm initialValue={tagline ?? ""} />
      </div>
    </>
  );
}
