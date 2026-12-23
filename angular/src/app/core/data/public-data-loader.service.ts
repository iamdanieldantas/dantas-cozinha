import { Injectable } from '@angular/core';

export type PublicDomain =
  'recipes' | 'school' | 'discovery' | 'site' | 'curation' | 'recipe-learning' | `recipe-photos/${string}`;

/** One cached request per generated public document; failed requests can retry. */
@Injectable({ providedIn: 'root' })
export class PublicDataLoader {
  private readonly requests = new Map<PublicDomain, Promise<unknown>>();

  load<T>(domain: PublicDomain): Promise<T> {
    const cached = this.requests.get(domain);
    if (cached) return cached as Promise<T>;
    const request = fetch(new URL('data/' + domain + '.json', document.baseURI))
      .then((response) => {
        if (!response.ok)
          throw new Error('Não foi possível carregar ' + domain);
        return response.json();
      })
      .catch((error) => {
        this.requests.delete(domain);
        throw error;
      });
    this.requests.set(domain, request);
    return request as Promise<T>;
  }
}
