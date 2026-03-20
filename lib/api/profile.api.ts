import type { 
  ProfileUser, 
  FeedMode, 
  PostPreview, 
  UpdateProfileInput 
} from "../types/profile.types";

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function fetchProfile(username: string): Promise<ProfileUser> {
  await sleep(1000);
  return {
    id: "user-1",
    username: username,
    displayName: username.charAt(0).toUpperCase() + username.slice(1),
    bio: "Passionate developer building the future of social media. 🚀 #web3 #react #typescript",
    avatarUrl: `https://assets.capcons.social//image/dNdnH2as_400x400_c1060cdd4c78.webp`,
    coverUrl: "https://assets.capcons.social//image/1500x500_b850359ec55b.webp",
    isVerified: true,
    verifiedType: "blue",
    location: "San Francisco, CA",
    websiteUrl: "https://github.com/antigravity",
    createdAt: "2024-01-01T00:00:00Z",
    followersCount: 12500,
    followingCount: 450,
    postsCount: 128,
    isFollowedByViewer: false,
    followsViewer: true,
    isBlockedByViewer: false,
    isOwner: username === "me",
    pinnedPost: {
      id: "post-pinned",
      content:
        "This is a pinned post! Check out the new Profile component implementation using TanStack Query and Zustand. 🚀",
      createdAt: "2024-02-20T10:00:00Z",
      likesCount: 1540,
      repliesCount: 42,
      retweetsCount: 12,
      bookmarksCount: 88,
      mediaUrls: [
        "https://images.unsplash.com/photo-1618477388954-7852f32655ec?q=80&w=800&h=450",
      ],
      isLikedByViewer: true,
      isRetweetedByViewer: false,
      isBookmarkedByViewer: true,
      isPinned: true,
    },
    highlights: [
      {
        id: "h1",
        label: "Dev Life",
        coverUrl: "https://api.dicebear.com/7.x/initials/svg?seed=DL",
      },
      {
        id: "h2",
        label: "Setup",
        coverUrl: "https://api.dicebear.com/7.x/initials/svg?seed=S",
      },
      {
        id: "h3",
        label: "Travel",
        coverUrl: "https://api.dicebear.com/7.x/initials/svg?seed=T",
      },
    ],
  };
}

export async function fetchFeed(
  userId: string,
  mode: FeedMode,
  cursor?: string,
): Promise<{ posts: PostPreview[]; nextCursor: string | null }> {
  await sleep(800);
  const page = cursor ? parseInt(cursor) : 1;
  const posts: PostPreview[] = Array.from({ length: 10 }).map((_, i) => ({
    id: `post-${mode}-${page}-${i}`,
    content: `This is a dummy ${mode} post number ${i + 1} from page ${page}. Built with rem-only units and no useEffect! #cleanCode`,
    createdAt: new Date(Date.now() - (i + page * 10) * 3600000).toISOString(),
    likesCount: Math.floor(Math.random() * 500),
    repliesCount: Math.floor(Math.random() * 100),
    retweetsCount: Math.floor(Math.random() * 50),
    bookmarksCount: Math.floor(Math.random() * 20),
    mediaUrls: i % 4 === 0 ? ["https://picsum.photos/seed/post-" + i + "/800/450"] : [],
    isLikedByViewer: Math.random() > 0.5,
    isRetweetedByViewer: Math.random() > 0.8,
    isBookmarkedByViewer: Math.random() > 0.9,
  }));

  return {
    posts,
    nextCursor: page < 5 ? (page + 1).toString() : null
  };
}

export async function fetchMedia(userId: string): Promise<{ items: { id: string; url: string; alt: string; type: "image" | "video" }[] }> {
  await sleep(600);
  return {
    items: Array.from({ length: 12 }).map((_, i) => ({
      id: `media-${i}`,
      url: `https://picsum.photos/seed/media-${i}/400/400`,
      alt: `Image ${i + 1}`,
      type: i % 5 === 0 ? "video" : "image"
    }))
  };
}

export async function followUser(userId: string): Promise<void> {
  await sleep(500);
}

export async function unfollowUser(userId: string): Promise<void> {
  await sleep(500);
}

export async function likePost(postId: string): Promise<void> {
  await sleep(300);
}

export async function updateProfile(data: UpdateProfileInput): Promise<void> {
  await sleep(1500);
  console.log("Updating profile with:", data);
}
