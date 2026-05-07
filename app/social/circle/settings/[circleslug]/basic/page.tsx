"use client";
import React, { useState } from "react";
import { InfoIcon, MapPin, RemoveFormatting, Trash2, User } from "lucide-react";
import { MdAlternateEmail, MdLocationOn } from "react-icons/md";
import { HiMiniGlobeAlt, HiMiniLanguage } from "react-icons/hi2";
import { IoMdMale } from "react-icons/io";
import { FaBirthdayCake } from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Popover, PopoverPopup, PopoverTrigger } from "@/components/ui/popover";
import SettingHeader from "../../_components/SettingHeader";
import { OptionsCard } from "../../_components/OptionsCard";

export default function BasicSettings() {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");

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

  const handleEdit = (index: number) => {
    setEditingIndex(index);
    setEditValue(optionsObject[index].value!);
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
                    isDanger={item.isDanger}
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
                      <InputGroup className="border-primary!">
                        <InputGroupInput
                          autoFocus
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          required
                          className={
                            "border-primary! outline-none! *:[input]:text-xs!"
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
