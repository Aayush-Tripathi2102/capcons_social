"use client";
import React, { useState } from "react";
import SettingHeader from "../../_components/SettingHeader";
import {
  SettingsContainer,
  SettingsDescription,
  SettingsList,
} from "@/app/social/settings/_components/SettingsSection";
import { FileUpload } from "@/components/common/file-upload";
import {
  Card,
  CardHeader,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";

function LogoUploadContent() {
  return (
    <div className="h-full w-full gap-2 flex! flex-col items-center! justify-center! bg-background">
      <div className="p-2 w-full h-full group">
        <div
          className="
            h-full w-full
            rounded-lg
            border border-dashed border-border
            flex flex-col items-center justify-start gap-2 text-center
            cursor-pointer
            bg-muted/20
            transition-all duration-200 ease-out
            group-hover:bg-muted/40
            group-hover:border-primary/40
            group-hover:shadow-sm
          "
        >
          <div className="h-full flex flex-col gap-2 items-center justify-center">
            <div className="p-1 rounded-md border border-black/20 bg-white">
              <PlusIcon className="size-4 text-black transition-colors" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CircleSettingsImageryPage() {
  const [logoLight, setLogoLight] = useState<string>("");
  const [logoDark, setLogoDark] = useState<string>("");
  const [coverImage, setCoverImage] = useState<string>("");

  return (
    <>
      <SettingHeader
        items={[
          { label: "Settings", href: "/social/settings" },
          { label: "Imagery" },
        ]}
      />
      <SettingsContainer>
        <SettingsDescription>
          Customize the imagery of your overall Circle.
        </SettingsDescription>
        <SettingsList>
          <>
            {/* ── Network Logos ─────────────────────────────────────────── */}
            <Card className="p-4! gap-4!">
              <div>
                <CardHeader className="text-sm font-medium p-0!">
                  Profile Picture
                </CardHeader>
                <CardDescription className="p-0! text-xs!">
                  Change or update your profile picture.
                </CardDescription>
              </div>
              <CardContent className="py-0 px-0! w-fit!">
                {/* Light Logo */}
                <div className="space-y-2">
                  <div className="size-50">
                    <FileUpload
                      id="img-upload-light"
                      readFile
                      accept="images"
                      imageSrc={logoLight}
                      onChange={(data) => {
                        if (data.preview) setLogoLight(data.preview);
                      }}
                      className="w-full aspect-square border-0 ring-1! ring-border"
                      customContent={<LogoUploadContent />}
                      previewClassName="aspect-square object-cover"
                    />
                  </div>
                  <p className="text-xs text-center text-muted-foreground">
                    Min. 400 × 400 px
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* ── Cover Image ───────────────────────────────────────────── */}
            <Card className="p-4! gap-4!">
              <div>
                <CardHeader className="text-sm font-medium p-0!">
                  Cover Image
                </CardHeader>
                <CardDescription className="p-0! text-xs!">
                  Upload a banner image that appears at the top of your circle.
                </CardDescription>
              </div>
              <CardContent className="py-0 px-0!">
                <div className="">
                  <FileUpload
                    id="img-upload-cover"
                    readFile
                    accept="images"
                    imageSrc={coverImage}
                    onChange={(data) => {
                      if (data.preview) setCoverImage(data.preview);
                    }}
                    className="w-full aspect-video border-0 ring-1 ring-border"
                    previewClassName="aspect-video object-cover"
                    customContent={
                      <div className="h-full w-full flex flex-col gap-4 p-2 items-center! justify-center! bg-background">
                        <div className="p-4 h-full w-full group">
                          <div
                            className="
                              h-full w-full
                              rounded-lg
                              border border-dashed border-border
                              flex flex-col items-center justify-start gap-2 text-center
                              cursor-pointer
                              bg-muted/20
                              transition-all duration-200 ease-out
                              group-hover:bg-muted/40
                              group-hover:border-primary/40
                              group-hover:shadow-sm
                            "
                          >
                            <div className="h-full flex flex-col gap-2 items-center justify-center">
                              <div className="p-3 rounded-md border border-black/20 bg-white">
                                <PlusIcon className="size-4 text-black transition-colors" />
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2 flex-col items-center mr-4">
                          <Button size={"sm"} className="text-xs!">
                            Upload Cover
                          </Button>
                          <p className="text-xs text-muted-foreground whitespace-nowrap">
                            Min. 1200 × 400 px
                          </p>
                        </div>
                      </div>
                    }
                  />
                </div>
              </CardContent>
            </Card>
          </>
        </SettingsList>
      </SettingsContainer>
    </>
  );
}
