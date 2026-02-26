// hooks/api/blog/types.ts
import type { TApiBaseResponse } from "@/hooks/api/shared/types";

export interface TBlog {
  _id?: string;
  slug: string;
  title: string;
  circle_id: string;
  content: string;
  author_id: string;
  author_name: string;
  likes: number;
  shares: number;
  views: number;
  comments_enabled: boolean;
  publication_date: string;
  last_modified_date: string;
  banner_image: string;
  blog_status: number;
  is_featured: boolean;
  is_top_blog: boolean;
  created_date: string;
  categories: string[];
  author_desc: string;
  thumbnail_image: string;
  summary: string;
  seo: {
    title: string;
    description: string;
    keywords: string[];
    imageURL: string;
  };
}

export interface TBlogFilters {
  page?: number;
  length?: number;
  startDate?: string;
  search?: string;
  status?: string;
  category?: string;
  tags?: string[];
}

export interface TBlogListResponse extends TApiBaseResponse {
  data: TBlog[];
  count: number;
}

export interface TBlogBySlugResponse extends TApiBaseResponse {
  data: TBlog;
}

export interface TBlogResponse extends TApiBaseResponse {
  data: TBlog[];
}
