"use client";

import { useForm } from "@tanstack/react-form";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOnboardingFormContext } from "@/app/(auth)/register/_components/OnboardingFormContext";
import {
  FileWithPreview,
  ImageCropper,
} from "@/components/ui/imagecrop/image-cropper";
import React from "react";
import { FileWithPath, useDropzone } from "react-dropzone";
import { Camera, PencilIcon } from "lucide-react";

export default function WhatShouldWeCallYouPage() {
  const form = useOnboardingFormContext();
  const [selectedFile, setSelectedFile] =
    React.useState<FileWithPreview | null>(null);
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [imgUrl, setImgUrl] = React.useState<string>(
    form.state.values.pfp || "https://api.dicebear.com/9.x/notionists/svg?seed=felix&backgroundColor=b6e3f4,c0aede,d1d4f9&scale=110",
  );

  const onDrop = React.useCallback(
    (acceptedFiles: FileWithPath[]) => {
      const file = acceptedFiles[0];
      if (!file) {
        alert("Selected image is too large!");
        return;
      }

      const fileWithPreview = Object.assign(file, {
        preview: URL.createObjectURL(file),
      });

      setSelectedFile(fileWithPreview);
      setDialogOpen(true);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".jpeg", ".jpg", ".png", ".webp"],
    },
  });

  const router = useRouter();

  const handleNext = async () => {
    // Validate only the username field before advancing
    form.setFieldValue("pfp", imgUrl);
    
    // state must be read after or synchronously it just holds the stale previous render's snapshot
    const state = form.state.values;
    console.log("Updated Form State Prep:", { ...state, pfp: imgUrl });
    
    if (!state.username || state.username.length < 3) {
      // Touch the field so errors appear
      await form.validateField("username", "change");
      return;
    }
    router.push("/register/description");
  };
  // const form = useForm({
  //   defaultValues: {
  //     fullName: "",
  //   },
  //   validators: {
  //     onMount: ({ value }) =>
  //       !value.fullName.trim() ? { fullName: "Name is required" } : undefined,
  //   },
  //   onSubmit: async ({ value }) => {
  //     console.log("Submitted:", value);
  //   },
  // });

  return (
    <main className="grid grid-cols-1 max-w-sm w-full  gap-6 px-6 py-8">
      <section className="flex w-full max-w-md flex-col items-center gap-8 py-16">
        <div className="flex flex-col items-center gap-1.5 text-center">
          <h1 className="text-base font-medium leading-tight tracking-tight text-foreground">
            What should we call you?
          </h1>
          <p className="text-sm text-muted-foreground">
            Not a Member?{" "}
            <Link href="#" className="text-sm  text-primary">
              Start a 14 day free trial.
            </Link>
          </p>
        </div>

        {selectedFile ? (
          <ImageCropper
            dialogOpen={isDialogOpen}
            setDialogOpen={setDialogOpen}
            selectedFile={selectedFile}
            setSelectedFile={setSelectedFile}
            setImgUrl={setImgUrl}
          />
        ) : (
          <div className="relative" {...getRootProps()}>
            <Avatar
              className="size-20 cursor-pointer ring-offset-0 ring-1! ring-slate-200 relative"
            >
              <input {...getInputProps()} />
              <AvatarImage
                src={imgUrl}
                alt="Your avatar"
                className="object-cover! size-20!"
              />
              <AvatarFallback>You</AvatarFallback>
              <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
                <Camera className="size-4 text-white" />
              </div>
            </Avatar>
            <div className="absolute top-0 right-0 p-1 bg-white dark:bg-black border dark:border-white border-border rounded-full flex items-center justify-center transition-opacity cursor-pointer">
              <PencilIcon className="size-3 text-black dark:text-white" />
            </div>
          </div>
        )}

        {/* <Avatar className="size-20 ring-4 ring-muted sm:size-24">
          <AvatarImage
            src="https://api.dicebear.com/9.x/notionists/svg?seed=felix&backgroundColor=b6e3f4,c0aede,d1d4f9&scale=110"
            alt="Your avatar"
          />
          <AvatarFallback>You</AvatarFallback>
        </Avatar> */}

        <form
          className="flex w-full flex-col items-center gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleNext();
          }}
        >
          <form.Field
            name="username"
            validators={{
              onChange: ({ value }) =>
                !value.trim()
                  ? "Name is required"
                  : value.trim().length < 2
                    ? "Name must be at least 2 characters"
                    : undefined,
            }}
          >
            {(field) => (
              <Field className="w-full">
                <Input
                  id={field.name}
                  name={field.name}
                  placeholder="Enter your full name"
                  type="text"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  size={"lg"}
                  className={"rounded-xl"}
                  aria-invalid={
                    field.state.meta.isTouched &&
                    field.state.meta.errors.length > 0
                  }
                />
                {field.state.meta.isTouched &&
                  field.state.meta.errors.length > 0 && (
                    <FieldError>
                      {String(field.state.meta.errors[0])}
                    </FieldError>
                  )}
              </Field>
            )}
          </form.Field>

          <Button
            type="submit"
            // disabled={!canSubmit || isSubmitting}
            className="rounded-full px-8 text-white"
          >
            Next
          </Button>
        </form>
      </section>
    </main>
  );
}
