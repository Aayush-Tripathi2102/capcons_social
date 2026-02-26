import { XPostProps } from "@/components/posts/_components/type";

export const demoXPost = {
  author: 'Manifest',
  username: 'manifest_ui',
  avatar: 'M',
  verified: true,
  content: 'Just shipped a new batch of agentic UI components. Build conversational interfaces faster than ever.',
  time: '2h',
  likes: '1.2K',
  retweets: '234',
  replies: '56',
  views: '45.2K',
}


export const postsData: XPostProps["data"][] = [
  // ─── 1. Plain text post ───────────────────────────────────────────────────
  {
    author: "Lena Fischer",
    username: "lenafischer",
    avatar: "L",
    verified: true,
    verifiedType: "blue",
    content:
      "Hot take: the best productivity system is the one you actually use. Doesn't matter if it's a $200 app or a folded piece of paper in your pocket.",
    time: "2h",
    likes: "4.1K",
    retweets: "812",
    replies: "203",
    views: "91.3K",
  },

  // ─── 2. Single image ──────────────────────────────────────────────────────
  {
    author: "Marco Bellini",
    username: "marcobellini",
    avatar: "M",
    verified: false,
    content: "Woke up at 5am to catch this. Worth every second. 🌅",
    time: "4h",
    likes: "12.7K",
    retweets: "2.1K",
    replies: "344",
    views: "218K",
    mediaType: "image",
    media: {
      images: [
        {
          url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
          alt: "Mountain sunrise",
        },
      ],
    },
  },

  // ─── 3. Gallery (4 images) ────────────────────────────────────────────────
  {
    author: "Priya Nair",
    username: "priyanair",
    avatar: "P",
    verified: true,
    verifiedType: "blue",
    content: "Tokyo day 3 dump 🇯🇵 this city never gets old",
    time: "6h",
    likes: "8.9K",
    retweets: "1.4K",
    replies: "512",
    views: "143K",
    mediaType: "gallery",
    media: {
      images: [
        {
          url: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=600",
          alt: "Tokyo street at night",
        },
        {
          url: "https://images.unsplash.com/photo-1536098561742-ca998e48cbcc?w=600",
          alt: "Ramen bowl",
        },
        {
          url: "https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=600",
          alt: "Shibuya crossing",
        },
        {
          url: "https://images.unsplash.com/photo-1549693578-d683be217e58?w=600",
          alt: "Senso-ji temple",
        },
      ],
    },
  },

  // ─── 4. Video post ────────────────────────────────────────────────────────
  {
    author: "TechPulse",
    username: "techpulse",
    avatar: "T",
    verified: true,
    verifiedType: "gold",
    content: "We just launched our new AI code editor. Here's a 60-second demo 👇",
    time: "1h",
    likes: "6.3K",
    retweets: "3.2K",
    replies: "891",
    views: "482K",
    mediaType: "video",
    media: {
      videos: [
        {
          url: "",
          thumbnail:
            "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800",
          duration: "1:02",
          title: "AI Code Editor Demo",
        },
      ],
    },
  },

  // ─── 5. Video carousel (multiple videos) ─────────────────────────────────
  {
    author: "Drift Studio",
    username: "driftstudio",
    avatar: "D",
    verified: false,
    content: "Season 4 highlights reel — pick your favourite run 🔥",
    time: "3h",
    likes: "22.1K",
    retweets: "5.8K",
    replies: "1.2K",
    views: "1.1M",
    mediaType: "videos",
    media: {
      videos: [
        {
          url: "",
          thumbnail:
            "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=400",
          duration: "0:47",
          title: "Run #1 – Laguna Seca",
        },
        {
          url: "",
          thumbnail:
            "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400",
          duration: "1:12",
          title: "Run #2 – Nürburgring",
        },
        {
          url: "",
          thumbnail:
            "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=400",
          duration: "0:58",
          title: "Run #3 – Suzuka",
        },
      ],
    },
  },

  // ─── 6. Audio post ────────────────────────────────────────────────────────
  {
    author: "Nour Khalil",
    username: "nourkhalil",
    avatar: "N",
    verified: true,
    verifiedType: "blue",
    content:
      "New single out now. Lo-fi, late nights, and a little bit of longing. Hope it finds you at the right moment 🎧",
    time: "30m",
    likes: "3.4K",
    retweets: "901",
    replies: "276",
    views: "47.8K",
    bookmarks: "1.2K",
    mediaType: "audio",
    media: {
      audio: {
        url: "",
        title: "Late Nights in November",
        artist: "Nour Khalil",
        duration: "3:24",
        cover:
          "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200",
        waveform: [
          0.2, 0.5, 0.4, 0.8, 0.6, 0.3, 0.9, 0.7, 0.4, 0.5, 0.6, 0.8, 0.3,
          0.7, 0.5, 0.4, 0.9, 0.6, 0.3, 0.8, 0.5, 0.4, 0.7, 0.6, 0.3, 0.9,
          0.5, 0.4, 0.8, 0.6, 0.3, 0.7, 0.5, 0.4, 0.6, 0.8, 0.3, 0.9, 0.5, 0.4,
        ],
      },
    },
  },

  // ─── 7. Document (PDF) ────────────────────────────────────────────────────
  {
    author: "OpenResearch",
    username: "openresearch",
    avatar: "O",
    verified: true,
    verifiedType: "gray",
    content:
      "Our latest paper on sparse attention mechanisms in large language models is now publicly available. 62 pages, fully open access.",
    time: "5h",
    likes: "9.2K",
    retweets: "4.1K",
    replies: "634",
    views: "214K",
    labels: ["Research", "AI"],
    mediaType: "doc",
    media: {
      doc: {
        url: "#",
        name: "Sparse Attention in LLMs — OpenResearch 2025.pdf",
        type: "PDF",
        size: "4.7 MB",
        pages: 62,
        preview:
          "https://images.unsplash.com/photo-1456406644174-8ddd4cd52a06?w=200",
      },
    },
  },

  // ─── 8. DOCX document ────────────────────────────────────────────────────
  {
    author: "Startup Templates",
    username: "startuptemplates",
    avatar: "S",
    verified: false,
    content:
      "Free investor pitch deck template — fully editable, 18 slides, used by 3,000+ founders. Download below 👇",
    time: "12h",
    likes: "18.4K",
    retweets: "7.9K",
    replies: "1.1K",
    views: "390K",
    mediaType: "doc",
    media: {
      doc: {
        url: "#",
        name: "Investor Pitch Deck Template 2025.pptx",
        type: "PPTX",
        size: "8.2 MB",
        pages: 18,
      },
    },
  },

  // ─── 9. Link preview ─────────────────────────────────────────────────────
  {
    author: "Hana Yoshida",
    username: "hanayoshida",
    avatar: "H",
    verified: false,
    content: "This piece changed how I think about focus and creative work.",
    time: "9h",
    likes: "5.7K",
    retweets: "2.3K",
    replies: "198",
    views: "88.2K",
    mediaType: "link",
    media: {
      link: {
        url: "https://example.com/deep-work",
        title: "Why Deep Work Is Becoming Rare — And More Valuable",
        description:
          "In an age of constant distraction, the ability to focus without interruption has become one of the most valuable skills you can cultivate.",
        thumbnail:
          "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=600",
        domain: "theidealwork.com",
      },
    },
  },

  // ─── 10. Poll ─────────────────────────────────────────────────────────────
  {
    author: "Dev Weekly",
    username: "devweekly",
    avatar: "D",
    verified: true,
    verifiedType: "blue",
    content: "What's your primary frontend framework in 2025?",
    time: "2h",
    likes: "1.1K",
    retweets: "412",
    replies: "634",
    views: "72.1K",
    mediaType: "poll",
    media: {
      poll: {
          options: [
              { id: "1", name: "React", votes: 5821 },
              { id: "2", name: "Vue", votes: 2104 },
              { id: "3", name: "Svelte", votes: 1893 },
              { id: "4", name: "Angular", votes: 1572 },
          ],
          endsIn: "18h left",
          isVoted: false,
      },
    },
  },

  // ─── 11. Poll (already voted) ─────────────────────────────────────────────
  {
    author: "UX Insights",
    username: "uxinsights",
    avatar: "U",
    verified: false,
    content: "Do you use dark mode by default?",
    time: "1d",
    likes: "7.3K",
    retweets: "1.8K",
    replies: "2.1K",
    views: "201K",
    mediaType: "poll",
    media: {
      poll: {
        options: [
          {name: "Always 🌙", votes: 14200,id:"1" },
          {name: "Never ☀️", votes: 2100,id:"2"},
          {name: "Depends on context", votes: 3300,id:"3"  },
        ],
         endsIn:"17h left",
        isVoted:true,
        votedOptionId:"1"
      },
    },
  },

  // ─── 12. Location ─────────────────────────────────────────────────────────
  {
    author: "Wanderlust HQ",
    username: "wanderlusthq",
    avatar: "W",
    verified: false,
    content:
      "Finally made it here. If you haven't visited Santorini at sunset, add it to the list immediately. 🌊",
    time: "7h",
    likes: "14.2K",
    retweets: "3.4K",
    replies: "891",
    views: "310K",
    mediaType: "location",
    media: {
      location: {
        name: "Oia, Santorini",
        address: "Oia 847 02, Greece",
        mapImageUrl:
          "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=600",
        lat: 36.461,
        lng: 25.376,
      },
    },
  },

  // ─── 13. Event ────────────────────────────────────────────────────────────
  {
    author: "BuildSpace",
    username: "buildspace",
    avatar: "B",
    verified: true,
    verifiedType: "blue",
    content:
      "We're hosting a 48-hour in-person hackathon in San Francisco next month. Spots are limited — register now.",
    time: "3h",
    likes: "6.8K",
    retweets: "4.2K",
    replies: "1.4K",
    views: "192K",
    labels: ["Event", "Hackathon"],
    mediaType: "event",
    media: {
      event: {
        title: "Build48 — The AI Hackathon",
        date: "March 14–16, 2026",
        time: "9:00 AM PDT",
        location: "Pier 48, San Francisco, CA",
        cover:
          "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800",
        going: 412,
        interested: 1893,
      },
    },
  },

  // ─── 14. Blog / Article ───────────────────────────────────────────────────
  {
    author: "Sarah Chen",
    username: "sarahchen_writes",
    avatar: "S",
    verified: true,
    verifiedType: "blue",
    content: "I wrote about why I deleted all social apps from my phone for 30 days — and what happened next.",
    time: "8h",
    likes: "21.4K",
    retweets: "6.7K",
    replies: "2.8K",
    views: "530K",
    bookmarks: "8.9K",
    mediaType: "blog",
    media: {
      blog: {
        title: "30 Days Without Social Media: An Honest Account",
        subtitle: "Spoiler: it was harder and easier than I expected.",
        cover:
          "https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=800",
        readTime: "6 min",
        tags: ["Productivity", "Mental Health", "Tech"],
        excerpt:
          "On day one, I reached for my phone seventeen times before noon. I counted. By day fifteen, that number had dropped to four — but the urge never fully disappeared. What follows is a month-long experiment in attention, boredom, and rediscovery.",
        publishedAt: "Feb 12, 2026",
        url: "#",
      },
    },
  },

  // ─── 15. Thread ───────────────────────────────────────────────────────────
  {
    author: "Aisha Kamara",
    username: "aishakamara",
    avatar: "A",
    verified: true,
    verifiedType: "blue",
    content: "A thread on the 7 mental models I use every single day 🧵👇",
    time: "5h",
    likes: "33.1K",
    retweets: "11.4K",
    replies: "2.1K",
    views: "1.4M",
    mediaType: "thread",
    media: {
      thread: [
        {
          content:
            "1/ First Principles Thinking\n\nDon't reason by analogy — strip a problem to its fundamental truths, then reason up from there. Elon used this to figure out rocket costs weren't fixed. They were just assumed to be.",
          likes: "14.2K",
          retweets: "5.1K",
          replies: "312",
        },
        {
          content:
            "2/ Inversion\n\nInstead of asking 'how do I succeed?' ask 'what would guarantee failure, and how do I avoid it?'. Charlie Munger swore by this. It surfaces blind spots faster than any positive planning process.",
          likes: "11.8K",
          retweets: "4.3K",
          replies: "201",
        },
        {
          content:
            "3/ Second-Order Thinking\n\nMost people stop at the immediate consequence. The second-order thinker asks: 'and then what?' Example: raising minimum wage (1st order: workers earn more) → (2nd order: some employers automate or reduce hours).",
          likes: "9.6K",
          retweets: "3.8K",
          replies: "178",
        },
        {
          content:
            "4/ The Map Is Not the Territory\n\nYour mental model of reality is just a model. Always question your assumptions. The map is useful — but it will never be the territory. Stay curious about where your map is wrong.",
          likes: "7.4K",
          retweets: "2.9K",
          replies: "134",
        },
        {
          content:
            "5/ Hanlon's Razor\n\nNever attribute to malice what can be adequately explained by stupidity (or incompetence, or busyness). Most people aren't out to get you — they're just distracted.",
          likes: "6.1K",
          retweets: "2.4K",
          replies: "289",
        },
      ],
    },
  },

  // ─── 16. Repost ───────────────────────────────────────────────────────────
  {
    author: "James Okafor",
    username: "jamesokafor",
    avatar: "J",
    verified: false,
    content: "",
    time: "1h",
    likes: "2.1K",
    retweets: "812",
    replies: "91",
    views: "34.2K",
    mediaType: "repost",
    media: {
      originalPost: {
        author: "Maya Lin",
        username: "mayalin_dev",
        avatar: "M",
        verified: true,
        verifiedType: "blue",
        time: "3h",
        content:
          "Just shipped a feature that replaced 400 lines of imperative code with 12 lines of declarative logic. The diff was beautiful. Sometimes engineering really does feel like art.",
        likes: "19.4K",
        retweets: "4.8K",
        replies: "1.1K",
      },
    },
  },

  // ─── 17. Quote post ───────────────────────────────────────────────────────
  {
    author: "Dev Rants",
    username: "devrants",
    avatar: "D",
    verified: false,
    content:
      "This. A thousand times this. Every time someone proposes rewriting in microservices I send them this post first.",
    time: "4h",
    likes: "7.8K",
    retweets: "3.2K",
    replies: "642",
    views: "128K",
    mediaType: "quote",
    media: {
      originalPost: {
        author: "Kelsey Hightower",
        username: "kelseyhightower",
        avatar: "K",
        verified: true,
        verifiedType: "blue",
        time: "2d",
        content:
          "Before you split your monolith into microservices, make sure it's a well-functioning monolith first. Most microservices problems are really just distributed monolith problems with extra latency.",
      },
    },
  },

  // ─── 18. Sensitive content (image behind warning) ────────────────────────
  {
    author: "WarDocumentary",
    username: "wardocumentary",
    avatar: "W",
    verified: true,
    verifiedType: "gray",
    content: "On the ground report — conditions as of this morning. Content warning: distressing imagery.",
    time: "2h",
    likes: "3.4K",
    retweets: "1.9K",
    replies: "412",
    views: "91.2K",
    sensitive: true,
    mediaType: "image",
    media: {
      images: [
        {
          url: "https://images.unsplash.com/photo-1580820267682-426da823b514?w=800",
          alt: "Documentary photograph",
        },
      ],
    },
  },

  // ─── 19. Pinned post ──────────────────────────────────────────────────────
  {
    author: "Ali Hassan",
    username: "alihassan",
    avatar: "A",
    verified: true,
    verifiedType: "blue",
    pinned: true,
    content:
      "My free newsletter: every Sunday I break down one business, one idea, and one mental model. 50,000+ readers. Link in bio.",
    time: "Mar 2025",
    likes: "41.2K",
    retweets: "9.1K",
    replies: "3.4K",
    views: "2.1M",
    bookmarks: "28.4K",
    labels: ["Newsletter", "Free"],
  },

  // ─── 20. Promoted post ────────────────────────────────────────────────────
  {
    author: "Linear",
    username: "linear",
    avatar: "L",
    verified: true,
    verifiedType: "blue",
    promoted: true,
    content:
      "The project management tool built for modern engineering teams. Blazing fast, keyboard-first, and actually enjoyable to use.",
    time: "Sponsored",
    likes: "1.2K",
    retweets: "334",
    replies: "89",
    views: "210K",
    mediaType: "link",
    media: {
      link: {
        url: "https://linear.app",
        title: "Linear — The new standard for modern software development",
        description:
          "Linear helps streamline software projects, sprints, tasks, and bug tracking. It's built for high-performance teams.",
        thumbnail:
          "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600",
        domain: "linear.app",
      },
    },
  },

  // ─── 21. Reply-to post ────────────────────────────────────────────────────
  {
    author: "Chloe Martin",
    username: "chloemartin",
    avatar: "C",
    verified: false,
    replyTo: "@sarahchen_writes",
    content:
      "I did this exact experiment two years ago and it genuinely changed my relationship with my phone. The first week is brutal but it gets easier. Highly recommend.",
    time: "7h",
    likes: "892",
    retweets: "112",
    replies: "47",
    views: "12.4K",
  },

  // ─── 22. Article with long read ───────────────────────────────────────────
  {
    author: "The Generalist",
    username: "thegeneralist",
    avatar: "T",
    verified: true,
    verifiedType: "blue",
    content: "Our deep-dive on Anthropic is out. One of the most interesting companies in the world right now.",
    time: "10h",
    likes: "15.2K",
    retweets: "5.8K",
    replies: "1.4K",
    views: "402K",
    bookmarks: "11.3K",
    mediaType: "article",
    media: {
      blog: {
        title: "Anthropic: The Safety-First Bet on AGI",
        subtitle: "Inside the $7.3B company trying to build AI that won't kill us",
        cover:
          "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=800",
        readTime: "18 min",
        tags: ["AI", "Startups", "Deep Dive"],
        excerpt:
          "When Dario Amodei left OpenAI in 2021 to start Anthropic, few predicted the company would become one of the most formidable AI labs in the world. Three years later, with Claude consistently ranked among the best frontier models, Anthropic is making its case that safety and capability aren't in opposition — they're the same thing.",
        publishedAt: "Feb 17, 2026",
        url: "#",
      },
    },
  },

  // ─── 23. Gold verified + image ────────────────────────────────────────────
  {
    author: "NASA",
    username: "nasa",
    avatar: "N",
    verified: true,
    verifiedType: "gold",
    content:
      "🚀 Artemis IV crew has been selected. Meet the four astronauts who will return humans to the lunar surface in 2027.",
    time: "45m",
    likes: "98.4K",
    retweets: "34.2K",
    replies: "8.1K",
    views: "4.2M",
    bookmarks: "22.1K",
    mediaType: "image",
    media: {
      images: [
        {
          url: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=800",
          alt: "Moon surface",
        },
      ],
    },
  },

  // ─── 24. Multi-image (2 images) ───────────────────────────────────────────
  {
    author: "Frank Liu",
    username: "frankliu_photo",
    avatar: "F",
    verified: false,
    content: "Before and after — 6 months of shooting film only. The patience it forced on me changed everything.",
    time: "14h",
    likes: "6.2K",
    retweets: "1.1K",
    replies: "203",
    views: "78.4K",
    mediaType: "gallery",
    media: {
      images: [
        {
          url: "https://images.unsplash.com/photo-1520390138845-fd2d229dd553?w=600",
          alt: "Before - digital photo",
        },
        {
          url: "https://images.unsplash.com/photo-1531259683007-016a7b628fc3?w=600",
          alt: "After - film photo",
        },
      ],
    },
  },

  // ─── 25. 3-image gallery ──────────────────────────────────────────────────
  {
    author: "Studio Volta",
    username: "studiovolta",
    avatar: "S",
    verified: false,
    content: "First look at the new collection — drops Friday at midnight 🔥",
    time: "2h",
    likes: "11.3K",
    retweets: "2.9K",
    replies: "741",
    views: "231K",
    mediaType: "gallery",
    media: {
      images: [
        {
          url: "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=600",
          alt: "Collection piece 1",
        },
        {
          url: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600",
          alt: "Collection piece 2",
        },
        {
          url: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600",
          alt: "Collection piece 3",
        },
      ],
    },
  },

  // ─── 26. Quote repost with image ──────────────────────────────────────────
  {
    author: "TechCrunch",
    username: "techcrunch",
    avatar: "T",
    verified: true,
    verifiedType: "blue",
    content: "Developing story — we've confirmed this with three independent sources.",
    time: "20m",
    likes: "4.3K",
    retweets: "2.8K",
    replies: "1.1K",
    views: "312K",
    mediaType: "quote",
    media: {
      originalPost: {
        author: "Reuters Tech",
        username: "reuterstech",
        avatar: "R",
        verified: true,
        verifiedType: "blue",
        time: "1h",
        content:
          "BREAKING: OpenAI in advanced talks to acquire AI chip startup Etched for ~$3B, sources tell Reuters. Deal would give OpenAI proprietary transformer-specific silicon.",
      },
    },
  },

  // ─── 27. Repost with video ────────────────────────────────────────────────
  {
    author: "Yuki Tanaka",
    username: "yukitanaka",
    avatar: "Y",
    verified: false,
    content: "",
    time: "3h",
    likes: "1.2K",
    retweets: "409",
    replies: "38",
    views: "19.2K",
    mediaType: "repost",
    media: {
      originalPost: {
        author: "Ocean Archive",
        username: "oceanarchive",
        avatar: "O",
        verified: false,
        time: "8h",
        content: "A whale shark feeding at the surface. 20+ years of filming the ocean and this still takes my breath away.",
        mediaType: "video",
        media: {
          videos: [
            {
              url: "",
              thumbnail:
                "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800",
              duration: "0:32",
            },
          ],
        },
      },
    },
  },

  // ─── 28. Labels + link ────────────────────────────────────────────────────
  {
    author: "Policy Watch",
    username: "policywatch",
    avatar: "P",
    verified: true,
    verifiedType: "gray",
    content:
      "The EU AI Act enforcement starts in six months. Here's what every company with AI products in Europe needs to know.",
    time: "6h",
    likes: "8.1K",
    retweets: "4.6K",
    replies: "892",
    views: "187K",
    labels: ["EU AI Act", "Regulation", "Compliance"],
    mediaType: "link",
    media: {
      link: {
        url: "#",
        title: "EU AI Act: The Complete Compliance Guide for 2026",
        description:
          "Everything from risk classification to conformity assessment, explained in plain English for product and legal teams.",
        thumbnail:
          "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600",
        domain: "euaiwatch.eu",
      },
    },
  },

  // ─── 29. Plain text with bookmarks count ─────────────────────────────────
  {
    author: "Patrick Collison",
    username: "patrickc",
    avatar: "P",
    verified: true,
    verifiedType: "blue",
    content:
      "One underrated quality: being genuinely interested in things. Not performing interest. Not networking. Just actually being curious. It compounds.",
    time: "11h",
    likes: "62.1K",
    retweets: "14.3K",
    replies: "2.4K",
    views: "3.8M",
    bookmarks: "44.2K",
  },

  // ─── 30. Event with no cover image ───────────────────────────────────────
  {
    author: "Figma",
    username: "figma",
    avatar: "F",
    verified: true,
    verifiedType: "blue",
    content: "Config 2026 is happening. Our biggest design conference yet — join us in person or online.",
    time: "1d",
    likes: "12.4K",
    retweets: "5.1K",
    replies: "1.8K",
    views: "502K",
    labels: ["Design", "Conference"],
    mediaType: "event",
    media: {
      event: {
        title: "Config 2026 — The Design Conference",
        date: "April 22–24, 2026",
        time: "All day",
        location: "Moscone Center, San Francisco + Virtual",
        going: 8200,
        interested: 41000,
      },
    },
  },
];