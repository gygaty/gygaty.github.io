import { campaign, proof, compile, validate } from './model.mjs';

const el = id => document.getElementById(id);
const buttons = id => [...el(id).querySelectorAll('button')];
const press = (node, on) => node.setAttribute('aria-pressed', String(on));
const fields = ['title','discount','size','date','clock','island'];
const current = () => sends[el('drop').selectedIndex];
let sends, showingCode = false;
let lastIssue;
let countdown;

function showTimer(visible) {
  const timer = el('timer');
  if (visible === !timer.hidden) return;
  timer.hidden = !visible;
  clearInterval(countdown);
  if (!visible) return;
  // Relative example only. No live campaign clock is queried.
  const ends = Date.now() + (6 * 3600 + 42 * 60 + 18) * 1000;
  const tick = () => {
    const seconds = Math.max(0, Math.ceil((ends - Date.now()) / 1000));
    timer.querySelector('b').textContent = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
      .map(n => String(n).padStart(2,'0')).join(' : ');
    if (!seconds) clearInterval(countdown);
  };
  tick();
  countdown = setInterval(tick, 1000);
}
const formatDay = date => new Date(date + 'T12:00:00Z').toLocaleDateString('en-GB',
  { day:'numeric', month:'short', year:'numeric', timeZone:'UTC' });

function populate() {
  const c = current();
  for (const key of fields) el(key)[key === 'clock' ? 'checked' : 'value'] = c[key];
  render();
}

function highlight(source) {
  // Keep editable content as text, including strings that look like code.
  const parts = source.split(/("[^"]*"|@\w+|\b(?:VAR|SET|IF|THEN|ELSE|ENDIF|AttributeValue)\b)/g);
  el('code').replaceChildren(...parts.map((value, i) => {
    if (i % 2 === 0) return value;
    const token = document.createElement(value.startsWith('"') ? 'i' : value.startsWith('@') ? 'span' : 'b');
    token.textContent = value;
    return token;
  }));
}

function render() {
  const c = current();
  buttons('art').forEach(b => press(b,b.dataset.art === c.art));
  el('status').textContent = '';
  if (lastIssue) el(lastIssue[0]).removeAttribute('aria-invalid');
  lastIssue = validate(c);
  el('error').hidden = !lastIssue;
  el('drop').disabled = !!lastIssue;
  el('copy').disabled = !!lastIssue;
  el('generate').disabled = !!lastIssue;
  el('codeBtn').disabled = !!lastIssue;
  if (lastIssue) {
    el(lastIssue[0]).setAttribute('aria-invalid','true');
    el('error').textContent = lastIssue[1];
    el('code').textContent = 'Fix the highlighted field to generate code.';
    el('logic').textContent = 'Showing the last valid preview. ' + lastIssue[1];
    return;
  }
  const island = el('region').selectedIndex === 1;
  const booked = el('guest').selectedIndex === 1;
  const view = proof(c,island,booked);
  el('mail').classList.toggle('compact', c.size === 'Compact');
  el('scenery').src = view.art + '.svg';
  el('stamp').textContent = formatDay(c.date);
  el('eyebrow').textContent = booked ? 'Booking confirmed' : 'Limited time';
  for (const id of ['offer','cta']) el(id).textContent = view[id];
  el('headline').textContent = view.title;
  showTimer(view.clock);
  el('logic').textContent = [
    'Send ' + (el('drop').selectedIndex + 1) + ' of 4.',
    island && c.island ? 'Island artwork override.' : 'Default artwork.',
    booked ? 'Existing booking hides the offer and timer.' : view.clock ? 'Sample countdown visible.' : 'Countdown off.'
  ].join(' ');
  if (showingCode) highlight(compile(c));
}

function showOutput(code) {
  showingCode = code;
  el('preview').hidden = el('devices').hidden = code;
  el('codeView').hidden = el('copy').hidden = !code;
  press(el('previewBtn'), !code);
  press(el('codeBtn'), code);
  render();
}

function setDevice(isMobile) {
  el('mail').classList.toggle('mobile',isMobile);
  buttons('devices').forEach((b,i) => press(b,Boolean(i) === isMobile));
}

function mode(assisted) {
  el('assist').hidden = !assisted;
  buttons('modes').forEach(b => press(b, (b.dataset.mode === 'assisted') === assisted));
}

function brief() {
  el('swatch').src = el('brief').selectedIndex ? 'coast.svg' : 'peaks.svg';
  el('briefText').textContent = el('brief').selectedIndex
    ? 'Use coastal artwork throughout, 25% off and compact type. Add a timer on the last send.'
    : 'Offer 35% off with large type. Use mountain artwork, except for island guests. Add a timer on the last send.';
}

function reset() {
  sends = campaign();
  for (const id of ['drop','region','guest','brief']) el(id).selectedIndex = 0;
  document.querySelector('details').open = false;
  setDevice(false);
  mode(false);
  brief();
  populate();
  showOutput(false);
}

for (let i=1; i<=4; i++) el('drop').add(new Option('Send ' + i, String(i)));
el('drop').onchange = populate;
el('region').onchange = el('guest').onchange = render;
for (const key of fields) el(key).oninput = event => {
  const field = event.target;
  current()[key] = key === 'clock' ? field.checked : key === 'discount' ? field.valueAsNumber : field.value;
  render();
};
buttons('art').forEach(b => b.onclick = () => { current().art = b.dataset.art; render(); });
buttons('devices').forEach((b,i) => b.onclick = () => setDevice(Boolean(i)));
buttons('modes').forEach(b => b.onclick = () => mode(b.dataset.mode === 'assisted'));
el('brief').onchange = brief;
el('apply').onclick = () => {
  sends = campaign(Boolean(el('brief').selectedIndex));
  populate();
  showOutput(false);
  el('status').textContent = 'Brief applied to all four sends. Review the settings.';
};
el('reset').onclick = reset;
el('jump').onclick = () => {
  showOutput(false);
  el('previewBtn').focus({preventScroll:true});
  el('output').scrollIntoView();
};
el('previewBtn').onclick = () => showOutput(false);
el('codeBtn').onclick = () => showOutput(true);
el('generate').onclick = () => {
  showOutput(true);
  el('codeBtn').focus({preventScroll:true});
  el('output').scrollIntoView({block:'nearest'});
};
el('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(el('code').textContent);
    el('status').textContent = 'AMPscript copied.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(el('code'));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    el('status').textContent = 'Code selected. Use your device’s Copy command.';
  }
};

