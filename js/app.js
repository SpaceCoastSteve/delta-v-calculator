'use strict';

(function () {
  const form = document.getElementById('delta-v-form');
  const resultEl = document.getElementById('result');
  const errorEl = document.getElementById('error');
  const modeInputs = document.querySelectorAll('input[name="propulsion-mode"]');
  const exhaustField = document.getElementById('exhaust-field');
  const ispField = document.getElementById('isp-field');

  if (!form) {
    return;
  }

  function selectedMode() {
    const checked = document.querySelector('input[name="propulsion-mode"]:checked');
    return checked ? checked.value : 've';
  }

  function syncModeFields() {
    const usingIsp = selectedMode() === 'isp';
    exhaustField.hidden = usingIsp;
    ispField.hidden = !usingIsp;
    document.getElementById('exhaust-velocity').required = !usingIsp;
    document.getElementById('specific-impulse').required = usingIsp;
  }

  function parseRequiredNumber(id, label) {
    const raw = document.getElementById(id).value.trim();
    const value = Number(raw);
    if (raw === '' || !Number.isFinite(value)) {
      throw new TypeError(`${label} must be a finite number`);
    }
    return value;
  }

  function formatDeltaV(metersPerSecond) {
    const kilometersPerSecond = metersPerSecond / 1000;
    return `${metersPerSecond.toLocaleString(undefined, {
      maximumFractionDigits: 3,
    })} m/s (${kilometersPerSecond.toLocaleString(undefined, {
      maximumFractionDigits: 4,
    })} km/s)`;
  }

  function showError(message) {
    resultEl.hidden = true;
    errorEl.hidden = false;
    errorEl.textContent = message;
  }

  function showResult(deltaVValue) {
    errorEl.hidden = true;
    resultEl.hidden = false;
    resultEl.querySelector('[data-delta-v]').textContent = formatDeltaV(deltaVValue);
  }

  modeInputs.forEach((input) => {
    input.addEventListener('change', syncModeFields);
  });
  syncModeFields();

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    try {
      const wetMass = parseRequiredNumber('wet-mass', 'Wet mass');
      const dryMass = parseRequiredNumber('dry-mass', 'Dry mass');
      const deltaVValue =
        selectedMode() === 'isp'
          ? window.Tsiolkovsky.deltaVFromIsp(
              wetMass,
              dryMass,
              parseRequiredNumber('specific-impulse', 'Specific impulse'),
            )
          : window.Tsiolkovsky.deltaV(
              wetMass,
              dryMass,
              parseRequiredNumber('exhaust-velocity', 'Exhaust velocity'),
            );
      showResult(deltaVValue);
    } catch (error) {
      showError(error.message);
    }
  });
})();
