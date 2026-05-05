"use client";
import React, { useState } from "react";
import SettingHeader from "../../_components/SettingHeader";
import { OptionsCard } from "../../_components/OptionsCard";
import { InfoIcon, User } from "lucide-react";
import { MdAlternateEmail, MdLocationOn } from "react-icons/md";
import { HiMiniLanguage } from "react-icons/hi2";
import { IoMdMale } from "react-icons/io";
import { FaBirthdayCake } from "react-icons/fa";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Popover, PopoverPopup, PopoverTrigger } from "@/components/ui/popover";
import { useGetProfile, useGetServerConfig } from "@/hooks/api";

export default function AccountInfoSettingsPage() {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");
  const { data: profile, isLoading, error } = useGetProfile();
  const { data: serverConfig } = useGetServerConfig();

  const formattedDob = profile?.dob
    ? new Date(profile.dob).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "14 April 2005";

  console.log("Profile:", profile);
  console.log("Server Config:", serverConfig);

  const optionsObject = [
    {
      title: "Username",
      description: profile?.username || "user",
      helpText:
        "Your username is unique and visible to others. You can change it once every 30 days.",
      icon: <User className="size-5" />,
    },
    {
      title: "Email",
      description: serverConfig?.email || "vipinbhati347@gmail.com",
      helpText:
        "Your email is used for login and notifications. It is kept private and not shown on your profile.",
      icon: <MdAlternateEmail className="size-5" />,
    },
    {
      title: "Country",
      helpText:
        "Your country is used to personalise content and recommendations for your region.",
      description: serverConfig?.country_code || "India",
      icon: <MdLocationOn className="size-5" />,
    },
    {
      title: "Language",
      helpText:
        "Choose the language you want to use across the app. This affects the UI and content language.",
      description: "English (US)",
      icon: <HiMiniLanguage className="size-5" />,
    },
    {
      title: "Gender",
      helpText:
        "Your gender is used to personalise your experience. You can choose not to disclose it.",
      description: profile?.gender || "Male",
      icon: <IoMdMale className="size-5" />,
    },
    {
      title: "Birthday",
      helpText:
        "Your date of birth is used to verify your age and is never shared publicly.",
      description: formattedDob,
      icon: <FaBirthdayCake className="size-5" />,
    },
  ];

  const handleEdit = (index: number) => {
    setEditingIndex(index);
    setEditValue(optionsObject[index].description);
  };

  const handleCancel = () => {
    setEditingIndex(null);
    setEditValue("");
  };

  const handleSave = (index: number) => {
    console.log(`Saved ${optionsObject[index].title}:`, editValue);
    setEditingIndex(null);
    setEditValue("");
  };

  return (
    <>
      <SettingHeader
        items={[
          { label: "Settings", href: "/social/settings" },
          { label: "Your Account", href: "/social/settings/account" },
          { label: "Personal Information" },
        ]}
      />
      <div className="flex-1 md:max-w-150! w-full min-w-0 pb-20 p-4">
        <p className="text-sm text-muted-foreground">
          See information about your account, download an archive of your data,
          or learn about your account deactivation options
        </p>
        <div className="flex flex-col gap-2 mt-4">
          {optionsObject.map((item, index) => {
            const isEditing = editingIndex === index;
            return (
              <div key={index}>
                <button
                  type="button"
                  className="w-full text-left outline-none"
                  onClick={() => !isEditing && handleEdit(index)}
                >
                  <OptionsCard
                    title={item.title}
                    description={item.description}
                    icon={item.icon}
                    className="py-2"
                  />
                </button>

                {isEditing && (
                  <form
                    className="px-1 pt-2 pb-3 flex flex-col gap-3"
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSave(index);
                    }}
                  >
                    <div className="flex items-center gap-1 ml-6">
                      <InputGroup>
                        <InputGroupInput
                          autoFocus
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          required
                          className={
                            "*:[input]:border-primary! outline-none! *:[input]:text-xs!"
                          }
                          size={"xs"}
                        />
                        <InputGroupAddon align="inline-end">
                          <Popover>
                            <PopoverTrigger
                              openOnHover
                              render={
                                <Button
                                  aria-label="Password requirements"
                                  size="icon-xs"
                                  variant="ghost"
                                />
                              }
                            >
                              <InfoIcon />
                            </PopoverTrigger>
                            <PopoverPopup side="top" tooltipStyle>
                              <p className="text-xs!">{item?.helpText}</p>
                            </PopoverPopup>
                          </Popover>
                        </InputGroupAddon>
                      </InputGroup>

                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        onClick={handleCancel}
                        className="text-xs!"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        size="xs"
                        className="text-white text-xs!"
                      >
                        Save Changes
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