const steps = [
  ['Figma','Read the brief','I check the campaign dates, artwork and mobile layouts in the design. If the creative and schedule disagree, I flag the conflict before building.'],
  ['Claude','Prepare the settings','Claude reads the design and fills a new copy of the updater. I can review or change the settings just as I would in manual mode.'],
  ['Playwright','Run the generator','Claude runs the form in a headless browser with Playwright. The same JavaScript rules turn the same inputs into the same AMPscript on each run.'],
  ['SFMC','Assemble each send','The generated block goes into a copy of the master template for each send. I preview different customer profiles in Salesforce Marketing Cloud.'],
  ['Litmus','Check the proofs','Test sends go to Litmus for rendering checks. I review the layouts and conditional content, correct the inputs where needed and repeat the checks.'],
  ['Jira','Hand off for review','Once proofs are ready, the workflow notifies reviewers in Jira. People review the campaign before release.']
];
function step(i) {
  buttons('steps').forEach((b,j) => press(b,i === j));
  el('stepTitle').textContent = steps[i][1];
  el('stepBody').textContent = steps[i][2];
  el('next').textContent = i === steps.length - 1 ? 'Start again ↺' : 'Next step →';
  el('next').onclick = () => step((i + 1) % steps.length);
}
steps.forEach(([name],i) => {
  const button = document.createElement('button');
  button.textContent = name;
  button.dataset.step = '0' + (i+1);
  button.onclick = () => step(i);
  el('steps').append(button);
});
step(0);
reset();
