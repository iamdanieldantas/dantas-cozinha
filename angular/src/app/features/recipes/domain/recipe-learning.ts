export interface Category { id: string; label: string; subcategories: string[] }
export interface Classification { category: string; subcategory: string; lessons: string[] }
export interface StepMedia { type: 'image' | 'video'; src: string; alt: string; credit: string; rights: string; transcript?: string }
export interface StepGuide { step: number; point: string; mistake: string; correction: string; media?: StepMedia }
export interface LearningData {
  categories: Category[];
  classification: Record<string, Classification>;
  guides: Record<string, StepGuide[]>;
}

export interface StepPhoto { src:string;caption:string;kind?:'generated'|'photo';origin?:string;author?:string;license?:string;url?:string;licenseUrl?:string;width:number;height:number }
