export const COOKIE_NAMES = {
  ACCESS_TOKEN: "access_token",
  REFRESH_TOKEN: "refresh_token",
  SESSION: "_capcons_cookie",
} as const;

export const API_ROOTS = {
  AI: "https://v2.api.capcons.ai",
} as const;

export const API_URL = `${API_ROOTS.AI}/stage`;

// export const API_URL =
//   process.env.NODE_ENV === "production"
//     ? API_ROOTS.AI
//     : `${API_ROOTS.AI}/stage`;

export const CAPCONS_CIRCLE_ID = "674e9cf6477a49f180248d72";
export const LocalStorageKey = {
  CURRENT_ACTIVE_CIRCLE: "current-active-circle",
  CURRENT_ACTIVE_CIRCLE_USERID: "current-active-circle-userid",
  CURRENT_ACTIVE_CIRCLE_USEREMAIL: "current-active-circle-useremail",
  CURRENT_ACTIVE_CIRCLE_USERUSERNAME: "current-active-circle-userusername",
  CURRENT_ACTIVE_CIRCLE_USERSLUG: "current-active-circle-userslug",
  CURRENT_ACTIVE_CIRCLE_SLUG: "current-active-circle-slug",
  CURRENT_ACTIVE_USER_WORKSPACES_INFO: "current-active-user-workspaces-info",
  CURRENT_ACTIVE_USER_IS_VERIFIED: "current-active-user-is-verified",
} as const;

export type TCircleInfoStatus = "INVALID" | "NO_DATA" | "VALID";

// API endpoint path constants — categorized by service/prefix
export const API_ENDPOINTS = {
  // CORE / DIRECT SERVICES
  auth: {
    login: "/auth/login",
    logout: "/auth/logout",
    register: "/auth/register",
    verify: "/auth/verify",
    roleList: "auth/role-list/user",
    forgetPassword: "/auth/forget-password",
    resetPassword: "/auth/reset-password",
    resendOtp: "/auth/resend-otp",
    roles: "/auth/roles",
    roleDetail: (id: string) => `/auth/roles/${id}`,
    provision: "/auth/provision-with-role",
    userDetails: "/auth/user-details",
  },
  profile: {
    self: "/users/profile/self",
    user: (userId: string) => `/users/profile/${userId}`,
    userBySlug: (slug: string) => `/users/user/${slug}`,
    update: "/users/profile",
    updatePfp: "/users/profile/pfpimg",
    interests: "/users/profile/interest",
    username: "/users/profile/onboarding-1",
    changeCoverImage: "/users/profile/coverimg",
    followers: (userId: string) => `users/${userId}/followedBy`,
    following: (userId: string) => `users/friendlist/${userId}`,
    followToggle: (userId: string, action: string) =>
      `users/follow/${userId}/toggle?action=${action}`,
  },
  circles: {
    roles: "auth/role-list/user",
    mini: (ids: string) => `circles/circlelist/mini?circles=${ids}`,
    profile: (id: string) => `circles/${id}/profilepage`,
    circleById: (id: string) => `circles/${id}`,
    profileBySlug: (slug: string) => `circles/circle/profile/${slug}`,
    section: (id: string, section: string) =>
      `circles/${id}/section/${section}`,
    create: () => "circles/circle",
    genres: () => "utils/genres",
    members: (id: string) => `circles/${id}/member-details`,
    join: (id: string) => `circles/request/join/${id}`,
    leave: (id: string) => `circles/request/leave/${id}`,
  },
  feed: {
    list: (start: number, limit: number) =>
      `/feed/feed?start=${start}&limit=${limit}`,
    circleFeed: (start: number, limit: number) =>
      `/ugc/circle/feed?start=${start}&limit=${limit}`,
    post: (id?: string) => (id ? `/ugc/post/${id}` : "/ugc/post/"),
    postByCircleId: (id: string, start: number, limit: number) =>
      `/ugc/post/circle/${id}?page=${start}&length=${limit}`,
    bookmarks: (query: { event: boolean; job: boolean; post: boolean }) =>
      `/ugc/bookmarks?query=${Object.entries(query)
        .filter(([, v]) => v)
        .map(([k]) => k)
        .join(",")}`,
    postsByAuthorId: (
      id: string,
      start: number,
      limit: number,
      self: boolean,
    ) => `/ugc/post/author/${id}?page=${start}&length=${limit}&self=${self}`,
    votePoll: "/ugc/post/poll/vote",
    explore: `feed/explore/latest`
  },
  engagement: {
    like: "/engagement/like",
    unlike: "/engagement/unlike",
    bookmark: "/users/bookmark",
    unbookmark: (id: string) => `/users/bookmark/${id}`,
    getComments: "/engagement/comment/entity",
    comment: "/engagement/comment",
    deleteComment: (id: string) => `/engagement/comment/${id}`,
  },
  blog: {
    list: (circleId: string) => `/blogs/mblog/list/${circleId}`,
    detail: (slug: string) => `/blogs/mblog/${slug}`,
    base: "/blogs/mblog",
  },
  // Prefix categorization
  ugc: {
    base: "/ugc/post/",
    hashtags: "/ugc/post/hashtags",
  },
  users: {
    taggable: "/users/taggable",
    interests: "/users/profile/interest",
    friendList: (userId: string) => `/users/friendlist/${userId}`,
  },

  // E-COMMERCE & ORDERS
  ecommerce: {
    products: (circleId: string) => `/product/products/circle/${circleId}`,
    productsStats: (circleId: string) => `product/stats/${circleId}`,
    orders: (circleId: string) => `orders/orders/${circleId}`,
    orderDetail: (orderId: string) => `orders/order/${orderId}`,
    orderStats: "orders/stats",
    orderCancellation: "orders/stats/cancellation",
    orderCoupons: "orders/stats/coupons",
    orderProducts: "orders/stats/products",
    returnReq: (circleId: string) => `orders/return-req/${circleId}`,
    refund: "orders/createRefund",
    returnConclude: "orders/returnRequest/conclude",
    shippingPush: "shipping/pushOrder",
    orderSearch: "elastic-search/orders/search",
    abandonedCarts: (circleId: string) => `orders/abandoned-carts/${circleId}`,
    abandonedUpdate: (orderId: string) => `orders/abandoned-cart/${orderId}`,
    coupons: (circleId: string) => `orders/promotions?circleId=${circleId}`,
    couponsMini: (circleId: string) =>
      `orders/promotions/mini?circleId=${circleId}`,
    generatePromo: () => "orders/promocode/generate-unique",
    customers: (circleId: string) => `customers/${circleId}`,
    customerDetail: (id: string) => `customers/customer/${id}`,
    updateProductBool: "product/products/bool",
    updateMultiVariants: "product/multivariants",
    productsExcel: "product/product/excel",
    productCategoryUpdate: (slug: string) =>
      `product/products/category/${slug}`,
  },

  // UTILS & SHARED
  utils: {
    events: "/utils/event/list",
    eventHighlight: "/utils/event/highlight",
    eventDetail: (id: string) => `/utils/event/${id}`,
    eventBase: "/utils/event",
    interests: "/utils/interests",
    promoStats: (circleId: string) => `utils/promoStats/${circleId}`,
    faqs: "/utils/faqs",
    faqCategories: "/utils/faq/categories",
    faqDetail: (id: string) => `/faq/${id}`,
    faqBase: "/faq",
    faqCategory: "/utils/faq/category",
    upload: "utils/upload/awsMulti",
    uploadMulti: "utils/upload/awsMultiPath",
    categories: (circleId: string) => `utils/categories?circle_id=${circleId}`,
    categoryDetail: (slug: string) => `utils/category/${slug}`,
    categoryBase: (id: string) => `utils/category/${id}`,
    contactUs: "/utils/contactus/list",
    jobs: (circleId: string) => `/utils/jobs?circleId=${circleId}`,
    jobBase: "/utils/job",
    jobDetail: (id: string) => `/utils/job/${id}`,
    promoExport: "/utils/promo/export",
  },

  // INTEGRATIONS & TAX & EXPORTS
  integrations: {
    enabled: (circleId: string) => `circles/${circleId}/integration-enabled`,
    data: (circleId: string) => `circles/${circleId}/integration-data/all`,
  },
  tax: {
    hsnList: (circleId: string) => `/orders/tax/hsn-list/${circleId}`,
    hsnDetail: (id: string) => `/orders/tax/hsn-list/${id}`,
    sellerConfig: (circleId: string) => `/orders/tax/seller-config/${circleId}`,
    sellerConfigDetail: (id: string) => `/orders/tax/seller-config/${id}`,
  },
  exports: {
    orders: "orders/excelexport",
    products: (circleId: string) => `product/product/excel/${circleId}`,
  },
  chats: {
    chatList: (tab: "room" | "dm") => `/ws/chats/chat-list?tab=${tab}`,
    chatHistory: (
      roomId: string,
      userId: string,
      skip: number,
      limit: number,
    ) =>
      `/ws/chats/history?room_id=${roomId}&user_id=${userId}&skip=${skip}&limit=${limit}`,
  },

  // Websocket
  ws: {
    connect: (nonce: string) => `/ws/ws?nonce=${nonce}`,
    nonce: "/ws/nonce",
    createDM: "/ws/chats/room/dm",
  },
} as const;

