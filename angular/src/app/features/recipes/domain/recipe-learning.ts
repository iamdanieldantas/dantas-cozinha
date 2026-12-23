export interface Category { id: string; label: string; subcategories: string[] }
export interface Classification { category: string; subcategory: string; additionalSubcategories?: string[]; lessons: string[] }
export const subcategoriesOf = (classification?: Classification): string[] =>
  classification ? [classification.subcategory, ...(classification.additionalSubcategories ?? [])] : [];

export interface StepMedia { type: 'image' | 'video'; src: string; alt: string; credit: string; rights: string; transcript?: string }
export interface StepGuide { step: number; point: string; mistake: string; correction: string; media?: StepMedia }
export interface LearningData {
  categories: Category[];
  classification: Record<string, Classification>;
  guides: Record<string, StepGuide[]>;
}

export interface StepPhoto { src:string;caption:string;kind?:'generated'|'photo';width:number;height:number }
