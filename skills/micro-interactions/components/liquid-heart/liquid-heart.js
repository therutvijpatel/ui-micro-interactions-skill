import { emit, haptic } from '../utils.js';

const HEART = 'M12 20.6s-7.9-4.7-9.7-9.7C1.1 7.6 3.3 4.4 6.7 4.4c2.2 0 3.8 1.3 5.3 3.3 1.5-2 3.1-3.3 5.3-3.3 3.4 0 5.6 3.2 4.4 6.5-1.8 5-9.7 9.7-9.7 9.7z';
// two periods of a wave (period = 24 units) so a -24 translate loops seamlessly
const WAVE = 'M0 1.5 Q6 -1.5 12 1.5 T24 1.5 T36 1.5 T48 1.5 V30 H0 Z';

let uid = 0;
const fmt = new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 });

/**
 * 10 · Liquid Heart
 * <button class="mi-heart" aria-pressed="false" data-count="128"></button>
 * Emits `mi:change` with { liked, count }.
 */
export function liquidHeart(el, opts = {}) {
  let count = +(opts.count ?? el.dataset.count ?? 0);
  const id = `mi-heart-${++uid}`;
  if (!el.hasAttribute('aria-pressed')) el.setAttribute('aria-pressed', 'false');
  el.setAttribute('aria-label', 'Like');

  el.innerHTML = `
    <span class="mi-heart__icon" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <defs>
          <clipPath id="${id}-clip"><path d="${HEART}"/></clipPath>
          <linearGradient id="mi-heart-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#ff5a7a"/><stop offset="1" stop-color="#ff2d55"/>
          </linearGradient>
        </defs>
        <g clip-path="url(#${id}-clip)">
          <g class="mi-heart__level">
            <path class="mi-heart__wave mi-heart__wave--back" d="${WAVE}" transform="translate(0 -1)"/>
            <path class="mi-heart__wave" d="${WAVE}"/>
          </g>
        </g>
        <path class="mi-heart__outline" d="${HEART}"/>
      </svg>
      <span class="mi-heart__burst">
        <span class="mi-heart__ring"></span>
        ${Array.from({ length: 8 }, (_, i) => `<span class="mi-heart__dot" style="--a:${i * 45 + 22.5}deg"></span>`).join('')}
      </span>
    </span>
    <span class="mi-heart__count"><span class="mi-heart__num">${fmt.format(count)}</span></span>
    <span class="mi-sr" role="status"></span>`;

  const box = el.querySelector('.mi-heart__count');
  const status = el.querySelector('[role="status"]');
  const level = el.querySelector('.mi-heart__level');
  const svg = el.querySelector('svg');

  const roll = (next, dir) => {
    const old = box.querySelector('.mi-heart__num:last-child');
    const neu = document.createElement('span');
    neu.className = `mi-heart__num is-in-${dir}`;
    neu.textContent = fmt.format(next);
    box.append(neu);
    void neu.offsetWidth;
    neu.classList.remove(`is-in-${dir}`);
    old.classList.add(`is-out-${dir}`);
    setTimeout(() => old.remove(), 400);
  };

  const restart = (cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

  level.addEventListener('transitionend', () => {
    el.classList.toggle('is-settled', el.getAttribute('aria-pressed') === 'true');
  });
  svg.addEventListener('animationend', () => el.classList.remove('is-popping'));
  el.querySelector('.mi-heart__ring').addEventListener('animationend', () => el.classList.remove('is-bursting'));

  el.addEventListener('click', () => {
    const liked = el.getAttribute('aria-pressed') !== 'true';
    el.setAttribute('aria-pressed', String(liked));
    el.classList.remove('is-settled');
    count += liked ? 1 : -1;
    roll(count, liked ? 'up' : 'down');
    if (liked) { restart('is-popping'); restart('is-bursting'); haptic([8, 30, 14]); }
    status.textContent = liked ? `Liked, ${count} likes` : `Unliked, ${count} likes`;
    emit(el, 'mi:change', { liked, count });
  });

  return { get liked() { return el.getAttribute('aria-pressed') === 'true'; }, get count() { return count; } };
}
