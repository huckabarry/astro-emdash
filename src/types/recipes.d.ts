import type { ContentBylineCredit, PortableTextBlock } from "emdash";
interface Recipe {
  id: string;
  slug: string | null;
  status: string;
  title: string;
  featured_image?: { id: string; src?: string; alt?: string; width?: number; height?: number };
  content?: PortableTextBlock[];
  createdAt: Date;
  updatedAt: Date;
  publishedAt: Date | null;
  bylines?: ContentBylineCredit[];
}
declare module "emdash" {
  interface EmDashCollections {
    recipes: Recipe;
  }
}
