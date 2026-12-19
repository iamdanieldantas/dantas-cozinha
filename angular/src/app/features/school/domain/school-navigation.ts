import { slug } from '@shared/utils/text';
export function schoolRoute(category: string) {
  return category === 'modulos'
    ? '/tecnicas'
    : category === 'todas'
      ? '/tecnicas/todas'
      : '/tecnicas/modulo/' + slug(category);
}
