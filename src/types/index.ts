export interface Credit {
  role: string;
  name: string;
  url?: string;
}

export interface MediaEntry {
  label: string | null;
  url: string;
}

export interface Work {
  id: string;
  title: string;
  categories: string[];
  description: string;
  coverImage: string | null;
  date: string;
  tags: string[];
  url: string | null;
  credits: Credit[];
  media: MediaEntry[];
}

export type WorkSummary = Pick<
  Work,
  "id" | "title" | "categories" | "coverImage" | "date" | "tags"
>;
