export function fallbackRecipeImage(event: Event): void {
  const img = event.target as HTMLImageElement;
  if (!img.src.endsWith('recipe-placeholder.svg'))
    img.src = 'assets/recipe-placeholder.svg';
}
