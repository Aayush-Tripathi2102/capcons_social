"use client";

import { ProfileProvider } from "./Profile.context";
import { ProfileCover } from "./Profile.cover";
import { ProfileAvatar } from "./Profile.avatar";
import { ProfileIdentity } from "./Profile.identity";
import { ProfileBio } from "./Profile.bio";
import { ProfileMeta } from "./Profile.meta";
import { ProfileStats } from "./Profile.stats";
import { ProfileActions } from "./Profile.actions";
import { ProfileTabs } from "./Profile.tabs";
import { ProfileFeed } from "./Profile.feed";
import { ProfileMedia } from "./Profile.media";
import { ProfileHighlights } from "./Profile.highlights";
import { ProfilePinned } from "./Profile.pinned";
import { ProfileEditModal } from "./Profile.edit-modal";

interface ProfileProps {
  username: string;
  children: React.ReactNode;
}

export function Profile({ username, children }: ProfileProps) {
  return (
    <ProfileProvider username={username}>
      {/* max-w in rem: 37.5rem = 600px equiv */}
      <article className="max-w-[37.5rem] w-full mx-auto border-x border-border min-h-screen">
        {children}
      </article>
    </ProfileProvider>
  );
}
