import { Component, input, output } from '@angular/core';
import { Block, Family } from '@features/school/domain/lesson.model';
import { external } from '@shared/utils/links';
@Component({
  selector: 'dantas-school-block',
  templateUrl: './school-block.component.html',
})
export class SchoolBlock {
  readonly block = input.required<Block>();
  readonly key = input.required<string>();
  readonly expanded = input('');
  readonly toggle = output<string>();
  list(b: Block) {
    return (b.items || []).filter((i): i is string => typeof i === 'string');
  }
  families(b: Block) {
    return (b.items || []).filter((i): i is Family => typeof i === 'object');
  }
  image(src?: string) {
    if (!src) return '';
    return /^(?:assets\/school-[a-z-]+\.svg|assets\/recipe-photos\/[a-z0-9]+\.webp)$/.test(src)
      ? src
      : external(src) === '#'
        ? ''
        : external(src);
  }
}
