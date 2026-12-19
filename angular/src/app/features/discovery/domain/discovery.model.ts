export interface Workshop {
  id: string;
  name: string;
  neighborhood: string;
  address: string;
  description: string;
  tag: string;
  url: string;
  instagram?: string;
  eventDate?: string | null;
  verifiedAt: string;
}
export interface Video {
  id: string;
  title: string;
  topic: string;
  description: string;
  url: string;
  platform: string;
  verifiedAt: string;
}
export interface Discovery {
  id: string;
  title: string;
  category: string;
  description: string;
  mainIngredients: string[];
  author: string;
  sourceName: string;
  sourceUrl: string;
  verifiedAt: string;
  createdAt: string;
}
