import { Component, input } from '@angular/core';
import { MediaViewer } from '@shared/ui/media-viewer/media-viewer.component';
import type { StepGuide } from '../../domain/recipe-learning';
@Component({selector:'li[dantasRecipeStep]',imports:[MediaViewer],templateUrl:'./recipe-step.component.html'})
export class RecipeStep {
  readonly instruction=input.required<string>();
  readonly guide=input<StepGuide>();
}
