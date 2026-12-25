'use strict';

const filters = document.querySelector('#filters');
if (filters) {
  const cards = [...document.querySelectorAll('.card[data-id]')];
  const rows = new Map([...document.querySelectorAll('#table-view tbody tr')].map(row => [row.dataset.id, row]));
  const cardView = document.querySelector('#card-view');
  const tableView = document.querySelector('#table-view');
  const switcher = document.querySelector('#view-switch');
  const filterPanel = document.querySelector('#filter-panel');
  const desktop = matchMedia('(min-width: 760px)');
  const search = filters.querySelector('#search');
  const market = filters.querySelector('#market');
  const year = filters.querySelector('#year');
  const history = filters.querySelector('#history');
  const license = filters.querySelector('#license');
  const pricing = filters.querySelector('#pricing');
  const minimum = filters.querySelector('#minimum');
  const maximum = filters.querySelector('#maximum');
  const emptyReset = document.querySelector('#empty-reset');
  const count = document.querySelector('#result-count span');
  const empty = document.querySelector('#empty');
  const rangeError = document.querySelector('#range-error');
  const scope = filters.dataset.scope;
  const params = new URLSearchParams(location.search);
  const uxFields = {q: search, year, history, pricing, minimum, maximum};
  let view = params.get('view') === 'table' ? 'table' : 'cards';
  let visible = cards.length;

  for (const [key, field] of Object.entries(uxFields)) {
    const value = params.get(key);
    if (value !== null && (field.tagName !== 'SELECT' || [...field.options].some(option => option.value === value))) {
      field.value = value;
    }
  }
  if (!scope && params.get('license') === 'unknown') license.value = 'unknown';

  function navigate(select) {
    const destination = new URL(select.selectedOptions[0].dataset.url, location.href);
    for (const [key, field] of Object.entries(uxFields)) {
      if (field.value && (!field.disabled || field.tagName === 'SELECT')) {
        destination.searchParams.set(key, field.value);
      }
    }
    if (license.value === 'unknown') destination.searchParams.set('license', 'unknown');
    if (view === 'table') destination.searchParams.set('view', 'table');
    location.assign(destination);
  }

  function showView() {
    const table = desktop.matches && view === 'table';
    cardView.hidden = table;
    tableView.hidden = !table || visible === 0;
    switcher.hidden = !desktop.matches || cards.length === 0;
    for (const button of switcher.querySelectorAll('[data-view]')) {
      button.setAttribute('aria-pressed', String(button.dataset.view === (table ? 'table' : 'cards')));
    }
  }

  function applyFilters() {
    const currency = pricing.value;
    const canSetRange = Boolean(currency && currency !== 'quote');
    minimum.disabled = maximum.disabled = !canSetRange;
    const low = canSetRange && minimum.value !== '' ? minimum.valueAsNumber : 0;
    const high = canSetRange && maximum.value !== '' ? maximum.valueAsNumber : Infinity;
    const invalidRange = low > high;
    rangeError.hidden = !invalidRange;
    const hasRange = canSetRange && (minimum.value !== '' || maximum.value !== '') && !invalidRange;

    const terms = search.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
    visible = 0;
    for (const card of cards) {
      const {market: area, year: registered, history: trading, currency: unit, price} = card.dataset;
      const amount = Number(price);
      const matches = (!market.value || market.value === area) &&
        (!year.value || year.value === registered) &&
        (!history.value || history.value === trading) &&
        (!license.value || license.value === card.dataset.license) &&
        (!currency || currency === unit) &&
        terms.every(term => card.dataset.search.toLocaleLowerCase().includes(term)) &&
        (!hasRange || (amount >= low && amount <= high));
      card.hidden = !matches;
      rows.get(card.dataset.id).hidden = !matches;
      visible += Number(matches);
    }
    count.textContent = visible;
    empty.hidden = visible !== 0;
    showView();
  }

  pricing.addEventListener('change', () => {
    minimum.value = maximum.value = '';
  });
  filters.addEventListener('input', event => {
    if (![pricing, market, license].includes(event.target)) applyFilters();
  });
  market.addEventListener('change', () => navigate(market));
  license.addEventListener('change', () => navigate(license));
  pricing.addEventListener('change', applyFilters);
  filters.addEventListener('reset', event => {
    if (scope || location.search) {
      event.preventDefault();
      location.assign(filters.dataset.unfiltered);
    } else {
      queueMicrotask(applyFilters);
    }
  });
  emptyReset.addEventListener('click', () => {
    filters.reset();
    license.focus();
  });
  filters.addEventListener('submit', event => event.preventDefault());
  switcher.addEventListener('click', event => {
    const button = event.target.closest('button[data-view]');
    if (!button) return;
    view = button.dataset.view;
    showView();
  });
  desktop.addEventListener('change', () => {
    filterPanel.open = desktop.matches;
    showView();
  });
  filterPanel.open = desktop.matches;
  applyFilters();
  emptyReset.hidden = false;
  filters.hidden = false;
  filterPanel.hidden = false;
}

const enquiry = document.querySelector('#enquiry-form');
if (enquiry) {
  const preview = enquiry.querySelector('.preview');
  const email = enquiry.querySelector('input[type="email"]');
  const requiredLicense = enquiry.querySelector('#license-needed');
  const message = enquiry.querySelector('textarea');
  enquiry.addEventListener('submit', event => {
    event.preventDefault();
    const licenceLine = requiredLicense.value.trim()
      ? requiredLicense.labels[0].textContent.trim() + ': ' + requiredLicense.value.trim()
      : '';
    preview.querySelector('p').textContent = [email.value, licenceLine, message.value].filter(Boolean).join('\n');
    preview.hidden = false;
  });
  enquiry.addEventListener('input', () => {
    preview.hidden = true;
    preview.querySelector('p').textContent = '';
  });
  enquiry.hidden = false;
}
