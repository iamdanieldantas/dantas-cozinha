export interface Family {
  term: string;
  definition: string;
  children?: { name: string; detail: string }[];
}
export interface Block {
  type: string;
  title?: string;
  text?: string;
  src?: string;
  alt?: string;
  caption?: string;
  credit?: string;
  kind?: 'generated';
  items?: (string | Family)[];
}
export interface Lesson {
  id: string;
  title: string;
  category: string;
  summary: string;
  why: string;
  practice: string;
  lesson: { heading: string; body: string; blocks?: Block[] }[];
  contentBlocks?: Block[];
  mistakes?: string[];
  deepDive?: string;
  sourceUrl?: string;
  sourceName?: string;
}
