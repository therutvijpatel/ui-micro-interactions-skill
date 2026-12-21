// Barrel export + declarative auto-init.
//   <button class="mi-toggle" data-mi="toggle-squash"></button>
//   import { autoInit } from './components/index.js'; autoInit();
export { toggleSquash } from './toggle-squash/toggle-squash.js';
export { holdToConfirm } from './hold-to-confirm/hold-to-confirm.js';
export { magneticButton } from './magnetic-button/magnetic-button.js';
export { tabPillGlide } from './tab-pill-glide/tab-pill-glide.js';
export { skeletonHandoff } from './skeleton-handoff/skeleton-handoff.js';
export { buttonToProgress } from './button-to-progress/button-to-progress.js';
export { originAwareMenu } from './origin-aware-menu/origin-aware-menu.js';
export { searchExpand } from './search-expand/search-expand.js';
export { velocityTilt } from './velocity-tilt/velocity-tilt.js';
export { liquidHeart } from './liquid-heart/liquid-heart.js';

import { toggleSquash } from './toggle-squash/toggle-squash.js';
import { holdToConfirm } from './hold-to-confirm/hold-to-confirm.js';
import { magneticButton } from './magnetic-button/magnetic-button.js';
import { tabPillGlide } from './tab-pill-glide/tab-pill-glide.js';
import { skeletonHandoff } from './skeleton-handoff/skeleton-handoff.js';
import { buttonToProgress } from './button-to-progress/button-to-progress.js';
import { originAwareMenu } from './origin-aware-menu/origin-aware-menu.js';
import { searchExpand } from './search-expand/search-expand.js';
import { velocityTilt } from './velocity-tilt/velocity-tilt.js';
import { liquidHeart } from './liquid-heart/liquid-heart.js';

const registry = {
  'toggle-squash': toggleSquash,
  'hold-to-confirm': holdToConfirm,
  'magnetic-button': magneticButton,
  'tab-pill-glide': tabPillGlide,
  'skeleton-handoff': skeletonHandoff,
  'button-to-progress': buttonToProgress,
  'origin-aware-menu': originAwareMenu,
  'search-expand': searchExpand,
  'velocity-tilt': velocityTilt,
  'liquid-heart': liquidHeart,
};

const instances = new WeakMap();

/** Initialise every [data-mi] element under `root` once. Returns the instances. */
export function autoInit(root = document) {
  const out = [];
  root.querySelectorAll('[data-mi]').forEach((el) => {
    if (instances.has(el)) return;
    const init = registry[el.dataset.mi];
    if (!init) return console.warn(`[micro-interactions] unknown data-mi="${el.dataset.mi}"`);
    const api = init(el);
    instances.set(el, api);
    out.push(api);
  });
  return out;
}

/** The API object returned when `el` was initialised. */
export const instanceOf = (el) => instances.get(el);
