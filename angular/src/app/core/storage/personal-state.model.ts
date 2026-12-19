export interface PersonalState {
  favorites: string[];
  notes: Record<string, string>;
  planner: Record<string, string>;
  shoppingChecked: Record<string, boolean>;
  completedLessons: string[];
}
