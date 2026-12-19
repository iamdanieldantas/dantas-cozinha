import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'dantas-lesson-nav',
  imports: [RouterLink],
  templateUrl: './lesson-nav.component.html',
})
export class LessonNav {
  readonly parent = input.required<string>();
  readonly position = input.required<string>();
  readonly prev = input<string>();
  readonly next = input<string>();
}
