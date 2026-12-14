import { createMission, guests, eligible, profile, checkAudience, checkPersonal, fixProof, canLaunch, beginLaunch } from './mission-model.mjs';

export function mountMission(root, { onProgress, onLaunch, onSound }) {
  const state = createMission();
  let feedback = '', positive = false;
  const titles = ['Choose the audience', 'Make it personal', 'Catch it before launch'];
  const names = ['Audience', 'Personalization', 'Quality check'];
  const evidence = [
    ['Strategy that starts with the customer.', 'I build segments from purchase behaviour, engagement and lifecycle stage. At Rebag, I owned email and SMS operations at 900K+ sends a month.', 'SQL · segmentation · lifecycle strategy'],
    ['One build. Relevant to each customer.', 'At Royal Caribbean Group, I translate business rules into personalized SFMC emails with AMPscript, SQL and data extensions. This is a simplified example of that logic.', 'AMPscript · Salesforce Marketing Cloud · HTML/CSS'],
    ['The launch is only as good as the checks.', 'I own end-to-end QA and per-segment Litmus proofs. I built the Matrix Updater with four TypeScript Office Scripts, cutting weekly preparation from 3–4 hours to about 10 minutes.', 'Litmus · Office Scripts · TypeScript · automation'],
  ];
  function announce(text, ok = false) { feedback = text; positive = ok; onSound(ok); }
  const completed = () => state.completed.includes(['audience', 'personal', 'qa'][state.step]);
  function proofCard() {
    const fixed = key => state.fixed.includes(key);
    return `<div class="mail-preview proof-email"><div class="mail-brand">HORIZON / CRUISE CLUB <span>Sample campaign</span></div>
      <div class="mail-hero"><span class="mail-kicker">YOUR NEXT GREAT ESCAPE</span><button class="proof-target ${fixed('name') ? 'fixed' : ''}" data-fix="name" aria-label="Check greeting" ${fixed('name') ? 'disabled' : ''}>${fixed('name') ? 'Hi there,' : 'Hi ,'}<span>${fixed('name') ? '✓ Fallback added' : 'Check greeting'}</span></button>
      <button class="proof-target offer ${fixed('offer') ? 'fixed' : ''}" data-fix="offer" aria-label="Check discount" ${fixed('offer') ? 'disabled' : ''}>Your cruise extras are up to ${fixed('offer') ? '50' : '70'}% off<span>${fixed('offer') ? '✓ Matches the brief' : 'Check offer'}</span></button><div class="horizon" aria-hidden="true"><i></i><b></b></div></div>
      <div class="mail-products"><span>SHORE EXCURSIONS<strong>A little further.</strong></span><span>SPECIALTY DINING<strong>A little finer.</strong></span></div>
      <button class="mail-cta proof-target ${fixed('link') ? 'fixed' : ''}" data-fix="link" aria-label="Test booking link" ${fixed('link') ? 'disabled' : ''}>${fixed('link') ? '✓ Booking link repaired' : 'Test “Explore your extras”'}<span>${fixed('link') ? 'Destination responds successfully' : 'Run a link check'}</span></button></div>`;
  }
  function preview() {
    return `<div class="mail-preview"><div class="mail-brand">HORIZON / CRUISE CLUB <span>Live preview</span></div><div class="mail-hero"><span class="mail-kicker">YOUR NEXT GREAT ESCAPE</span><h4>Hi ${profile.name},<br>make it your voyage.</h4><p>Your cruise extras are up to 50% off.</p><div class="horizon" aria-hidden="true"><i></i><b></b></div></div>
      ${state.personal.credit ? '<div class="credit-banner">Your $75 onboard credit is ready to use.</div>' : ''}
      <div class="mail-products"><span>SHORE EXCURSIONS<strong>A little further.</strong></span><span>SPECIALTY DINING<strong>A little finer.</strong></span></div>
      ${state.personal.card ? '<div class="card-offer">Apply for the Horizon card <b>Earn welcome points</b></div>' : ''}
      <div class="mail-cta">Explore your extras</div></div>`;
  }
  function task() {
    if (state.step === 0) return `<div class="mission-layout audience-layout"><div><p class="mission-lead">A cruise-extras campaign is ready. Who should receive it?</p><div class="brief"><b>THE BRIEF</b><p>Guests must have a booked cruise, have marketing consent, and not have purchased their extras yet.</p></div>
      <div class="audience-choices" role="group" aria-label="Choose a campaign audience">${[
        ['everyone', 'Everyone in the database', 'A bigger list means more opportunities.'],
        ['booked', 'Everyone with a booked cruise', 'They all have an upcoming trip.'],
        ['eligible', 'Booked, opted in, no extras yet', 'Relevant offer. Eligible audience.'],
      ].map(([id, title, desc]) => `<button class="choice ${state.audience === id ? 'selected' : ''}" data-audience="${id}" aria-pressed="${state.audience === id}" ${completed() ? 'disabled' : ''}><span class="radio-mark" aria-hidden="true"></span><span><b>${title}</b><small>${desc}</small></span></button>`).join('')}</div>
      <button class="btn solid mission-check" data-check="audience" ${!state.audience || completed() ? 'disabled' : ''}>${completed() ? 'Audience approved' : 'Check this audience'}</button></div>
      <div class="guest-board"><div class="board-heading"><b>AUDIENCE PREVIEW</b><span>4 fictional guests</span></div>${guests.map(g => `<div class="guest ${completed() && eligible(g) ? 'included' : ''}"><span class="avatar">${g.name[0]}</span><div><b>${g.name}</b><small>${g.booked ? 'Cruise booked' : 'No cruise booked'} · ${g.bought ? 'Extras purchased' : 'No extras purchased'}</small><small>${g.consent ? 'Marketing consent' : 'No marketing consent'}</small></div>${completed() ? `<span class="guest-result">${eligible(g) ? '✓ Include' : 'Exclude'}</span>` : ''}</div>`).join('')}<p class="board-note">${completed() ? 'Only Ana meets every rule. A useful message starts with a relevant audience.' : 'Choose a segment to see who makes the send.'}</p></div></div>`;
    if (state.step === 1) return `<div class="mission-layout"><div><p class="mission-lead">Ana is in. Make the email fit her.</p><div class="brief"><b>GUEST PROFILE</b><p>Ana already has the Horizon card and has <strong>$75 onboard credit</strong>.</p><b>CAMPAIGN RULES</b><p>Promote the card only to non-cardholders. Show the credit banner at $50 or more.</p></div><div class="personal-controls">
      <label><span><b>Promote the card</b><small>Invite Ana to apply for a new card</small></span><input type="checkbox" data-toggle="card" ${state.personal.card ? 'checked' : ''} ${completed() ? 'disabled' : ''}><span class="switch" aria-hidden="true"></span></label>
      <label><span><b>Show onboard credit</b><small>Let Ana know she has $75 to use</small></span><input type="checkbox" data-toggle="credit" ${state.personal.credit ? 'checked' : ''} ${completed() ? 'disabled' : ''}><span class="switch" aria-hidden="true"></span></label></div><p class="micro">Change the switches. The email updates immediately.</p><button class="btn solid mission-check" data-check="personal" ${completed() ? 'disabled' : ''}>${completed() ? 'Personalization approved' : 'Check this version'}</button></div>${preview()}</div>`;
    return `<div class="mission-layout"><div><p class="mission-lead">Test an edge case before launch.</p><div class="brief"><b>TEST PROFILE: FIRST NAME MISSING</b><p>No first name? Use <strong>“Hi there,”</strong>.<br>The offer is <strong>up to 50% off</strong>.<br>The booking link must open successfully.</p></div><p>This test version checks what happens when a name is missing. Compare it with the approved rules and check all three fields.</p><div class="qa-checks">${[['name', 'Greeting fallback'], ['offer', 'Approved offer'], ['link', 'Working booking link']].map(([id, label]) => `<div class="${state.fixed.includes(id) ? 'passed' : ''}"><span>${state.fixed.includes(id) ? '✓' : '○'}</span>${label}<small>${state.fixed.includes(id) ? 'Fixed' : 'To check'}</small></div>`).join('')}</div><p class="micro">${state.fixed.length}/3 checks passed. No timer. Nothing is sent to real customers.</p></div>${proofCard()}</div>`;
  }
  function render(focus = false) {
    const [headline, detail, skills] = evidence[state.step];
    root.innerHTML = `<button class="x" data-close aria-label="Pause mission and return to room">✕</button><div class="mission-topline"><span class="eyebrow">LAUNCH NIGHT <span class="fiction-label">A fictional mission. Real skills.</span></span><span class="step-counter">${state.step + 1} / 3</span></div>
      <ol class="mission-progress" aria-label="Mission progress">${names.map((name, i) => `<li ${i === state.step ? 'aria-current="step"' : ''} class="${i < state.step || state.completed.includes(['audience', 'personal', 'qa'][i]) ? 'complete' : ''}"><span>${state.completed.includes(['audience', 'personal', 'qa'][i]) ? '✓' : i + 1}</span>${name}</li>`).join('')}</ol>
      <h3 id="mission-title" tabindex="-1">${titles[state.step]}<span>.</span></h3>${task()}
      <div class="mission-feedback ${positive ? 'positive' : ''}" role="status" aria-live="polite">${feedback}</div>
      ${completed() ? `<aside class="evidence"><img src="../assets/img/gabrielly-balao.jpg" alt="" width="48" height="48"><div><small>HOW THIS CONNECTS TO MY WORK</small><h4>${headline}</h4><p>${detail}</p><span>${skills}</span></div></aside>` : ''}
      <footer class="mission-footer"><div class="mission-exits"><button class="text-button" data-close>Explore my portfolio</button><a href="../assets/Gabrielly_Balao_CV.pdf">CV</a><a href="mailto:gabr.oliveira@icloud.com">Contact</a></div><span>${completed() ? 'Ready for the next step.' : 'A fictional campaign. Your choices make it work.'}</span>${completed() ? `<button class="btn solid" data-next>${state.step < 2 ? 'Next: ' + names[state.step + 1] : 'Schedule the launch'}</button>` : ''}</footer>`;
    if (focus) root.querySelector('#mission-title').focus({ preventScroll: true });
  }
  root.addEventListener('change', e => {
    const key = e.target.dataset.toggle;
    if (!key || completed()) return;
    state.personal[key] = e.target.checked; feedback = '';
    render(); root.querySelector(`[data-toggle="${key}"]`).focus({ preventScroll: true });
  });
  root.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.audience) { state.audience = b.dataset.audience; feedback = ''; render(); root.querySelector(`[data-audience="${state.audience}"]`).focus({ preventScroll: true }); return; }
    if (b.dataset.check === 'audience') {
      const ok = checkAudience(state);
      announce(ok ? 'Exactly. Ana is eligible; the others fail at least one rule.' : state.audience === 'everyone' ? 'That includes people without a trip or marketing consent. Use all three conditions in the brief.' : 'A booking alone is not enough. Check consent and whether they already bought the extras.', ok);
    } else if (b.dataset.check === 'personal') {
      const ok = checkPersonal(state);
      announce(ok ? 'Relevant, not repetitive. Keep Ana’s credit banner and remove the card offer.' : 'Ana already has the card, so she does not need an acquisition offer. Her $75 credit qualifies for the banner.', ok);
    } else if (b.dataset.fix) {
      if (!fixProof(state, b.dataset.fix)) return;
      announce({ name: 'Blank greeting caught. The fallback now says “Hi there,”.', offer: 'Offer mismatch caught. 70% is corrected to the approved 50%.', link: 'Link check found a 404. The booking destination is now repaired.' }[b.dataset.fix], true);
    } else if (b.hasAttribute('data-next')) {
      if (!completed()) return;
      if (state.step === 2) { if (!beginLaunch(state)) return; b.disabled = true; onLaunch(); return; }
      state.step++; feedback = ''; positive = false; render(true); root.scrollTop = 0; return;
    } else return;
    onProgress(state.completed.length); render();
    const next = completed() ? root.querySelector('[data-next]') : root.querySelector(b.dataset.fix ? '.proof-target:not(:disabled)' : `[data-check="${b.dataset.check}"]`);
    if (completed()) next?.focus();
    else { root.querySelector('.mission-feedback')?.scrollIntoView({ block: 'nearest' }); next?.focus({ preventScroll: true }); }
  });
  render();
  return { open() { render(true); }, ready: () => canLaunch(state) };
}
