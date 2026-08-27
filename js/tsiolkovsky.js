'use strict';

/**
 * Standard gravitational acceleration used to convert specific impulse
 * (seconds) into effective exhaust velocity (m/s).
 *
 * This is the conventional 9.80665 m/s² value (standard gravity), not a
 * local surface-g measurement.
 */
const STANDARD_GRAVITY = 9.80665;

function assertFiniteNumber(name, value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new TypeError(`${name} must be a finite number`);
  }
}

/**
 * Tsiolkovsky rocket equation:
 *   Δv = ve * ln(m0 / mf)
 *
 * Masses may use any consistent unit. The returned delta-v uses the same
 * length/time units as `exhaustVelocity`.
 *
 * @param {number} wetMass Initial (wet) mass m0; must be > 0 and >= dryMass
 * @param {number} dryMass Final (dry) mass mf; must be > 0
 * @param {number} exhaustVelocity Effective exhaust velocity ve; must be >= 0
 * @returns {number} Delta-v
 */
function deltaV(wetMass, dryMass, exhaustVelocity) {
  assertFiniteNumber('wetMass', wetMass);
  assertFiniteNumber('dryMass', dryMass);
  assertFiniteNumber('exhaustVelocity', exhaustVelocity);

  if (wetMass <= 0) {
    throw new RangeError('wetMass must be greater than 0');
  }
  if (dryMass <= 0) {
    throw new RangeError('dryMass must be greater than 0');
  }
  if (wetMass < dryMass) {
    throw new RangeError('wetMass must be greater than or equal to dryMass');
  }
  if (exhaustVelocity < 0) {
    throw new RangeError('exhaustVelocity must be greater than or equal to 0');
  }

  return exhaustVelocity * Math.log(wetMass / dryMass);
}

/**
 * Convert specific impulse in seconds to effective exhaust velocity:
 *   ve = Isp * g0
 *
 * @param {number} specificImpulse Specific impulse in seconds; must be >= 0
 * @param {number} [g0=STANDARD_GRAVITY] Gravitational acceleration (m/s²)
 * @returns {number} Exhaust velocity in m/s when g0 is in m/s²
 */
function exhaustVelocityFromIsp(specificImpulse, g0 = STANDARD_GRAVITY) {
  assertFiniteNumber('specificImpulse', specificImpulse);
  assertFiniteNumber('g0', g0);

  if (specificImpulse < 0) {
    throw new RangeError('specificImpulse must be greater than or equal to 0');
  }
  if (g0 <= 0) {
    throw new RangeError('g0 must be greater than 0');
  }

  return specificImpulse * g0;
}

/**
 * Convenience wrapper: Δv = (Isp * g0) * ln(m0 / mf)
 */
function deltaVFromIsp(wetMass, dryMass, specificImpulse, g0 = STANDARD_GRAVITY) {
  return deltaV(wetMass, dryMass, exhaustVelocityFromIsp(specificImpulse, g0));
}

const Tsiolkovsky = {
  STANDARD_GRAVITY,
  deltaV,
  exhaustVelocityFromIsp,
  deltaVFromIsp,
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Tsiolkovsky;
}
if (typeof window !== 'undefined') {
  window.Tsiolkovsky = Tsiolkovsky;
}
