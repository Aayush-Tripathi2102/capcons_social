"use client";

export const dynamic = "force-dynamic";
import React, { useMemo, useState } from "react";
import SettingHeader from "../../_components/SettingHeader";
import { OptionsCard } from "../../_components/OptionsCard";

import { InfoIcon, User } from "lucide-react";
import { MdAlternateEmail, MdLocationOn } from "react-icons/md";
import { HiMiniLanguage } from "react-icons/hi2";
import { IoMdMale, IoMdFemale } from "react-icons/io";
import { FaBirthdayCake } from "react-icons/fa";

import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";

import { Popover, PopoverPopup, PopoverTrigger } from "@/components/ui/popover";

import {
  useGetProfile,
  useGetServerConfig,
  useUpdateProfile,
} from "@/hooks/api";

export default function AccountInfoSettingsPage() {
  const { data: profile } = useGetProfile();
  const { data: serverConfig } = useGetServerConfig();

  const { mutate: updateProfile, isPending } = useUpdateProfile();

  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");

  const formattedDob = useMemo(() => {
    if (!profile?.dob) return "14 April 2005";

    return new Date(profile.dob).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }, [profile?.dob]);

  const optionsObject = [
    {
      key: "username",
      title: "Username",
      editable: false,
      description: profile?.username || "user",
      helpText:
        "Your username is unique and visible to others. Username cannot be changed.",
      icon: <User className="size-5" />,
    },
    {
      key: "email",
      title: "Email",
      editable: false,
      description: serverConfig?.email || "example@gmail.com",
      helpText:
        "Your email is used for login and notifications. It is kept private.",
      icon: <MdAlternateEmail className="size-5" />,
    },
    {
      key: "country",
      title: "Country",
      editable: false,
      description: serverConfig?.country_code || "India",
      helpText: "Your country is managed from your account preferences.",
      icon: <MdLocationOn className="size-5" />,
    },
    {
      key: "language",
      title: "Language",
      editable: false,
      description: "English (US)",
      helpText: "Language preferences are managed globally for the app.",
      icon: <HiMiniLanguage className="size-5" />,
    },
    {
      key: "gender",
      title: "Gender",
      editable: true,
      type: "gender",
      description: profile?.gender || "Male",
      helpText: "Your gender is used to personalise your experience.",
      icon: <IoMdMale className="size-5" />,
    },
    {
      key: "dob",
      title: "Birthday",
      editable: true,
      type: "date",
      description: formattedDob,
      helpText:
        "Your birthday is used for age verification and never shown publicly.",
      icon: <FaBirthdayCake className="size-5" />,
    },
  ];

  const handleEdit = (index: number) => {
    const item = optionsObject[index];

    if (!item.editable) return;

    setEditingIndex(index);

    if (item.key === "dob" && profile?.dob) {
      setEditValue(new Date(profile.dob).toISOString().split("T")[0]);
      return;
    }

    setEditValue(item.description);
  };

  const handleCancel = () => {
    setEditingIndex(null);
    setEditValue("");
  };

  const handleSave = (index: number) => {
    const item = optionsObject[index];

    const basePayload = {
      gender: profile?.gender || "",
      dob: profile?.dob || "",
    };

    let payload: any = { ...basePayload };

    switch (item.key) {
      case "gender":
        payload.gender = editValue;
        break;

      case "dob":
        payload.dob = new Date(editValue).toISOString();
        break;

      default:
        return;
    }

    updateProfile(payload, {
      onSuccess: () => {
        setEditingIndex(null);
        setEditValue("");
      },
    });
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
          See information about your account and manage your personal details.
        </p>

        <div className="flex flex-col gap-2 mt-4">
          {optionsObject.map((item, index) => {
            const isEditing = editingIndex === index;

            return (
              <div key={index}>
                <button
                  type="button"
                  className="w-full text-left outline-none"
                  onClick={() => handleEdit(index)}
                >
                  <OptionsCard
                    title={item.title}
                    description={item.description}
                    icon={item.icon}
                    className={`py-2 ${
                      !item.editable ? "opacity-70 cursor-not-allowed" : ""
                    }`}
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
                    <div className="ml-6 flex flex-col gap-3">
                      {/* TEXT INPUT */}
                      {!item.type && (
                        <InputGroup>
                          <InputGroupInput
                            autoFocus
                            type="text"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            required
                            className="*:[input]:border-primary! outline-none! *:[input]:text-xs!"
                            size={"xs"}
                          />

                          <InputGroupAddon align="inline-end">
                            <Popover>
                              <PopoverTrigger
                                openOnHover
                                render={
                                  <Button
                                    aria-label="Info"
                                    size="icon-xs"
                                    variant="ghost"
                                  />
                                }
                              >
                                <InfoIcon />
                              </PopoverTrigger>

                              <PopoverPopup side="top" tooltipStyle>
                                <p className="text-xs!">{item.helpText}</p>
                              </PopoverPopup>
                            </Popover>
                          </InputGroupAddon>
                        </InputGroup>
                      )}

                      {/* GENDER */}
                      {item.type === "gender" && (
                        <div className="flex gap-3">
                          <button
                            type="button"
                            onClick={() => setEditValue("Male")}
                            className={`border rounded-xl px-4 py-2 text-sm flex items-center gap-2 ${
                              editValue === "Male"
                                ? "border-primary bg-primary/10"
                                : ""
                            }`}
                          >
                            <IoMdMale />
                            Male
                          </button>

                          <button
                            type="button"
                            onClick={() => setEditValue("Female")}
                            className={`border rounded-xl px-4 py-2 text-sm flex items-center gap-2 ${
                              editValue === "Female"
                                ? "border-primary bg-primary/10"
                                : ""
                            }`}
                          >
                            <IoMdFemale />
                            Female
                          </button>
                        </div>
                      )}

                      {/* DATE */}
                      {item.type === "date" && (
                        <input
                          type="date"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          className="border rounded-xl px-3 py-2 text-sm bg-background"
                          required
                        />
                      )}

                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          onClick={handleCancel}
                          disabled={isPending}
                          className="text-xs!"
                        >
                          Cancel
                        </Button>

                        <Button
                          type="submit"
                          size="xs"
                          disabled={isPending}
                          className="text-white text-xs!"
                        >
                          {isPending ? "Saving..." : "Save Changes"}
                        </Button>
                      </div>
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
