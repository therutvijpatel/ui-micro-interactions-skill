import { emit } from '../utils.js';

/**
 * 05 · Skeleton Handoff
 * <article class="mi-handoff" aria-busy="true">
 *   <div data-skel="circle"><img ...></div>
 *   <h3 data-skel="text">Placeholder title</h3>
 * </article>
 * Mark each piece that needs a placeholder with data-skel="text|circle|block".
 * (Put data-skel on a wrapper for <img>: replaced elements cannot draw ::after.)
 * `ready(fill?)` — `fill(el)` runs first so real content sits under the skeleton,
 * then the reveal plays. `loading()` returns to placeholders.
 */
export function skeletonHandoff(el) {
  const prepare = () => {
    el.querySelectorAll('[data-skel]').forEach((host, i) => {
      host.style.setProperty('--i', i);
      let wrap = host.querySelector(':scope > .mi-skel__c');
      if (!wrap) {
        wrap = document.createElement('span');
        wrap.className = 'mi-skel__c';
        wrap.append(...host.childNodes);
        host.append(wrap);
      }
    });
  };
  prepare();
  if (!el.hasAttribute('aria-busy')) el.setAttribute('aria-busy', 'true');

  const loading = () => el.setAttribute('aria-busy', 'true');

  /** Write into a piece of content without breaking the wrapper. */
  const set = (selector, html) => {
    const host = el.querySelector(selector);
    const target = host?.querySelector(':scope > .mi-skel__c') ?? host;
    if (target) target.innerHTML = html;
  };

  const ready = (fill) => {
    fill?.({ el, set });
    prepare();
    void el.offsetWidth; // commit the loading styles before switching
    el.setAttribute('aria-busy', 'false');
    emit(el, 'mi:ready');
  };

  return { ready, loading, set };
}
