import test from 'node:test';
import assert from 'node:assert/strict';
import { campaign, compile, proof, validate } from './model.mjs';

test('each sample brief creates four independent sends with a final countdown', () => {
  for (const coastal of [true, false]) {
    const sends = campaign(coastal);
    assert.equal(new Set(sends.map(s => s.date)).size, 4);
    assert.deepEqual(sends.map(s => s.clock), [false,false,false,true]);
    sends[0].discount = 78;
    assert.notEqual(sends[1].discount, 78);
    assert.deepEqual(sends.slice(1),campaign(coastal).slice(1));
  }
});

test('regional artwork overrides the default only when configured', () => {
  const [c] = campaign();
  assert.equal(proof(c, true, false).art,'coast');
  assert.equal(proof(c, false, false).art,'peaks');
  assert.match(compile(c), /TravelRegion/);
  c.island = '';
  assert.equal(proof(c, true, false).art,'peaks');
  assert.doesNotMatch(compile(c), /TravelRegion/);
});

test('guests who already booked see the itinerary without the offer or timer', () => {
  const final = campaign()[3];
  const guest = proof(final,true,false);
  const booked = proof(final,true,true);
  assert.equal(guest.clock,true);
  assert.equal(booked.clock,false);
  assert.equal(booked.cta,'View itinerary');
  assert.doesNotMatch(booked.offer,/%/);
  const [yes,no] = compile(final).split('\nELSE\n');
  assert.match(yes, /SET @showTimer = 0/);
  assert.match(no, /SET @showTimer = 1/);
});

test('generation is deterministic and mirrors the preview for both briefs', () => {
  for (const c of [...campaign(), ...campaign(true)]) {
    const code = compile(c);
    assert.equal(code, compile({...c}));
    for (const booked of [false,true]) for (const island of [false,true]) {
      const variant = proof(c,island,booked);
      for (const text of [variant.art+'.svg',variant.title,variant.offer,variant.cta,c.date,c.size])
        assert.ok(code.includes(text),text);
    }
  }
});

test('invalid dates, discounts and unsupported headline characters stop generation', () => {
  for (const [field,values] of Object.entries({
    date:['2027-02-29','','2030-13-02'], discount:[NaN,0,91,2.5], title:[' ','"','%%','<','x'.repeat(37)]
  })) for (const value of values) {
    const c = {...campaign()[0], [field]:value};
    assert.equal(validate(c)[0],field);
    assert.throws(() => compile(c));
  }
});
