# delta-v-calculator

Simple web app to calculate rocket delta-v using the Tsiolkovsky equation.

## Formula

Ideal (no gravity, drag, or steering losses):

```
Δv = ve · ln(m0 / mf)
```

- `m0` is wet (initial) mass
- `mf` is dry (final) mass
- `ve` is effective exhaust velocity

If you have specific impulse in seconds instead of exhaust velocity:

```
ve = Isp · g0
```

`g0` is standard gravity, **9.80665 m/s²**. The calculator does not change this constant.

Mass units cancel, so kilograms or tonnes both work as long as wet and dry mass use the same unit. Exhaust velocity and the resulting Δv share units (m/s in the form).

## Usage

Open `index.html` in a browser, or serve the folder:

```bash
npm start
```

Then visit http://localhost:8080

Enter wet mass, dry mass, and either exhaust velocity or specific impulse, then calculate.

## Tests

The core equation lives in `js/tsiolkovsky.js` and is covered by Node's built-in test runner (no extra framework):

```bash
npm test
```
