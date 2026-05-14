"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { MapPin, RemoveFormatting, Trash2, User } from "lucide-react";
import { MdAlternateEmail } from "react-icons/md";
import { HiMiniGlobeAlt } from "react-icons/hi2";
import SettingHeader from "../../_components/SettingHeader";
import { OptionsCard } from "../../_components/OptionsCard";

function titleToPathSegment(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function BasicSettings() {
  const router = useRouter();
  const params = useParams<{ circleslug: string }>();
  const circleslug = params?.circleslug ?? "";

  const optionsObject = [
    {
      title: "Name",
      description:
        "Your circle name will not change. This will be at default state.",
      value: "capcons",
      helpText: "",
      icon: <User className="size-5" />,
    },
    {
      title: "Tagline",
      description: "Add a short line that represents what your circle do.",
      value: "",
      helpText: "",
      icon: <MdAlternateEmail className="size-5" />,
    },
    {
      title: "Description",
      helpText: "",
      value: " ",
      description:
        "Share your goals or what you’re looking to achieve on the platform.",
      icon: <RemoveFormatting className="size-5" />,
    },
    {
      title: "Website",
      description:
        "Link your personal website, portfolio, or external profile.",
      helpText: "",
      value: "English (US)",
      icon: <HiMiniGlobeAlt className="size-5" />,
    },
    {
      title: "Location",
      helpText: "",
      value: "India",
      description:
        "Set your current city or region to help others discover you.",
      icon: <MapPin className="size-5" />,
    },
    {
      title: "Delete your Circle",
      helpText: "",
      description:
        "Your circle name, @username, and circle profile will no longer be viewable.",
      icon: <Trash2 className="size-5" />,
      isDanger: true,
    },
  ];

  const goToItem = (title: string) => {
    const segment = titleToPathSegment(title);
    if (!circleslug || !segment) return;
    router.push(`/social/circle/settings/${circleslug}/basic/${segment}`);
  };

  return (
    <>
      <SettingHeader
        items={[
          { label: "Settings", href: "/social/circle/settings" },
          { label: "Circle Settings" },
        ]}
      />
      <div className="flex-1 md:max-w-150! w-full min-w-0 pb-20 p-4">
        <p className="text-sm text-muted-foreground">
          See information about your account, download an archive of your data,
          or learn about your account deactivation options
        </p>
        <div className="flex flex-col gap-2 mt-4">
          {optionsObject.map((item, index) => (
            <div key={index}>
              <button
                type="button"
                className="w-full text-left outline-none"
                onClick={() => goToItem(item.title)}
              >
                <OptionsCard
                  title={item.title}
                  description={item.description}
                  isDanger={item.isDanger}
                  icon={item.icon}
                  className="py-2"
                />
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
