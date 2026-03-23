"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Camera } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Sheet,
  SheetPopup,
  SheetPanel,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form } from "@/components/ui/form";
import { Field, FieldLabel } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { toastManager } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { useProfileContext } from "./Profile.context";
import { useIsEditOpen, useProfileStore } from "@/stores/profile.store";
import { updateProfile } from "@/lib/api/profile.api";
import { queryKeys } from "@/lib/query-keys";
import type { UpdateProfileInput } from "@/lib/types/profile.types";

const updateProfileSchema = z.object({
  displayName: z.string().min(1, "Name is required").max(50),
  bio: z.string().max(160),
  location: z.string().max(30).optional(),
  websiteUrl: z.string().url("Invalid URL").or(z.literal("")).optional(),
});

export function ProfileEditModal() {
  const { user: userData } = useProfileContext();
  const user = userData?.data
  const isOpen = useIsEditOpen();
  const closeEdit = useProfileStore((s) => s.closeEditModal);
  const queryClient = useQueryClient();

  const form = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    // defaultValues from query data - zero useEffect to reset
    values: {
      displayName: user?.name ?? "",
      bio: user?.description ?? "",
      // location: user?.location ?? "",
      websiteUrl: user?.business_url ?? "",
    },
  });

  const bioLength = form.watch("bio")?.length ?? 0;

  const updateMutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: () => {
      toastManager.add({ title: "Profile updated" });
      // queryClient.invalidateQueries({ queryKey: queryKeys.profile(user?.userslug) });
      closeEdit();
    },
    onError: () => {
      toastManager.add({
        title: "Error",
        description: "Could not save changes.",
      });
    },
  });

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && closeEdit()}>
      <SheetPopup
        side="right"
        className="w-full sm:max-w-[31.25rem] flex flex-col gap-0 p-0"
      >
        <SheetHeader className="px-[1rem] py-[0.75rem] border-b border-border flex flex-row items-center justify-between">
          <SheetTitle className="text-xl font-bold">Edit profile</SheetTitle>
          <Button
            type="submit"
            form="edit-profile-form"
            disabled={updateMutation.isPending}
            className="rounded-full font-bold h-[2rem] px-[1rem] text-[0.9375rem]"
          >
            {updateMutation.isPending ? (
              <Spinner className="w-[1rem] h-[1rem]" />
            ) : (
              "Save"
            )}
          </Button>
        </SheetHeader>

        <SheetPanel>
          <Form {...form}>
            <form
              id="edit-profile-form"
              onSubmit={form.handleSubmit((data) =>
                updateMutation.mutate(data),
              )}
              className="flex flex-col gap-0"
            >
              {/* Cover upload zone */}
              <div className="relative w-full h-[9.375rem] bg-bg-secondary group cursor-pointer">
                <Label
                  htmlFor="cover-upload"
                  className="absolute inset-0 flex items-center justify-center cursor-pointer"
                >
                  <div className="w-[2.5rem] h-[2.5rem] rounded-full bg-black/50 hover:bg-black/70 flex items-center justify-center transition-colors">
                    <Camera className="w-[1.25rem] h-[1.25rem] text-white" />
                  </div>
                </Label>
                <input id="cover-upload" type="file" className="sr-only" />
              </div>

              <div className="flex flex-col gap-[1.5rem] p-[1rem]">
                <Field>
                  <FieldLabel className="text-[0.8125rem] text-text-secondary mb-[0.25rem]">
                    Name
                  </FieldLabel>
                  <Input
                    className="h-[2.75rem] text-[0.9375rem] bg-transparent border-border"
                    maxLength={50}
                    {...form.register("displayName")}
                  />
                </Field>

                <Field>
                  <div className="flex justify-between items-center mb-[0.25rem]">
                    <FieldLabel className="text-[0.8125rem] text-text-secondary">
                      Bio
                    </FieldLabel>
                    <span
                      className={cn(
                        "text-xs tabular-nums text-text-secondary",
                        bioLength > 150 && "text-danger",
                      )}
                    >
                      {bioLength}/160
                    </span>
                  </div>
                  <Textarea
                    className="resize-none text-[0.9375rem] min-h-[5rem] bg-transparent border-border"
                    maxLength={160}
                    {...form.register("bio")}
                  />
                </Field>

                <Field>
                  <FieldLabel className="text-[0.8125rem] text-text-secondary mb-[0.25rem]">
                    Location
                  </FieldLabel>
                  <Input
                    className="h-[2.75rem] text-[0.9375rem] bg-transparent border-border"
                    maxLength={30}
                    {...form.register("location")}
                  />
                </Field>

                <Field>
                  <FieldLabel className="text-[0.8125rem] text-text-secondary mb-[0.25rem]">
                    Website
                  </FieldLabel>
                  <Input
                    type="url"
                    className="h-[2.75rem] text-[0.9375rem] bg-transparent border-border"
                    {...form.register("websiteUrl")}
                  />
                </Field>
              </div>
            </form>
          </Form>
        </SheetPanel>
      </SheetPopup>
    </Sheet>
  );
}
