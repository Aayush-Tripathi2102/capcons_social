import type { Metadata } from "next";
import { notFound } from "next/navigation";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface PostPageProps {
  params: Promise<{ id: string }>;
}

// ─────────────────────────────────────────────────────────────────────────────
// Static params — tells Next.js which IDs to pre-render at build time
// ─────────────────────────────────────────────────────────────────────────────

export async function generateStaticParams() {
  return postsData.map((_: any, index: number) => ({
    id: String(index),
  }));
}

// ─────────────────────────────────────────────────────────────────────────────
// Dynamic metadata per post
// ─────────────────────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const { id } = await params;
  const index = parseInt(id, 10);
  const post = postsData[index];

  if (!post) {
    return { title: "Post not found" };
  }

  const title = post.content
    ? `${post.author ?? "Post"}: "${post.content.slice(0, 80)}${post.content.length > 80 ? "…" : ""}"`
    : `Post by ${post.author ?? "Unknown"}`;

  const description = post.content ?? `A post by ${post.author}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      authors: post.username ? [`@${post.username}`] : undefined,
    },
    twitter: {
      card: "summary",
      title,
      description,
      creator: post.username ? `@${post.username}` : undefined,
    },
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Page — Server Component
// Fetches data, 404s on bad id, passes to Client Component
// ─────────────────────────────────────────────────────────────────────────────

export default async function PostPage({ params }: PostPageProps) {
  const { id } = await params;
  const index = parseInt(id, 10);

  // Validate id
  if (isNaN(index) || index < 0 || index >= postsData.length) {
    notFound();
  }

  const post = postsData[index];
  const replies = getRepliesForPost(index);

  return <PostDetailClient post={post} replies={replies} postIndex={index} />;
}

import type { Reply } from "@/components/posts/_components/type";
import { postsData } from "@/lib/demo";
import PostDetailClient from "@/components/posts/postDetailClient";

// ─────────────────────────────────────────────────────────────────────────────
// Example replies for postsData[0] — plain text "productivity system" post
// ─────────────────────────────────────────────────────────────────────────────

export const repliesForPost0: Reply[] = [
  {
    id: "r1",
    author: "Dev Marathe",
    username: "devmarathe",
    avatar: "D",
    verified: true,
    verifiedType: "blue",
    content:
      "100% this. I've tried Notion, Linear, Obsidian, and a custom-built system. I still come back to a small notebook I keep beside my keyboard every single day.",
    time: "1h",
    likes: "892",
    retweets: "41",
    replies: "12",
    isAuthorReply: false,
    subReplies: [
      {
        id: "r1-s1",
        author: "Lena Fischer",
        username: "lenafischer",
        avatar: "L",
        verified: true,
        verifiedType: "blue",
        content:
          "Same! There's something about pen on paper that just clicks differently 😅",
        time: "58m",
        likes: "234",
        retweets: "8",
        replies: "3",
      },
      {
        id: "r1-s2",
        author: "Kira Patel",
        username: "kirapatel",
        avatar: "K",
        verified: false,
        content:
          "The notebook is the OG productivity app. No loading times, no updates, no subscription.",
        time: "47m",
        likes: "411",
        retweets: "22",
        replies: "6",
      },
    ],
  },
  {
    id: "r2",
    author: "Mia Torres",
    username: "mia_torres",
    avatar: "M",
    verified: false,
    content:
      "Disagree a little — I think there's value in finding a system that's *slightly* uncomfortable at first. That friction forces you to be intentional about what you commit to.",
    time: "1h",
    likes: "1.2K",
    retweets: "198",
    replies: "47",
    hasThread: false,
  },
  {
    id: "r3",
    author: "James Okafor",
    username: "jamesokafor",
    avatar: "J",
    verified: false,
    content:
      "The thing nobody says: the best productivity system is one you can set up in under 10 minutes. If you spend 3 hours configuring it, you've already lost the plot.",
    time: "55m",
    likes: "3.4K",
    retweets: "812",
    replies: "201",
  },
  {
    id: "r4",
    author: "Lena Fischer",
    username: "lenafischer",
    avatar: "L",
    verified: true,
    verifiedType: "blue",
    content:
      "Exactly why I wrote this. Thanks for sharing this — the replies have been great 🙏",
    time: "30m",
    likes: "441",
    retweets: "14",
    replies: "8",
    isAuthorReply: true,
  },
  {
    id: "r5",
    author: "Aryan Shah",
    username: "aryanshah_",
    avatar: "A",
    verified: false,
    content:
      "GTD, Zettelkasten, PARA, Time Blocking, Eat the Frog... I've tried them all. My current system: a sticky note on my monitor that says 'DO THE HARD THING FIRST'.",
    time: "45m",
    likes: "5.8K",
    retweets: "1.1K",
    replies: "312",
    subReplies: [
      {
        id: "r5-s1",
        author: "Priya Nair",
        username: "priyanair",
        avatar: "P",
        verified: true,
        verifiedType: "blue",
        content: "This is literally a $0 productivity course and it slaps 😭",
        time: "38m",
        likes: "1.9K",
        retweets: "88",
        replies: "12",
      },
    ],
  },
  {
    id: "r6",
    author: "Sophie Müller",
    username: "sophiemueller",
    avatar: "S",
    verified: false,
    content:
      "What if you genuinely don't know what works for you yet? Any advice for someone who's just starting to build habits?",
    time: "40m",
    likes: "87",
    retweets: "3",
    replies: "14",
  },
  {
    id: "r7",
    author: "Lena Fischer",
    username: "lenafischer",
    avatar: "L",
    verified: true,
    verifiedType: "blue",
    content:
      "@sophiemueller Start with a single daily review — 5 minutes each morning to write down 1–3 things you want to do. Don't optimize. Just observe what you actually finish. The data will tell you everything.",
    time: "35m",
    likes: "2.1K",
    retweets: "341",
    replies: "22",
    isAuthorReply: true,
    replyTo: "@sophiemueller",
  } as Reply,
  {
    id: "r8",
    author: "Ravi Desai",
    username: "ravidesai",
    avatar: "R",
    verified: false,
    content:
      "I've said this for years. The tool is not the system. The habit is the system. A $400 app without a habit is just an expensive guilt generator.",
    time: "28m",
    likes: "6.7K",
    retweets: "2.2K",
    replies: "198",
  },
  {
    id: "r9",
    author: "Clara Huang",
    username: "clarahuang_x",
    avatar: "C",
    verified: true,
    verifiedType: "blue",
    content:
      "Counterpoint: some people genuinely need structure that a more sophisticated tool provides. ADHD folks in particular often benefit from external scaffolding that a notebook can't offer.",
    time: "20m",
    likes: "4.3K",
    retweets: "1.4K",
    replies: "412",
    subReplies: [
      {
        id: "r9-s1",
        author: "Alex Kim",
        username: "alexkim_dev",
        avatar: "A",
        verified: false,
        content:
          "Came here to say this. 'Just use a notebook' is not one-size-fits-all advice. Brain differences are real.",
        time: "16m",
        likes: "2.1K",
        retweets: "334",
        replies: "28",
      },
      {
        id: "r9-s2",
        author: "Lena Fischer",
        username: "lenafischer",
        avatar: "L",
        verified: true,
        verifiedType: "blue",
        content:
          "Fair point — the original tweet is definitely not universal. Use whatever scaffolding actually helps your brain. The point was just: don't let tool-hunting replace doing.",
        time: "12m",
        likes: "3.8K",
        retweets: "412",
        replies: "31",
      },
    ],
  },
  {
    id: "r10",
    author: "Tom Brennan",
    username: "tombrennan",
    avatar: "T",
    verified: false,
    content:
      "My productivity system:\n1. Coffee\n2. More coffee\n3. Mild panic\n4. Work\n5. Repeat",
    time: "15m",
    likes: "21.4K",
    retweets: "3.8K",
    replies: "891",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Example replies for postsData[4] — videos carousel (racing highlights)
// ─────────────────────────────────────────────────────────────────────────────

export const repliesForVideoPost: Reply[] = [
  {
    id: "vr1",
    author: "Max Verstappen Fan",
    username: "maxvfan",
    avatar: "M",
    verified: false,
    content:
      "Run #2 is absolutely insane. That exit speed out of the carousel is unreal 🔥",
    time: "2h",
    likes: "3.4K",
    retweets: "221",
    replies: "44",
  },
  {
    id: "vr2",
    author: "Drift Studio",
    username: "driftstudio",
    avatar: "D",
    verified: false,
    content:
      "For everyone asking — all cars are running our new Stage 3 aero kit. Full breakdown in a future post.",
    time: "1h",
    likes: "1.8K",
    retweets: "88",
    replies: "31",
    isAuthorReply: true,
  },
  {
    id: "vr3",
    author: "Petrolhead Weekly",
    username: "petrolheadwk",
    avatar: "P",
    verified: true,
    verifiedType: "blue",
    content:
      "Laguna Seca's corkscrew will never not be terrifying at full speed. Incredible footage.",
    time: "1h",
    likes: "2.1K",
    retweets: "312",
    replies: "28",
  },
  {
    id: "vr4",
    author: "Luca Ferrari",
    username: "lucaferrari_",
    avatar: "L",
    verified: false,
    content:
      "The Nürburgring run gave me anxiety for 1:12 straight. Perfect 🤌",
    time: "45m",
    likes: "892",
    retweets: "41",
    replies: "7",
    subReplies: [
      {
        id: "vr4-s1",
        author: "Yuki Tanaka",
        username: "yukitanaka",
        avatar: "Y",
        verified: false,
        content:
          "The Karussell section at those speeds is genuinely insane. Respect to the drivers.",
        time: "40m",
        likes: "441",
        retweets: "12",
        replies: "3",
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Example replies for postsData[9] — poll (frontend framework)
// ─────────────────────────────────────────────────────────────────────────────

export const repliesForPollPost: Reply[] = [
  {
    id: "pr1",
    author: "Rich Harris",
    username: "rich_harris",
    avatar: "R",
    verified: true,
    verifiedType: "blue",
    content: "Svelte at 17% and growing 👀 give it another 2 years",
    time: "1h",
    likes: "8.9K",
    retweets: "1.4K",
    replies: "892",
  },
  {
    id: "pr2",
    author: "Dan Abramov",
    username: "dan_abramov",
    avatar: "D",
    verified: true,
    verifiedType: "blue",
    content:
      "React staying strong! Though the 'primary' qualifier is doing a lot of work here — curious how secondary usage breaks down.",
    time: "2h",
    likes: "12.3K",
    retweets: "2.1K",
    replies: "1.1K",
    subReplies: [
      {
        id: "pr2-s1",
        author: "Dev Weekly",
        username: "devweekly",
        avatar: "D",
        verified: true,
        verifiedType: "blue",
        content:
          "Great point — we'll run a follow-up on secondary/side-project frameworks next week!",
        time: "1h",
        likes: "1.2K",
        retweets: "88",
        replies: "12",
        isAuthorReply: true,
      },
    ],
  },
  {
    id: "pr3",
    author: "Evan You",
    username: "youyuxi",
    avatar: "E",
    verified: true,
    verifiedType: "blue",
    content:
      "Vue's market share is impressively stable for a framework maintained without a big corporate backer. Really proud of the community.",
    time: "1h",
    likes: "9.4K",
    retweets: "1.8K",
    replies: "441",
  },
  {
    id: "pr4",
    author: "Angular Team",
    username: "angular",
    avatar: "A",
    verified: true,
    verifiedType: "gold",
    content:
      "14% for Angular — signals adoption has been strong and we're just getting started 💪",
    time: "45m",
    likes: "3.2K",
    retweets: "441",
    replies: "312",
  },
  {
    id: "pr5",
    author: "Sarah Drasner",
    username: "sarah_edo",
    avatar: "S",
    verified: true,
    verifiedType: "blue",
    content:
      "Honestly surprised Angular isn't higher given enterprise adoption. Survey methodology probably skews toward indie devs and startups.",
    time: "30m",
    likes: "4.1K",
    retweets: "812",
    replies: "201",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Example replies for postsData[14] — thread (mental models)
// ─────────────────────────────────────────────────────────────────────────────

export const repliesForThreadPost: Reply[] = [
  {
    id: "tr1",
    author: "Shane Parrish",
    username: "ShaneAParrish",
    avatar: "S",
    verified: true,
    verifiedType: "blue",
    content:
      "Excellent breakdown. I'd add Occam's Razor to the list — the simplest explanation is usually correct, and most people overcomplicate things by default.",
    time: "4h",
    likes: "14.2K",
    retweets: "2.8K",
    replies: "312",
  },
  {
    id: "tr2",
    author: "Naval",
    username: "naval",
    avatar: "N",
    verified: true,
    verifiedType: "blue",
    content:
      "Second-order thinking is where most people give up. The immediate result is obvious. The downstream effects of the downstream effects of the downstream effects — that's where leverage lives.",
    time: "3h",
    likes: "28.1K",
    retweets: "7.4K",
    replies: "1.2K",
  },
  {
    id: "tr3",
    author: "Aisha Kamara",
    username: "aishakamara",
    avatar: "A",
    verified: true,
    verifiedType: "blue",
    content:
      "Genuinely didn't expect this to go viral. Thanks for all the shares. Part 2 (7 more models) drops Thursday.",
    time: "2h",
    likes: "8.4K",
    retweets: "1.1K",
    replies: "441",
    isAuthorReply: true,
  },
  {
    id: "tr4",
    author: "George Mack",
    username: "george__mack",
    avatar: "G",
    verified: true,
    verifiedType: "blue",
    content:
      "The one I'd swap in: Bayes' Theorem. Update your beliefs based on new evidence. Most people form an opinion once and defend it forever. Bayesian thinkers are constantly updating.",
    time: "2h",
    likes: "9.8K",
    retweets: "2.1K",
    replies: "341",
    subReplies: [
      {
        id: "tr4-s1",
        author: "Aisha Kamara",
        username: "aishakamara",
        avatar: "A",
        verified: true,
        verifiedType: "blue",
        content:
          "This was on my list! Ended up cutting it for length. Will definitely cover in part 2.",
        time: "1h",
        likes: "4.2K",
        retweets: "441",
        replies: "28",
        isAuthorReply: true,
      },
    ],
  },
  {
    id: "tr5",
    author: "Random Commenter",
    username: "xyzabc123__",
    avatar: "X",
    verified: false,
    content: "This is just philosophy repackaged as hustle content lol",
    time: "1h",
    likes: "412",
    retweets: "88",
    replies: "201",
    subReplies: [
      {
        id: "tr5-s1",
        author: "Aisha Kamara",
        username: "aishakamara",
        avatar: "A",
        verified: true,
        verifiedType: "blue",
        content:
          "I mean… yes? Philosophy is the original mental model toolkit. Always has been.",
        time: "50m",
        likes: "21.4K",
        retweets: "3.8K",
        replies: "491",
        isAuthorReply: true,
      },
    ],
  },
  {
    id: "tr6",
    author: "Tomas Rivera",
    username: "tomasrivera_",
    avatar: "T",
    verified: false,
    content:
      "Saving this thread. I've read books on each of these and this does a better job explaining the core idea in 2 sentences than most authors do in 300 pages.",
    time: "45m",
    likes: "6.2K",
    retweets: "1.4K",
    replies: "88",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Generic minimal replies (for any post)
// ─────────────────────────────────────────────────────────────────────────────

export const genericReplies: Reply[] = [
  {
    id: "g1",
    author: "Emma Walsh",
    username: "emmawalsh_",
    avatar: "E",
    verified: false,
    content: "This is exactly what I needed to read today. Saving this one. 🔖",
    time: "3h",
    likes: "1.2K",
    retweets: "88",
    replies: "14",
  },
  {
    id: "g2",
    author: "Carlos Mendez",
    username: "carlosmendez",
    avatar: "C",
    verified: true,
    verifiedType: "blue",
    content:
      "Been saying this for years. Glad it's finally getting traction in the mainstream conversation.",
    time: "2h",
    likes: "3.4K",
    retweets: "441",
    replies: "98",
  },
  {
    id: "g3",
    author: "Zoe Park",
    username: "zoepark__",
    avatar: "Z",
    verified: false,
    content:
      "Hard disagree. There's a lot more nuance here than this framing allows for.",
    time: "2h",
    likes: "891",
    retweets: "112",
    replies: "201",
    subReplies: [
      {
        id: "g3-s1",
        author: "Carlos Mendez",
        username: "carlosmendez",
        avatar: "C",
        verified: true,
        verifiedType: "blue",
        content: "What nuance specifically? Happy to engage.",
        time: "1h",
        likes: "441",
        retweets: "28",
        replies: "44",
      },
    ],
  },
  {
    id: "g4",
    author: "Finn O'Brien",
    username: "finnobrienx",
    avatar: "F",
    verified: false,
    content:
      "Sharing this with my whole team. This is the kind of thinking we need more of.",
    time: "1h",
    likes: "567",
    retweets: "44",
    replies: "6",
  },
  {
    id: "g5",
    author: "Layla Hussain",
    username: "laylahussain",
    avatar: "L",
    verified: true,
    verifiedType: "blue",
    content:
      "Wrote a longer piece on this exact topic last year if anyone wants more context 👇",
    time: "58m",
    likes: "2.1K",
    retweets: "312",
    replies: "78",
  },
  {
    id: "g6",
    author: "Ben Whitfield",
    username: "benwhitfield_",
    avatar: "B",
    verified: false,
    content:
      "The replies to this post are as interesting as the post itself. Good thread.",
    time: "40m",
    likes: "891",
    retweets: "88",
    replies: "14",
  },
  {
    id: "g7",
    author: "Nina Kowalski",
    username: "ninakowalski",
    avatar: "N",
    verified: false,
    content:
      "First time seeing this account. Instantly followed. More of this please.",
    time: "22m",
    likes: "441",
    retweets: "12",
    replies: "4",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Map of post index → replies (for use in a feed)
// ─────────────────────────────────────────────────────────────────────────────

export const repliesByPostIndex: Record<number, Reply[]> = {
  0: repliesForPost0,
  4: repliesForVideoPost,
  9: repliesForPollPost,
  14: repliesForThreadPost,
};

/**
 * Get replies for a given post index, falling back to generic replies.
 */
export function getRepliesForPost(index: number): Reply[] {
  return repliesByPostIndex[index] ?? genericReplies;
}
