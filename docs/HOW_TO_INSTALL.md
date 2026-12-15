# EoSCalc v1.2 — How to open and install

> *Versión en español: [COMO_INSTALAR.md](COMO_INSTALAR.md)*
>
> Note: this document comes from the local working folder (v1.2). Some
> paths, such as `eos-app.html`, belong to that layout; in this repository
> the entry point is `index.html`.

A calculator for cubic equations of state and residual properties (VdW, RK, SRK,
PR, PRSV, PT, PTV, CS-vdW), plus saturation pressure by isofugacity. Every
calculation runs in the browser: there is no server behind it and it works
offline.

**Separation Thermodynamics and Extraction Processes (STEP)**, Department of
Chemical and Bioprocess Engineering, Pontificia Universidad Católica de Chile.
<https://step.ing.puc.cl>

## The app is bilingual

Since version 1.1, the **ES / EN** button in the header switches the language of
the whole interface: labels, tables, phase names, error messages, the formula
panels and the **compound names**. The choice is stored in the browser, so it
only has to be made once.

The **search box accepts either language at all times**, no matter which one the
interface is in: typing *water* or *agua* finds the same compound, and so do
*carbon dioxide* and *dióxido de carbono*. Searching by chemical formula works
too.

All the text lives in a single file, `eos-i18n.js`. New interface text goes
there and nowhere else. Adding a third language only takes one more entry per
line of the dictionary.

## Files

| File | What it is |
|---|---|
| `eos-app.html` | The app: structure and styles |
| `eos-i18n.js` | **ES/EN dictionary, compound names and the language switch** |
| `eos-engine.js` | Cubic solver (Cardano) and root selection |
| `eos-formulas.js` | Expressions for $H^R$, $S^R$, $G^R$ and $\varphi$ |
| `eos-psat.js` | Saturation pressure by isofugacity (Segura-Wisniak) |
| `eos-ui.js` | Interface, tables and formula rendering |
| `manifest.json`, `sw.js` | PWA metadata and offline cache |
| `icon-192.png`, `icon-512.png` | Icons |
| `katex/` | Local KaTeX, so formulas render without internet |
| `LICENSE` | BSD 3-Clause license for the code |
| `build_distribucion.py` | Builds the two distribution packages (see below) |
| `prueba_navegador.py` | Numerical validation cases, with Playwright |
| `prueba_idiomas.py` | Checks both languages and that the numbers do not change |

## Trying it on a computer (quickest)

Double-click **`eos-app.html`**: it opens in the browser and works right away,
language switch included. The only thing a loose file cannot do is register the
service worker, which needs a server.

## Serving it locally

Open a terminal in this folder and run one of:

```bash
python -m http.server 8000      # if Python is available, which is usual
npx serve .                     # if Node is available
```

Then open `http://localhost:8000/eos-app.html`.

## Handing it out to students

`build_distribucion.py` writes the two packages into `dist/`:

```bash
python build_distribucion.py
```

**`dist/eoscalc-web/`** is the folder ready to upload to GitHub Pages or any
static host. It uses `index.html` as the entry point, so the address stays
clean, and ships a `README.md` with the three publishing steps. This is the main
channel: it gives an HTTPS URL, installs as an app on a phone, and works
offline.

**`dist/EoSCalc.html`** is a single self-contained file of about 720 KB, KaTeX
and its fonts included. Download it, double-click, and it works forever, with
nothing to install and nothing to connect to. It is the fallback, and the only
channel that does not depend on anything being published.

## Installing it on a phone

With the app served over HTTPS (GitHub Pages, the STEP site, or your own
computer over wifi):

- **Android (Chrome):** three-dot menu, *Install app*.
- **iPhone (Safari):** share button, *Add to Home Screen*.

It becomes one more icon and works offline after the first visit.

## Updating it

Replace the files and **bump the cache version**, the `CACHE` constant in
`sw.js`, currently `eos-calc-v1.2`. Without that change, anyone who already
installed the app keeps seeing the old one. The convention is that the cache
carries the same number as the app, so there is only one thing to remember.

## Validation

Cases run with Playwright against version 1.1, **in both languages**:

| Case | Expected | Result |
|---|---|---|
| n-Butane at 350 K and 9.46 bar (PR) | $\varphi^V - \varphi^L \approx 0$ | 0.03 % |
| CO₂ at 350 K and 100 bar (PR) | $H^R \approx -4$ kJ/mol | $-4.0159$ kJ/mol (v1.4.0) |
| Water at 500 K and 10 bar (PR) | $\varphi \approx 0.96$ | 0.96232 |
| $P^{sat}$ of n-butane at 350 K (PR) | $\approx 9.46$ bar | 9.46571 bar (v1.4.0) |
| CO₂ at 253.15 K (PR) against CoolProp | within 1 % | $-0.7$ % |
| Cardano: roots (1, 2, 3) | exact | 1.000 · 2.000 · 3.000 |
| The same cases in Spanish | identical numbers | identical |

`prueba_navegador.py` runs the numerical ones; `prueba_idiomas.py` runs both
languages and additionally checks that the search box accepts either name, that
no text is left in the wrong language, and that the choice survives a reload.

## Version history

- **v1.2** — The interface moved to the IIQ2043 course palette on a white
  background, the same one used in the lecture slides: navy #1E3A5F, blue
  #2B7BBA, teal #18A48C and green #62BD7E, with UC red #9B1A1A for error
  messages. If the system is set to dark mode, the app switches on its own to
  a dark version of the same palette. No calculation changed.
- **v1.1** — Bilingual Spanish/English interface with a language switch,
  translated compound names, and a search box that accepts both languages. The
  service worker was repaired: it had been truncated and therefore never
  registered, so offline use and app installation now actually work. Added the
  two distribution packages and the test scripts.
- **v0.1** — First release. Eight equations of state, residual properties and
  saturation pressure by the Segura-Wisniak method.

## Suggested next steps

1. Isothermal $P$-$V$ plot showing the three roots and Maxwell's equal-area
   construction.
2. Side-by-side comparison of several equations of state at the same point.
3. Binary mixtures with mixing rules (vdW1f) and adjustable $k_{ij}$.
4. Vapor-liquid equilibrium for mixtures: bubble, dew and flash.
5. Packaging for the App Store and Play Store with Capacitor.

## License and attribution

The EoSCalc source code is released under the **BSD 3-Clause** license (see
`LICENSE`). It may be used, modified and redistributed, commercially included,
under three conditions: keep the copyright notice, reproduce it in the
documentation of any redistribution, and **do not use the name of the copyright
holder or of the contributors to promote derived products** without written
permission.

**The STEP and Pontificia Universidad Católica de Chile names and logos are not
covered by this license.** A software license grants copyright permissions, not
trademark ones: a derived version may not carry that visual identity or imply
that the university endorses it.

**Third-party software.** Formulas are rendered with **KaTeX**, by Khan Academy
and contributors, under the MIT license. Its text is in `katex/LICENSE` and must
be kept in any redistribution. Critical constants and acentric factors are
literature values (Poling, Prausnitz and O'Connell, 2001; NIST), cited as such.

**If you use it in teaching or in published work**, a citation is appreciated:
R. I. Canales M., *EoSCalc* v1.2, Separation Thermodynamics and Extraction
Processes (STEP), Pontificia Universidad Católica de Chile, 2026. That is an
academic courtesy, not a license obligation.

## Technical notes

- The seven cubic equations of state (VdW, RK, SRK, PR, PRSV, PT, PTV) are
  implemented with their exact analytical expressions for $H^R$, $S^R$, $G^R$
  and $\varphi$.
- **CS-vdW is not cubic**: it combines the Carnahan-Starling repulsive term with
  van der Waals attraction and needs an iterative solution. It is included **for
  teaching purposes**; its parameters are those of standard van der Waals and
  are **not calibrated** for quantitative prediction. The $P^{sat}$ calculation
  does not apply to it either.
- Saturation pressure uses the **Segura and Wisniak (1997)** scheme:
  Newton-Raphson on $\varphi^V - \varphi^L = 0$, with two automatic
  initializations selected by the criterion $\xi \geq \xi_{\min}$, which decides
  whether the zero-pressure liquid root exists. Reference: *Computers & Chemical
  Engineering* **21**(12), 1339-1347 (1997), DOI 10.1016/S0098-1354(97)00016-1.
- Critical constants and acentric factors from Poling, Prausnitz and O'Connell
  (2001) and from NIST.
- $R = 8.314472$ J/(mol·K) throughout.