export const DOMAIN_CONFIG = {
  PROD: ".capcons.com",
} as const;

export const AUTH_MESSAGES = {
  NO_REFRESH_TOKEN: "no_refresh_token",
  REFRESH_EXPIRED: "refresh_expired",
  REFRESH_FAILED: "refresh_failed",
  INTERNAL_ERROR: "Internal Server Error",
  LOGIN_ERROR: "Login Route Error",
  SILENT_REFRESH_FAILED: "[Proxy] Silent refresh failed:",
} as const;

export const APP_ROUTES = {
  LOGIN: "/login",
  Start: "/start",
  SIGNUP: "/register",
  MARKETING: "/",
  HOME: "/social",
  USERNAME: "/register/username",
  GENDER: "/register/gender",
  VERIFY: "/verify",
  FORGET_PASSWORD: "/forgot-password",
  RESET_PASSWORD: "/reset-password",
} as const;

export const PROTECTED_ROUTES = [APP_ROUTES.HOME] as const;

export const PUBLIC_ROUTES = [
  APP_ROUTES.MARKETING,
  APP_ROUTES.LOGIN,
  APP_ROUTES.SIGNUP,
  APP_ROUTES.VERIFY,
  APP_ROUTES.FORGET_PASSWORD,
  APP_ROUTES.RESET_PASSWORD,
  APP_ROUTES.USERNAME,
  APP_ROUTES.GENDER,
] as const;

export const AUTH_ROUTES = [
  APP_ROUTES.LOGIN,
  APP_ROUTES.SIGNUP,
  APP_ROUTES.Start,
  APP_ROUTES.VERIFY,
  APP_ROUTES.FORGET_PASSWORD,
  APP_ROUTES.RESET_PASSWORD,
  APP_ROUTES.USERNAME,
  APP_ROUTES.GENDER,
] as const;
