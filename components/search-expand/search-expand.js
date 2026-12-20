import { emit } from '../utils.js';

const ICON = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"
  stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`;

/**
 * 08 · Search Expand
 * <form class="mi-search" role="search"></form>
 * Options: data-placeholder, data-shortcut (default "/", "" to disable).
 * Emits `mi:search` with { value } on submit and `mi:toggle` with { open }.
 */
export function searchExpand(el, opts = {}) {
  const placeholder = opts.placeholder ?? el.dataset.placeholder ?? 'Search…';
  const shortcut = opts.shortcut ?? el.dataset.shortcut ?? '/';
  const id = `mi-search-${Math.random().toString(36).slice(2, 8)}`;

  el.setAttribute('role', 'search');
  el.innerHTML = `
    <button type="button" class="mi-search__toggle" aria-label="Open search" aria-expanded="false" aria-controls="${id}">${ICON}</button>
    <input id="${id}" class="mi-search__input" type="search" name="q" placeholder="${placeholder}"
           aria-label="Search" autocomplete="off" tabindex="-1">
    <span class="mi-search__end">
      ${shortcut ? `<kbd class="mi-search__kbd" aria-hidden="true">${shortcut}</kbd>` : ''}
      <button type="button" class="mi-search__clear" aria-label="Clear search" tabindex="-1">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"
             stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </span>`;

  const toggle = el.querySelector('.mi-search__toggle');
  const input = el.querySelector('.mi-search__input');
  const clear = el.querySelector('.mi-search__clear');

  const isOpen = () => el.hasAttribute('data-open');

  const open = () => {
    if (isOpen()) return input.focus();
    el.setAttribute('data-open', '');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Search');
    input.tabIndex = 0;
    // focus immediately so typing during the expansion is never lost
    input.focus({ preventScroll: true });
    emit(el, 'mi:toggle', { open: true });
  };

  const close = () => {
    if (!isOpen()) return;
    el.removeAttribute('data-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open search');
    input.tabIndex = -1;
    emit(el, 'mi:toggle', { open: false });
  };

  const sync = () => {
    el.toggleAttribute('data-has-value', input.value.length > 0);
    clear.tabIndex = input.value ? 0 : -1;
  };

  toggle.addEventListener('click', () => (isOpen() ? input.focus() : open()));
  input.addEventListener('input', sync);
  clear.addEventListener('click', () => { input.value = ''; sync(); input.focus(); });

  input.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    if (input.value) { input.value = ''; sync(); }   // first Esc clears
    else { close(); toggle.focus(); }                 // second Esc closes
  });

  // collapse only when focus leaves the whole widget and nothing was typed
  el.addEventListener('focusout', (e) => {
    if (!el.contains(e.relatedTarget) && !input.value) close();
  });

  el.addEventListener('submit', (e) => {
    e.preventDefault();
    emit(el, 'mi:search', { value: input.value });
  });

  if (shortcut) {
    document.addEventListener('keydown', (e) => {
      const t = e.target;
      const typing = t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
      if (e.key === shortcut && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        open();
      }
    });
  }

  return { open, close, get value() { return input.value; } };
}
