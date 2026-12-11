'use strict';

// Rebag emails gallery: renders into any element with [data-rebag-emails].
// data-base sets the path to the site root ("" on the classic site, "../" inside /launch/).
(() => {
  const GROUPS = [
    { title: 'The Labor Day Sale · a four-email sequence', seq: true, items: [
      ['labor-day-warm-up', '1 · Warm-up', 'Prepare your cart: save favorites before the sale, plus a member-pricing sign-up'],
      ['labor-day-sale', '2 · Launch', '15% off starts today, with before-and-after prices'],
      ['labor-day-extended', '3 · Extension', 'Extended 48 hours, with a new-styles block'],
      ['labor-day-end', '4 · Last call', 'Ends today: check out by midnight'],
    ] },
    { title: 'More campaigns', items: [
      ['summer-sale', 'Summer Classics Sale', '10% off with a code, plus a Fendi Baguette story'],
      ['summer-sale-end', 'Summer Classics Sale · last days', 'Paired with a Rebag × Whatnot live giveaway'],
      ['chanel-event-final-hours', 'The Chanel Event · final hours', '15% off Chanel, plus a Classic Double Flap spotlight'],
      ['new-arrivals', 'New Arrivals', 'A just-in edit with a raffia favorites feature'],
      ['back-in-stock', 'Back in Stock', 'Back-in-stock alert with product rows and prices'],
      ['sell-bonus-credit', 'Sell to Earn · $300 bonus credit', 'Sell-side offer comparing consign, buyout and trade payouts'],
    ] },
  ];
  const ALL = GROUPS.flatMap(g => g.items);

  let box, img, cap, idx = 0, base = '', lastFocus = null;
  function ensureBox() {
    if (box) return;
    box = document.createElement('div');
    box.className = 'mbx'; box.hidden = true;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Email preview');
    box.innerHTML = `<div class="mbx-inner">
      <div class="mbx-bar"><span class="mbx-cap" aria-live="polite"></span>
        <span class="mbx-nav"><button type="button" data-mbx="prev" aria-label="Previous email">←</button><button type="button" data-mbx="next" aria-label="Next email">→</button><button type="button" data-mbx="close" aria-label="Close">✕</button></span></div>
      <div class="mbx-scroll"><img alt=""></div></div>`;
    document.body.appendChild(box);
    img = box.querySelector('img'); cap = box.querySelector('.mbx-cap');
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-mbx]');
      if (b) { const a = b.dataset.mbx; if (a === 'close') close(); else show(idx + (a === 'next' ? 1 : -1)); return; }
      if (e.target === box) close();
    });
    document.addEventListener('keydown', e => {
      if (box.hidden) return;
      if (e.key === 'Escape') { e.stopImmediatePropagation(); close(); }
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'ArrowLeft') show(idx - 1);
    }, true);
  }
  function show(i) {
    idx = (i + ALL.length) % ALL.length;
    const [slug, title, desc] = ALL[idx];
    img.src = `${base}assets/img/rebag/${slug}.webp`;
    img.alt = `Rebag email: ${title}. ${desc}.`;
    cap.innerHTML = `<b>${title}</b> ${desc} <small>${idx + 1} / ${ALL.length}</small>`;
    box.querySelector('.mbx-scroll').scrollTop = 0;
  }
  function open(i, b) { ensureBox(); base = b; lastFocus = document.activeElement; show(i); box.hidden = false; box.querySelector('[data-mbx="close"]').focus(); }
  function close() { box.hidden = true; if (lastFocus) lastFocus.focus({ preventScroll: true }); }

  function render(el) {
    const b = el.dataset.base || '';
    let n = 0;
    el.classList.add('mails');
    el.innerHTML = GROUPS.map(g => `<h3 class="mails-h">${g.title}</h3><div class="mails-row${g.seq ? ' seq' : ''}">${g.items.map(([slug, title, desc]) => {
      const i = n++;
      return `<button type="button" class="mail" data-i="${i}" aria-label="Open the ${title} email">
        <span class="mail-shot"><img src="${b}assets/img/rebag/${slug}-thumb.webp" alt="" loading="lazy"></span>
        <span class="mail-t">${title}</span><span class="mail-d">${desc}</span></button>`;
    }).join('')}</div>`).join('');
    el.addEventListener('click', e => { const m = e.target.closest('.mail'); if (m) open(+m.dataset.i, b); });
  }
  const mount = () => document.querySelectorAll('[data-rebag-emails]').forEach(render);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
