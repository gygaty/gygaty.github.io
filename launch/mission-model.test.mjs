import test from 'node:test';
import assert from 'node:assert/strict';
import { createMission, guests, eligible, personalRules, checkAudience, checkPersonal, fixProof, canLaunch, beginLaunch } from './mission-model.mjs';

test('the audience includes only consented, booked guests who have not bought extras', () => {
  assert.deepEqual(guests.filter(eligible).map(g => g.name), ['Ana']);
  for (const booked of [false, true]) for (const bought of [false, true]) for (const consent of [false, true]) {
    assert.equal(eligible({ booked, bought, consent }), booked && !bought && consent);
  }
});
test('credit threshold is inclusive and cardholder status independently suppresses the offer', () => {
  for (const holder of [false, true]) for (const credit of [0, 49, 50, 75]) {
    assert.deepEqual(personalRules({ holder, credit }), { card: !holder, credit: credit >= 50 });
  }
});
test('incorrect audience and incomplete personalization cannot advance mission progress', () => {
  const state = createMission();
  for (const audience of [null, 'everyone', 'booked']) { state.audience = audience; assert.equal(checkAudience(state), false); }
  for (const personal of [{ card: true, credit: false }, { card: true, credit: true }, { card: false, credit: false }]) {
    state.personal = personal; assert.equal(checkPersonal(state), false);
  }
  assert.deepEqual(state.completed, []);
  assert.equal(beginLaunch(state), false);
});
test('all three independent checks are required and duplicate fixes never inflate progress', () => {
  const state = createMission();
  state.audience = 'eligible'; assert.equal(checkAudience(state), true); checkAudience(state);
  state.personal = { card: false, credit: true }; assert.equal(checkPersonal(state), true); checkPersonal(state);
  assert.equal(fixProof(state, 'unknown'), false);
  for (const key of ['name', 'offer']) { fixProof(state, key); fixProof(state, key); }
  assert.equal(canLaunch(state), false);
  fixProof(state, 'link'); fixProof(state, 'link');
  assert.deepEqual(state.completed, ['audience', 'personal', 'qa']);
  assert.equal(canLaunch(state), true);
  assert.equal(beginLaunch(state), true);
  assert.equal(beginLaunch(state), false);
});
test('a new mission never inherits another visitor’s progress', () => {
  const first = createMission(); first.completed.push('audience'); first.fixed.push('name');
  assert.deepEqual(createMission().completed, []);
  assert.deepEqual(createMission().fixed, []);
});
