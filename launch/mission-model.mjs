// Fictional campaign rules. Kept independent of rendering so the launch gates can be tested.
export const guests = [
  { name: 'Ana', booked: true, bought: false, consent: true },
  { name: 'Luis', booked: true, bought: true, consent: true },
  { name: 'Mia', booked: false, bought: false, consent: true },
  { name: 'Sam', booked: true, bought: false, consent: false },
];
export const eligible = guest => guest.booked && !guest.bought && guest.consent;
export const personalRules = guest => ({ card: !guest.holder, credit: guest.credit >= 50 });
export const profile = { name: 'Ana', holder: true, credit: 75 };
export function createMission() {
  return { step: 0, audience: null, personal: { card: true, credit: false }, fixed: [], completed: [], launched: false };
}
export function canLaunch(state) {
  return ['audience', 'personal', 'qa'].every(key => state.completed.includes(key));
}
export function beginLaunch(state) {
  if (!canLaunch(state) || state.launched) return false;
  state.launched = true;
  return true;
}
export function checkAudience(state) {
  if (state.audience !== 'eligible') return false;
  if (!state.completed.includes('audience')) state.completed.push('audience');
  return true;
}
export function checkPersonal(state) {
  const rules = personalRules(profile);
  if (state.personal.card !== rules.card || state.personal.credit !== rules.credit) return false;
  if (!state.completed.includes('personal')) state.completed.push('personal');
  return true;
}
export function fixProof(state, key) {
  if (!['name', 'offer', 'link'].includes(key)) return false;
  if (!state.fixed.includes(key)) state.fixed.push(key);
  if (state.fixed.length === 3 && !state.completed.includes('qa')) state.completed.push('qa');
  return true;
}
