import { registerDrawer } from '../drawer';
import type { Product } from '../../data/products';
import { catalogState, currency, isColorField, normalize, BATCH_SIZE, selectProducts, swatch, type CatalogFields, type PriceBounds } from './catalog-query';

export function initializeCatalog(root: HTMLElement) {
  const get = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const items: Product[] = JSON.parse(root.dataset.items ?? '[]');
  const fields: CatalogFields = JSON.parse(root.dataset.fields ?? '[]');
  const bounds: PriceBounds = JSON.parse(root.dataset.bounds ?? 'null');
  const grid = get('[data-product-grid]');
  const cards = new Map(Array.from(grid.querySelectorAll<HTMLElement>('[data-card]')).map(card => [card.dataset.card, card]));
  const sort = get<HTMLSelectElement>('[data-sort]');
  const chips = get('[data-chips]');
  const progress = get('[data-progress]');
  const progressStatus = get('[data-progress-status]');
  const loadMore = get<HTMLButtonElement>('[data-load-more]');
  const count = get('[data-result-count]');
  const empty = get('[data-empty]');
  const panel = get('[data-filter-panel]');
  const dialog = get<HTMLDialogElement>('#catalog-filter-dialog');
  const trigger = get<HTMLButtonElement>('[data-open-filters]');
  const checks = Array.from(panel.querySelectorAll<HTMLInputElement>('[data-facet]'));
  const prices = Array.from(panel.querySelectorAll<HTMLInputElement>('[data-price]'));
  let state = catalogState(new URLSearchParams(location.search), fields, bounds);

  let matched: Product[] = [];
  let visible = 0;
  let batchFrame = 0;
  let url = location.pathname;
  const observer = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) queueBatch();
    })
    : undefined;

  function appendBatch() {
    const batch = matched.slice(visible, visible + BATCH_SIZE);
    const fragment = document.createDocumentFragment();
    for (const { id } of batch) {
      const card = cards.get(id);
      if (!card) continue;
      card.hidden = false;
      const link = card.querySelector<HTMLAnchorElement>('a');
      if (link) {
        const detail = new URL(link.href);
        detail.searchParams.set('returnTo', url);
        link.href = detail.pathname + detail.search;
      }
      fragment.append(card);
    }
    grid.append(fragment);
    visible += batch.length;
    progress.hidden = matched.length <= BATCH_SIZE;
    loadMore.hidden = visible >= matched.length;
    if (!loadMore.hidden) observer?.observe(loadMore);
    return batch;
  }

  function queueBatch() {
    if (batchFrame || visible >= matched.length) return;
    observer?.unobserve(loadMore);
    progressStatus.textContent = 'Cargando más productos…';
    loadMore.setAttribute('aria-disabled', 'true');
    grid.setAttribute('aria-busy', 'true');
    // Give the browser a frame to display the loading state before inserting cards.
    batchFrame = requestAnimationFrame(() => {
      batchFrame = requestAnimationFrame(() => {
        batchFrame = 0;
        const focused = document.activeElement === loadMore;
        const batch = appendBatch();
        grid.removeAttribute('aria-busy');
        loadMore.removeAttribute('aria-disabled');
        progressStatus.textContent = visible >= matched.length
          ? 'Ya viste todos los productos.'
          : 'Se cargaron ' + batch.length + ' productos más.';
        if (focused) cards.get(batch[0]?.id)?.querySelector('a')?.focus();
      });
    });
  }

  loadMore.addEventListener('click', queueBatch);

  function makeUrl(params: URLSearchParams) {
    const query = params.toString();
    return location.pathname + (query ? '?' + query : '');
  }

  function render(raw: URLSearchParams, historyMode: 'push' | 'replace' = 'push') {
    state = catalogState(raw, fields, bounds);
    matched = selectProducts(items, root.dataset.title ?? '', state);
    url = makeUrl(state.params);
    if (url !== location.pathname + location.search) {
      if (historyMode === 'push') history.pushState(null, '', url);
      else history.replaceState(history.state, '', url);
    }

    sort.value = state.sort;
    checks.forEach(input => { input.checked = state.params.getAll(input.name).includes(input.value); });
    prices.forEach(input => {
      const isMin = input.dataset.price === 'min';
      input.value = String(isMin ? state.min : state.max);
      input.toggleAttribute('data-upper-edge', isMin && state.min === bounds?.[1]);
    });
    cancelAnimationFrame(batchFrame);
    batchFrame = 0;
    observer?.unobserve(loadMore);
    grid.replaceChildren();
    grid.removeAttribute('aria-busy');
    loadMore.removeAttribute('aria-disabled');
    progressStatus.textContent = '';
    visible = 0;
    appendBatch();

    count.textContent = matched.length === 1 ? '1 producto' : matched.length + ' productos';
    empty.hidden = matched.length > 0;
    chips.replaceChildren();
    function chip(label: string, key: string, value?: string) {
      const item = document.createElement('li');
      const content = document.createElement('span');
      content.className = 'category-chip-label';
      const button = document.createElement('button');
      button.type = 'button';
      if (isColorField(key) && value) {
        const icon = document.createElement('span');
        const color = swatch(value);
        icon.className = 'category-swatch';
        icon.setAttribute('aria-hidden', 'true');
        if (color) icon.style.background = color;
        else icon.textContent = '?';
        content.append(icon);
      }
      const name = document.createElement('span');
      name.textContent = label;
      content.append(name);
      const cross = document.createElement('span');
      cross.setAttribute('aria-hidden', 'true');
      cross.textContent = '×';
      button.append(cross);
      button.setAttribute('aria-label', 'Quitar filtro: ' + label);
      button.onclick = () => {
        update(params => value ? params.delete(key, value) : params.delete(key));
        (chips.querySelector('button') ?? sort).focus({ preventScroll: true });
      };
      item.append(content, button);
      chips.append(item);
    }
    for (const {key, label, options} of fields) {
      for (const value of state.params.getAll(key)) {
        const option = options.find(({id}) => id === value);
        if (option) chip(label + ': ' + option.label, key, value);
      }
    }
    if (state.query) chip('Búsqueda: ' + state.query, 'q');
    if (state.params.has('precioMin')) chip('Desde ' + currency.format(state.min!), 'precioMin');
    if (state.params.has('precioMax')) chip('Hasta ' + currency.format(state.max!), 'precioMax');
    const facetCount = chips.childElementCount;
    get('[data-filter-count]').textContent = facetCount ? ' (' + facetCount + ')' : '';
    chips.hidden = facetCount === 0;
    root.querySelectorAll<HTMLButtonElement>('[data-clear]').forEach(button => { button.hidden = facetCount === 0; });


  }

  function update(edit: (params: URLSearchParams) => void) {
    const params = new URLSearchParams(state.params);
    edit(params);
    render(params);
  }

  window.addEventListener('popstate', () => {
    render(new URLSearchParams(location.search), 'replace');
  });
  sort.addEventListener('change', () => update(params => params.set('orden', sort.value)));
  checks.forEach(input => input.addEventListener('change', () => update(params => {
    if (input.checked) params.append(input.name, input.value);
    else params.delete(input.name, input.value);
  })));
  prices.forEach(input => input.addEventListener('change', () => {
    const key = input.dataset.price === 'min' ? 'precioMin' : 'precioMax';
    const value = input.valueAsNumber;
    update(params => {
      if (!Number.isFinite(value)) params.delete(key);
      else if (key === 'precioMin') params.set(key, String(Math.max(bounds![0], Math.min(value, state.max!))));
      else params.set(key, String(Math.min(bounds![1], Math.max(value, state.min!))));
    });
  }));
  prices.filter(input => input.type === 'range').forEach(input => input.addEventListener('input', () => {
    const isMin = input.dataset.price === 'min';
    input.value = String(isMin ? Math.min(input.valueAsNumber, state.max!) : Math.max(input.valueAsNumber, state.min!));
    const paired = prices.find(candidate => candidate.type === 'number' && candidate.dataset.price === input.dataset.price);
    if (paired) paired.value = input.value;
  }));
  panel.querySelectorAll<HTMLInputElement>('[data-option-search]').forEach(input => input.addEventListener('input', () => {
    const query = normalize(input.value);
    input.closest('details')?.querySelectorAll<HTMLElement>('[data-label]').forEach(option => {
      option.hidden = !normalize(option.dataset.label ?? '').includes(query);
    });
  }));
  root.querySelectorAll<HTMLButtonElement>('[data-clear]').forEach(button => button.addEventListener('click', () => {
    const params = new URLSearchParams();
    params.set('orden', sort.value);
    render(params);
    if (dialog.open) get<HTMLButtonElement>('[data-drawer-close]').focus();
    else sort.focus();
  }));

  const drawer = registerDrawer(dialog, trigger);
  dialog.querySelectorAll('[data-drawer-close]').forEach(button =>
    button.addEventListener('click', drawer.close),
  );
  render(new URLSearchParams(location.search), 'replace');
}
