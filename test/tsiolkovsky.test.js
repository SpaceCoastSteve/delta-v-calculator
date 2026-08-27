'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  STANDARD_GRAVITY,
  deltaV,
  exhaustVelocityFromIsp,
  deltaVFromIsp,
} = require('../js/tsiolkovsky.js');

const LN_2 = 0.6931471805599453;
const LN_10 = 2.302585092994046;

function assertClose(actual, expected, epsilon = 1e-12) {
  assert.ok(
    Number.isFinite(actual),
    `expected a finite number, got ${actual}`,
  );
  assert.ok(
    Math.abs(actual - expected) <= epsilon,
    `expected ${actual} to be within ${epsilon} of ${expected}`,
  );
}

describe('Tsiolkovsky deltaV', () => {
  it('returns ve when the mass ratio is e', () => {
    const ve = 3000;
    const dryMass = 1000;
    const wetMass = dryMass * Math.E;
    assertClose(deltaV(wetMass, dryMass, ve), ve);
  });

  it('matches a mass-ratio-of-2 identity', () => {
    assertClose(deltaV(2000, 1000, 2500), 2500 * LN_2);
  });

  it('matches a mass-ratio-of-10 identity', () => {
    assertClose(deltaV(10000, 1000, 3000), 3000 * LN_10);
  });

  it('returns 0 when wet and dry mass are equal', () => {
    assert.equal(deltaV(5000, 5000, 3100), 0);
  });

  it('returns 0 when exhaust velocity is 0', () => {
    assert.equal(deltaV(8000, 2000, 0), 0);
  });

  it('is unit-agnostic for consistent mass units', () => {
    const fromKilograms = deltaV(4000, 1000, 2800);
    const fromTonnes = deltaV(4, 1, 2800);
    assertClose(fromKilograms, fromTonnes);
  });

  it('rejects non-finite or non-numeric inputs', () => {
    assert.throws(() => deltaV(NaN, 1, 1), TypeError);
    assert.throws(() => deltaV(2, Infinity, 1), TypeError);
    assert.throws(() => deltaV(2, 1, '3000'), TypeError);
  });

  it('rejects non-positive masses', () => {
    assert.throws(() => deltaV(0, 1, 1), RangeError);
    assert.throws(() => deltaV(2, 0, 1), RangeError);
    assert.throws(() => deltaV(-2, 1, 1), RangeError);
    assert.throws(() => deltaV(2, -1, 1), RangeError);
  });

  it('rejects a dry mass larger than the wet mass', () => {
    assert.throws(() => deltaV(1000, 1500, 3000), /wetMass/);
  });

  it('rejects a negative exhaust velocity', () => {
    assert.throws(() => deltaV(2000, 1000, -1), RangeError);
  });
});

describe('exhaustVelocityFromIsp', () => {
  it('uses standard gravity by default', () => {
    assert.equal(STANDARD_GRAVITY, 9.80665);
    assertClose(exhaustVelocityFromIsp(300), 300 * 9.80665);
  });

  it('accepts an explicit g0', () => {
    assertClose(exhaustVelocityFromIsp(250, 10), 2500);
  });

  it('rejects invalid Isp or g0', () => {
    assert.throws(() => exhaustVelocityFromIsp(-1), RangeError);
    assert.throws(() => exhaustVelocityFromIsp(300, 0), RangeError);
    assert.throws(() => exhaustVelocityFromIsp(NaN), TypeError);
  });
});

describe('deltaVFromIsp', () => {
  it('is equivalent to converting Isp then calling deltaV', () => {
    const wetMass = 540000;
    const dryMass = 25000;
    const isp = 348;
    const expected = deltaV(wetMass, dryMass, exhaustVelocityFromIsp(isp));
    assertClose(deltaVFromIsp(wetMass, dryMass, isp), expected);
  });
});
