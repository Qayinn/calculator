# Calculator

A small, self-contained JavaScript calculator (HTML/CSS/JS).

## Files

- `index.html` — the app shell and UI
- `style.css` — styles
- `script.js` — calculator logic and keyboard support

## Run

Open `index.html` in your browser. In PowerShell:

```powershell
cd "C:\Users\user\Desktop\Personal builds\Calculator"
Start-Process index.html
```

Or serve via a tiny HTTP server (recommended when testing fetches):

```powershell
cd "C:\Users\user\Desktop\Personal builds\Calculator"
python -m http.server 8000
# then open http://localhost:8000 in your browser
```

## Features

- Basic arithmetic (+ - * /)
- Parentheses and decimal support
- Clear and backspace
- Keyboard support (digits, operators, Enter, Backspace, Escape)
- Simple input validation before evaluation
 - Calculation history persisted in `localStorage` (click an entry to reuse it, or press "Clear" to remove)

### Scientific functions

- Toggle the scientific panel with the `Sci` button (top-right of the calculator).
- Supported functions: `sin(x)`, `cos(x)`, `tan(x)`, `sqrt(x)`, `abs(x)`, `ln(x)` (natural log), `log(x)` (base-10), `exp(x)` and exponentiation with `^` (e.g. `2^3`).
- Constants: `pi` and `e` (press the π or e buttons).
- Click a scientific button to insert the corresponding token (they insert `sin(`, `sqrt(`, `^`, etc.).

The calculator converts these tokens to `Math.*` calls before evaluating (for example `sin(0)` becomes `Math.sin(0)`).

## Next ideas

- Add history log
- Add scientific functions (sin, cos, pow)
- Add theming (dark/light)

If you want any of these, tell me which and I'll add them.