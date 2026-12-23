import { Component, input } from '@angular/core';
import type { StepGuide, StepPhoto } from '../../domain/recipe-learning';
@Component({selector:'li[dantasRecipeStep]',templateUrl:'./recipe-step.component.html'})
export class RecipeStep {
  readonly instruction=input.required<string>();
  readonly guide=input<StepGuide>();
  readonly photos=input<StepPhoto[]>([]);
}
