import type { Product } from '../../data/products';
import { catalogState, currency, isColorField, normalize, PAGE_SIZE, selectProducts, swatch, type CatalogFields, type PriceBounds } from './catalog-query';

export function initializeCatalog(root: HTMLElement) {
  const get = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const items: Product[] = JSON.parse(root.dataset.items ?? '[]');
  const fields: CatalogFields = JSON.parse(root.dataset.fields ?? '[]');
  const bounds: PriceBounds = JSON.parse(root.dataset.bounds ?? 'null');
  const grid = get('[data-product-grid]');
  const cards = new Map(Array.from(grid.querySelectorAll<HTMLElement>('[data-card]')).map(card => [card.dataset.card, card]));
  const sort = get<HTMLSelectElement>('[data-sort]');
  const chips = get('[data-chips]');
  const pagination = get('[data-pagination]');
  const count = get('[data-result-count]');
  const empty = get('[data-empty]');
  const panel = get('[data-filter-panel]');
  const dialog = get<HTMLDialogElement>('dialog');
  const trigger = get<HTMLButtonElement>('[data-open-filters]');
  const checks = Array.from(panel.querySelectorAll<HTMLInputElement>('[data-facet]'));
  const prices = Array.from(panel.querySelectorAll<HTMLInputElement>('[data-price]'));
  let state = catalogState(new URLSearchParams(location.search), fields, bounds);

  function makeUrl(params: URLSearchParams) {
    const query = params.toString();
    return location.pathname + (query ? '?' + query : '');
  }

  function render(raw: URLSearchParams, historyMode: 'push' | 'replace' = 'push') {
    state = catalogState(raw, fields, bounds);
    const matched = selectProducts(items, root.dataset.title ?? '', state);
    const pages = Math.max(1, Math.ceil(matched.length / PAGE_SIZE));
    const page = Math.min(pages, state.page);
    if (page > 1) state.params.set('page', String(page));
    const url = makeUrl(state.params);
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
    const pageCards = matched.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
    cards.forEach(card => { card.hidden = true; });
    pageCards.forEach(({id}) => {
      const card = cards.get(id);
      if (!card) return;
      card.hidden = false;
      card.querySelectorAll<HTMLAnchorElement>('a').forEach(link => {
        const detail = new URL(link.href);
        detail.searchParams.set('returnTo', url);
        link.href = detail.pathname + detail.search;
      });
      grid.append(card);
    });

    count.textContent = matched.length === 1 ? '1 producto' : matched.length + ' productos';
    empty.hidden = matched.length > 0;
    chips.replaceChildren();
    function chip(label: string, key: string, value?: string) {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      if (isColorField(key) && value) {
        const icon = document.createElement('span');
        const color = swatch(value);
        icon.className = 'category-swatch';
        icon.setAttribute('aria-hidden', 'true');
        if (color) icon.style.background = color;
        else icon.textContent = '?';
        button.title = label;
        button.append(icon, '×');
      } else {
        button.textContent = label + ' ×';
      }
      button.setAttribute('aria-label', 'Quitar filtro: ' + label);
      button.onclick = () => {
        update(params => value ? params.delete(key, value) : params.delete(key));
        (chips.querySelector('button') ?? sort).focus({ preventScroll: true });
      };
      item.append(button);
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
    get('[data-filter-panel] [data-clear]').hidden = !facetCount && !state.query;

    pagination.replaceChildren();
    pagination.hidden = pages <= 1;
    const pageLink = (number: number, label: string, text: string) => {
      const query = new URLSearchParams(state.params);
      if (number > 1) query.set('page', String(number));
      else query.delete('page');
      const link = document.createElement('a');
      link.href = makeUrl(query);
      link.textContent = text;
      link.setAttribute('aria-label', label);
      if (number === page) link.setAttribute('aria-current','page');
      link.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        render(query);
        count.tabIndex = -1;
        count.focus();
      });
      pagination.append(link);
    };
    if (pages > 1) {
      if (page > 1) pageLink(page - 1, 'Página anterior', '‹');
      const numbers = [...new Set([1, page - 1, page, page + 1, pages])].filter(number => number >= 1 && number <= pages).sort((a,b) => a-b);
      numbers.forEach((number, index) => {
        if (index && number > numbers[index - 1] + 1) {
          const gap = document.createElement('span');
          gap.textContent = '…';
          gap.setAttribute('aria-hidden','true');
          pagination.append(gap);
        }
        pageLink(number, 'Página ' + number, String(number));
      });
      if (page < pages) pageLink(page + 1, 'Página siguiente', '›');
    }
  }

  function update(edit: (params: URLSearchParams) => void) {
    const params = new URLSearchParams(state.params);
    params.delete('page');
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
    if (dialog.open) get<HTMLButtonElement>('[data-close-filters]').focus();
    else sort.focus();
  }));

  const compact = matchMedia('(max-width:900px)');
  function placeFilters() {
    const wasOpen = dialog.open;
    if (!compact.matches && wasOpen) dialog.close();
    const desktop = get('[data-desktop-filters]');
    desktop.hidden = compact.matches;
    (compact.matches ? get('[data-mobile-filters]') : desktop).append(panel);
    trigger.hidden = !compact.matches;
    if (!compact.matches && wasOpen) {
      (panel.querySelector<HTMLElement>('summary') ?? sort).focus({preventScroll:true});
    }
  }
  compact.addEventListener('change', placeFilters);
  trigger.addEventListener('click', () => dialog.showModal());
  dialog.querySelectorAll('[data-close-filters]').forEach(button => button.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('close', () => { if (compact.matches) trigger.focus({preventScroll:true}); });
  placeFilters();
  render(new URLSearchParams(location.search), 'replace');
}
