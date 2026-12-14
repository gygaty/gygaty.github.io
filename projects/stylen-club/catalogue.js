'use strict';

// Synthetic examples only. These rules describe this exercise, not seller integrations.
const samples = {
  ambiguous: { name: '  Dalia-style shoulder bag  ', type: 'bolsa', price: 'R$ 1.450,00' },
  complete: { name: '  Tessa silk scarf ', brand: 'Tessa', type: 'lenço', price: 'R$ 280,50' },
  missing: { name: 'Noa ankle boots ', brand: 'Noa', type: 'botas', price: '' }
};
const categories = { bolsa: 'Bags', 'lenço': 'Accessories', botas: 'Shoes' };
const byId = id => document.getElementById(id);
const sample = byId('sample');
const run = byId('run');
const review = byId('review');
const fields = byId('fields');

function reset() {
  const item = samples[sample.value];
  byId('raw').textContent = [
    'Title    "' + item.name + '"',
    'Type     ' + item.type,
    'Brand    ' + (item.brand || '—'),
    'Price    ' + (item.price || '—')
  ].join('\n');
  byId('result').textContent = 'Run the checks to see how the seller’s fields map to a catalogue record.';
  fields.replaceChildren();
  review.hidden = true;
  run.disabled = false;
}

function validate() {
  const item = samples[sample.value];
  const amount = Number(item.price.replace(/^R\$\s*/, '').replaceAll('.', '').replace(',', '.'));
  const price = amount > 0 ? 'BRL ' + amount.toFixed(2) : '';
  const record = {
    Title: item.name.trim(), Category: categories[item.type],
    Brand: item.brand || 'Unknown', Price: price || 'Missing'
  };
  for (const [key, value] of Object.entries(record)) {
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = key;
    description.textContent = value;
    fields.append(term, description);
  }
  let result = 'Ready for the sample catalogue. The seller names the brand explicitly. Authenticity remains unverified.';
  if (!price) result = 'On hold. Ask the seller for a price. A blank field cannot be treated as a free item.';
  else if (!item.brand) {
    result = 'Review needed. “Dalia-style” describes a resemblance. What would you do with the missing brand?';
    review.hidden = false;
  }
  byId('result').textContent = result;
  run.disabled = true;
  if (!review.hidden) byId('remove').focus({ preventScroll: true });
  byId('preview').scrollIntoView({ block: 'nearest' });
}

function decide(message) {
  byId('result').textContent = message;
  review.hidden = true;
  byId('preview').focus({ preventScroll: true });
}

sample.addEventListener('change', reset);
byId('reset').addEventListener('click', () => { reset(); sample.focus(); });
run.addEventListener('click', validate);
byId('remove').addEventListener('click', () => decide('Included in Bags with no brand attribution. This sample will stay out of Dalia brand results.'));
byId('hold').addEventListener('click', () => decide('On hold. Keep this piece out of the catalogue until the seller supplies evidence.'));
reset();
byId('exercise').hidden = false;
