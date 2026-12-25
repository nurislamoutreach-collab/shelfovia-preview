'use strict';

const filters = document.querySelector('#filters');
if (filters) {
  const cards = [...document.querySelectorAll('.card[data-id]')];
  const market = filters.querySelector('#market');
  const year = filters.querySelector('#year');
  const history = filters.querySelector('#history');
  const pricing = filters.querySelector('#pricing');
  const minimum = filters.querySelector('#minimum');
  const maximum = filters.querySelector('#maximum');
  const count = document.querySelector('#result-count span');
  const empty = document.querySelector('#empty');
  const rangeError = document.querySelector('#range-error');

  function applyFilters() {
    const currency = pricing.value;
    const canSetRange = Boolean(currency && currency !== 'quote');
    minimum.disabled = maximum.disabled = !canSetRange;
    const low = canSetRange && minimum.value !== '' ? minimum.valueAsNumber : 0;
    const high = canSetRange && maximum.value !== '' ? maximum.valueAsNumber : Infinity;
    const invalidRange = low > high;
    rangeError.hidden = !invalidRange;
    const hasRange = canSetRange && (minimum.value !== '' || maximum.value !== '') && !invalidRange;

    let visible = 0;
    for (const card of cards) {
      const {market: area, year: registered, history: trading, currency: unit, price} = card.dataset;
      const amount = Number(price);
      const matches = (!market?.value || market.value === area) &&
        (!year.value || year.value === registered) &&
        (!history.value || history.value === trading) &&
        (!currency || currency === unit) &&
        (!hasRange || (amount >= low && amount <= high));
      card.hidden = !matches;
      visible += Number(matches);
    }
    count.textContent = visible;
    empty.hidden = visible !== 0;
  }

  pricing.addEventListener('change', () => {
    minimum.value = maximum.value = '';
  });
  filters.addEventListener('input', event => {
    if (event.target !== pricing) applyFilters();
  });
  pricing.addEventListener('change', applyFilters);
  filters.addEventListener('reset', () => queueMicrotask(applyFilters));
  filters.addEventListener('submit', event => event.preventDefault());
  applyFilters();
  filters.hidden = false;
}

const enquiry = document.querySelector('#enquiry-form');
if (enquiry) {
  const preview = enquiry.querySelector('.preview');
  const email = enquiry.querySelector('input');
  const message = enquiry.querySelector('textarea');
  enquiry.addEventListener('submit', event => {
    event.preventDefault();
    preview.querySelector('p').textContent = [email.value, message.value].join('\n');
    preview.hidden = false;
  });
  enquiry.addEventListener('input', () => {
    preview.hidden = true;
    preview.querySelector('p').textContent = '';
  });
  enquiry.hidden = false;
}
