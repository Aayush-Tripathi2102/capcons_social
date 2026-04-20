import { useGetProfile } from "@/hooks/api";
import React from "react";
import { PostCreator } from "./post-creator";
import { PostCreatorSubmitData } from "./types";

export function Editor({
  showOptions = true,
  showHeader = true,
  onSubmit,
  btnText = "Post",
  quotedPost,
  placeholder,
  className,
}: {
  showOptions?: boolean;
  onSubmit: (data: PostCreatorSubmitData) => void;
  btnText?: string;
  quotedPost?: React.ReactNode;
  placeholder?: string;
  className?: string;
  showHeader?: boolean;
}) {
  const { data: profileData } = useGetProfile();

  return (
    <PostCreator
      userName={profileData?.name || "Jane Doe"}
      username={profileData?.username || undefined}
      avatarUrl={
        profileData?.profile_picture ||
        "https://api.dicebear.com/8.x/avataaars/svg?seed=Jane"
      }
      onSubmit={(data) => {
        onSubmit(data);
      }}
      showOptions={showOptions}
      submitBtnText={btnText}
      quotedPost={quotedPost}
      className={className}
      placeholder={placeholder}
      showHeader={showHeader}
    />
  );
}
