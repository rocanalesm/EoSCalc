/* EoSCalc — Internacionalización / Internationalization
   ES por defecto, EN a un clic. Fuente única de todos los textos de la
   interfaz: si se agrega un texto nuevo, va acá y no en el HTML.
   Para agregar otro idioma, basta con una clave más en cada entrada.
*/

var LANG = "es";

try {
  var guardado = localStorage.getItem("eoscalc-lang");
  if (guardado === "es" || guardado === "en") LANG = guardado;
} catch (e) { /* modo privado o storage bloqueado: se queda en es */ }

/* ------------------------------------------------------------------ */
/* Nombres de los compuestos. El buscador acepta cualquiera de los dos, */
/* en cualquier idioma, para que "agua" y "water" encuentren lo mismo.  */
/* ------------------------------------------------------------------ */
var NOMBRES_EN = {
  "Metano": "Methane",
  "Etano": "Ethane",
  "Propano": "Propane",
  "n-Butano": "n-Butane",
  "i-Butano": "i-Butane",
  "n-Pentano": "n-Pentane",
  "n-Hexano": "n-Hexane",
  "n-Heptano": "n-Heptane",
  "n-Octano": "n-Octane",
  "n-Nonano": "n-Nonane",
  "n-Decano": "n-Decane",
  "Etileno": "Ethylene",
  "Propileno": "Propylene",
  "1-Buteno": "1-Butene",
  "Benceno": "Benzene",
  "Tolueno": "Toluene",
  "o-Xileno": "o-Xylene",
  "Metanol": "Methanol",
  "Etanol": "Ethanol",
  "1-Propanol": "1-Propanol",
  "1-Butanol": "1-Butanol",
  "Agua": "Water",
  "Dióxido de carbono": "Carbon dioxide",
  "Monóxido de carbono": "Carbon monoxide",
  "Nitrógeno": "Nitrogen",
  "Oxígeno": "Oxygen",
  "Hidrógeno": "Hydrogen",
  "Helio": "Helium",
  "Argón": "Argon",
  "Amoniaco": "Ammonia",
  "Sulfuro de hidrógeno": "Hydrogen sulfide",
  "Dióxido de azufre": "Sulfur dioxide",
  "R-134a": "R-134a",
  "R-22": "R-22",
  "R-32": "R-32",
  "Acetona": "Acetone",
  "Cloroformo": "Chloroform",
  "Tetracloruro de carbono": "Carbon tetrachloride",
  "Acido acético": "Acetic acid",
  "Ciclohexano": "Cyclohexane"
};

/* Nombre a mostrar según el idioma activo */
function nombreComp(c) {
  if (LANG === "en" && NOMBRES_EN[c.name]) return NOMBRES_EN[c.name];
  return c.name;
}

/* Texto contra el que filtra el buscador: siempre los dos idiomas */
function textoBusqueda(c) {
  var en = NOMBRES_EN[c.name] || "";
  return (c.name + " " + en + " " + c.formula).toLowerCase();
}

/* ------------------------------------------------------------------ */
/* Diccionario                                                         */
/* ------------------------------------------------------------------ */
var I18N = {

  /* --- encabezado y estructura --- */
  "app.subtitle":        ["Ecuaciones de estado · propiedades residuales",
                          "Equations of state · residual properties"],
  "card.eos":            ["Ecuación de estado", "Equation of state"],
  "card.component":      ["Componente", "Component"],
  "card.conditions":     ["Condiciones", "Conditions"],
  "card.results":        ["Resultados", "Results"],
  "card.psat":           ["Presión de saturación (Segura-Wisniak)",
                          "Saturation pressure (Segura-Wisniak)"],

  /* --- controles --- */
  "eos.noncubic":        ["Carnahan-Starling-vdW (no cúbica)",
                          "Carnahan-Starling-vdW (non-cubic)"],
  "tab.db":              ["Base de datos", "Database"],
  "tab.manual":          ["Manual", "Manual"],
  "ph.search":           ["Buscar (ej: metano, agua, CO2)",
                          "Search (e.g. methane, water, CO2)"],
  "ph.substance":        ["Mi sustancia", "My substance"],
  "lbl.name":            ["Nombre (opcional)", "Name (optional)"],
  "lbl.omega":           ["&omega; (factor acéntrico)", "&omega; (acentric factor)"],
  "lbl.temperature":     ["Temperatura", "Temperature"],
  "lbl.pressure":        ["Presión", "Pressure"],
  "lbl.tsat":            ["Temperatura de saturación", "Saturation temperature"],
  "btn.calc":            ["Calcular", "Calculate"],
  "btn.calcsat":         ["Calcular P<sup>sat</sup>", "Calculate P<sup>sat</sup>"],
  "toggle.eos":          ["Ver ecuaciones y parámetros",
                          "Show equations and parameters"],
  "toggle.formulas":     ["Ver fórmulas usadas", "Show formulas used"],
  "toggle.values":       ["Ver parámetros con valores numéricos",
                          "Show parameters with numerical values"],
  "toggle.iterations":   ["Ver iteraciones y método", "Show iterations and method"],
  "psat.blurb":          ["Para una T dada (T &lt; Tc), encuentra P<sup>sat</sup> imponiendo &phi;<sup>V</sup> = &phi;<sup>L</sup>. No aplica a CS-vdW.",
                          "For a given T (T &lt; Tc), finds P<sup>sat</sup> by imposing &phi;<sup>V</sup> = &phi;<sup>L</sup>. Not applicable to CS-vdW."],

  /* --- paneles de ecuaciones --- */
  "panel.eos":           ["Ecuación de estado", "Equation of state"],
  "panel.params":        ["Parámetros y grupos adimensionales",
                          "Parameters and dimensionless groups"],
  "panel.solution":      ["Resolución", "Solution"],
  "panel.cubicZ":        ["Cúbica en Z", "Cubic in Z"],
  "panel.HR":            ["Entalpía residual", "Residual enthalpy"],
  "panel.SR":            ["Entropía residual", "Residual entropy"],
  "panel.GR":            ["Energía de Gibbs residual", "Residual Gibbs energy"],
  "panel.lnphi":         ["Coeficiente de fugacidad", "Fugacity coefficient"],
  "panel.refs":          ["Referencias", "References"],
  "panel.calcfirst":     ["Calcula primero para ver los parámetros con valores numéricos.",
                          "Calculate first to see the parameters with numerical values."],
  "panel.evaluatedAt":   ["Parámetros evaluados a T = ", "Parameters evaluated at T = "],
  "panel.valuesNote":    ["Estos son los valores numéricos calculados con las correlaciones del componente.",
                          "These are the numerical values obtained from the component correlations."],
  "panel.objective":     ["Función objetivo", "Objective function"],
  "panel.initFL0":       ["Inicialización: f<sup>L,0</sup> (Ec. 32 SW)",
                          "Initialization: f<sup>L,0</sup> (Eq. 32 SW)"],
  "panel.initSpin":      ["Inicialización: promedio espinodal (Ec. 27 SW)",
                          "Initialization: spinodal average (Eq. 27 SW)"],
  "panel.trace":         ["Trayectoria de iteración", "Iteration path"],
  "panel.satfirst":      ["Primero calcula P<sup>sat</sup>.",
                          "Calculate P<sup>sat</sup> first."],

  /* --- fases y estabilidad --- */
  "phase.liquid":        ["líquido", "liquid"],
  "phase.vapor":         ["vapor", "vapor"],
  "phase.supercritical": ["supercrítico", "supercritical"],
  "phase.middle":        ["raíz central", "middle root"],
  "phase.root":          ["raíz ", "root "],
  "phase.stableIs":      ["Fase estable: ", "Stable phase: "],
  "phase.equilibrium":   ["Equilibrio L-V (P ≈ P<sup>sat</sup>)",
                          "L-V equilibrium (P ≈ P<sup>sat</sup>)"],
  "stab.title":          ["Comparación de raíces — la fase estable es la de menor &phi; (menor ln&phi;)",
                          "Root comparison — the stable phase is the one with the lower &phi; (lower ln&phi;)"],
  "stab.nonphysical":    [" (no física)", " (non-physical)"],
  "stab.mark":           ["estable", "stable"],
  "stab.coexist":        ["&phi;<sup>L</sup> &asymp; &phi;<sup>V</sup> &rArr; <strong>equilibrio L-V</strong> (P &asymp; P<sup>sat</sup>). Ambas fases coexisten.",
                          "&phi;<sup>L</sup> &asymp; &phi;<sup>V</sup> &rArr; <strong>L-V equilibrium</strong> (P &asymp; P<sup>sat</sup>). Both phases coexist."],
  "stab.concl1":         [" &rArr; <strong>fase estable: ", " &rArr; <strong>stable phase: "],
  "stab.concl2":         ["</strong> (menor energía de Gibbs).",
                          "</strong> (lower Gibbs energy)."],

  /* --- tablas --- */
  "tbl.component":       ["Componente", "Component"],
  "tbl.regime":          ["Régimen", "Regime"],
  "tbl.iterations":      ["Iteraciones", "Iterations"],
  "tbl.method":          ["Método", "Method"],
  "tbl.lowTr":           ["Baja Tr (ξ ≥ ξ_min)", "Low Tr (ξ ≥ ξ_min)"],
  "tbl.highTr":          ["Alta Tr (ξ < ξ_min)", "High Tr (ξ < ξ_min)"],
  "info.allroots":       ["\nRaíces de Z (todas): ", "\nZ roots (all): "],
  "info.morestable":     [" más estable", " more stable"],
  "info.saturation":     ["\nφ_l ≈ φ_v → Saturación.", "\nφ_l ≈ φ_v → Saturation."],

  /* --- mensajes de error --- */
  "err.pickComponent":   ["Selecciona un componente.", "Select a component."],
  "err.tcpc":            ["Tc y Pc deben ser > 0.", "Tc and Pc must be > 0."],
  "err.omega":           ["ω requerido.", "ω required."],
  "err.Tpos":            ["T debe ser > 0.", "T must be > 0."],
  "err.Ppos":            ["P debe ser > 0.", "P must be > 0."],
  "err.noroots":         ["No hay raíces físicas (Z > B).", "No physical roots (Z > B)."],
  "err.disc":            ["Discriminante negativo en u^L,0.",
                          "Negative discriminant in u^L,0."],
  "err.u1":              ["u <= 1; raíz líquida no física.",
                          "u <= 1; non-physical liquid root."],
  "err.tau0":            ["tau0 <= 0; caso no implementado.",
                          "tau0 <= 0; case not implemented."],
  "err.log":             ["Argumento del log negativo en lambda0.",
                          "Negative log argument in lambda0."],
  "err.spinodal":        ["No se encontraron 2 puntos espinodales (T cerca o sobre Tc?).",
                          "Could not find 2 spinodal points (T near or above Tc?)."],
  "err.P0":              ["Presión inicial no positiva.", "Initial pressure is not positive."],
  "err.nrfail":          ["NR no convergió.", "NR did not converge."],
  "err.csvdw":           ["Segura-Wisniak solo aplica a EOS cúbicas. CS-vdW no soportado.",
                          "Segura-Wisniak applies to cubic EOS only. CS-vdW not supported."],
  "err.ptOmegaNeg":      ["Patel-Teja no aplica a este compuesto: con ω negativo sus correlaciones dan ζc > 1/3 (Ωc < 0).",
                          "Patel-Teja does not apply to this compound: with negative ω its correlations give ζc > 1/3 (Ωc < 0)."],
  "err.ptvSinZc":        ["PTV necesita el Zc experimental del compuesto, y este compuesto no lo tiene en la base de datos.",
                          "PTV needs the compound's experimental Zc, which is missing from the database for this compound."],
  "err.aboveTc":         ["T >= Tc. No hay equilibrio L-V.",
                          "T >= Tc. There is no L-V equilibrium."],
  "err.dbsq":            ["d^2/b^2 > 2 — no aplicable.", "d^2/b^2 > 2 — not applicable."],

  /* --- métodos de Psat --- */
  "met.nrFL0":           ["NR desde f^{L,0} (Ecs. 22 + 32 SW)",
                          "NR from f^{L,0} (Eqs. 22 + 32 SW)"],
  "met.asymptote":       ["Asíntota f^{L,0} (NR no convergió)",
                          "f^{L,0} asymptote (NR did not converge)"],
  "met.nrSpin":          ["NR + inicialización espinodal (Ecs. 22, 27 SW)",
                          "NR + spinodal initialization (Eqs. 22, 27 SW)"],

  /* --- notas de las ecuaciones de estado (van en LaTeX) --- */
  "note.vdw":            ["Como\\;a\\;no\\;depende\\;de\\;T,\\;da/dT = 0.",
                          "Since\\;a\\;does\\;not\\;depend\\;on\\;T,\\;da/dT = 0."],
  "note.rk":             ["Para\\;RK:\\;T\\,da/dT = -a(T)/2.",
                          "For\\;RK:\\;T\\,da/dT = -a(T)/2."],
  "note.srk":            ["Donde\\;\\dfrac{da}{dT} = -\\dfrac{a_c\\,m\\,\\sqrt{\\alpha}}{\\sqrt{T\\,T_c}}.",
                          "Where\\;\\dfrac{da}{dT} = -\\dfrac{a_c\\,m\\,\\sqrt{\\alpha}}{\\sqrt{T\\,T_c}}."],
  "note.pr":             ["PR\\;es\\;la\\;EOS\\;c\\acute{u}bica\\;m\\acute{a}s\\;usada\\;en\\;hidrocarburos.",
                          "PR\\;is\\;the\\;most\\;widely\\;used\\;cubic\\;EOS\\;for\\;hydrocarbons."],
  "note.prsv":           ["PRSV\\;mejora\\;PR\\;cerca\\;del\\;cr\\acute{i}tico\\;y\\;sustancias\\;polares.",
                          "PRSV\\;improves\\;PR\\;near\\;the\\;critical\\;point\\;and\\;for\\;polar\\;fluids."],
  "note.pt":             ["d = \\sqrt{b^2 + 6bc + c^2},\\;V_\\alpha = \\tfrac{-(b+c)+d}{2},\\;V_\\beta = \\tfrac{-(b+c)-d}{2}.",
                          "d = \\sqrt{b^2 + 6bc + c^2},\\;V_\\alpha = \\tfrac{-(b+c)+d}{2},\\;V_\\beta = \\tfrac{-(b+c)-d}{2}."],
  "note.ptv":            ["Valderrama\\;(1990)\\;generaliza\\;PT\\;a\\;partir\\;del\\;Z_c\\;experimental.",
                          "Valderrama\\;(1990)\\;generalizes\\;PT\\;from\\;the\\;experimental\\;Z_c."],
  "note.csvdw":          ["Combina\\;CS\\;repulsivo\\;con\\;atracci\\acute{o}n\\;vdW.\\;Educacional.",
                          "Combines\\;the\\;CS\\;repulsive\\;term\\;with\\;vdW\\;attraction.\\;Educational."],

  /* --- referencia de las notas de clase --- */
  "ref.classnotes":      ["Notas Clase 9 — Termodinámica Avanzada (PUC, 2026-1).",
                          "Course notes, Chemical Engineering Thermodynamics (PUC, 2026)."],

  /* --- pestaña PC-SAFT --- */
  "vista.cubicas":       ["EoS cúbicas", "Cubic EoS"],
  "vista.binario":       ["Binario (EoS)", "Binary (EoS)"],
  "bin.lbl.model":       ["Modelo", "Model"],
  "bin.model.note":      ["Los compuestos son los de la pestaña PC-SAFT, incluidos los que agregues.",
                          "The components are those of the PC-SAFT tab, including the ones you add."],
  "bin.model.note.cub":  ["Los compuestos y sus T<sub>c</sub>, P<sub>c</sub> y ω son los de la pestaña EoS cúbicas (Poling, Prausnitz y O'Connell).",
                          "The components and their T<sub>c</sub>, P<sub>c</sub> and ω are those of the Cubic EoS tab (Poling, Prausnitz and O'Connell)."],
  "bin.opt.pcsaft":      ["PC-SAFT (Gross y Sadowski)", "PC-SAFT (Gross and Sadowski)"],
  "bin.opt.cubica":      ["EoS cúbica con regla de mezclado", "Cubic EoS with a mixing rule"],
  "bin.lbl.eos":         ["Ecuación de estado", "Equation of state"],
  "bin.lbl.regla":       ["Regla de mezclado", "Mixing rule"],
  "bin.regla.vdw":       ["van der Waals (kij, lij)", "van der Waals (kij, lij)"],
  "bin.lbl.ge":          ["Modelo de G<sup>E</sup>", "G<sup>E</sup> model"],
  "bin.ge.src":          ["Los modelos y sus parámetros son los de la pestaña Binario (γ).", "The models and their parameters are those of the Binary (γ) tab."],
  "bin.vle.note.cub":    ["Cálculo de punto de burbuja con φ de la cúbica en ambas fases (enfoque φ-φ). No se verifica la separación líquido-líquido, y cerca del punto crítico de la mezcla la curva puede quedar incompleta.",
                          "Bubble-point calculation with the cubic's φ in both phases (φ-φ approach). Liquid-liquid splitting is not checked, and near the mixture critical point the curve may be incomplete."],
  "bin.fit.card":        ["Ajustar parámetros binarios", "Fit binary parameters"],
  "bin.fit.blurb":       ["Usa el par y el modelo elegidos arriba. Con PC-SAFT ajusta k<sub>ij</sub>; con cúbicas, k<sub>ij</sub> (y l<sub>ij</sub>) en vdW, los parámetros de G<sup>E</sup> en HV, MHV1 y MHV2, y ambos en WS. Minimiza el error relativo en P y el absoluto en y<sub>1</sub> de la burbuja en cada T y x<sub>1</sub>; los valores de arriba distintos de cero se usan como partida.",
                          "Uses the pair and model chosen above. With PC-SAFT it fits k<sub>ij</sub>; with cubics, k<sub>ij</sub> (and l<sub>ij</sub>) for vdW, the G<sup>E</sup> parameters for HV, MHV1 and MHV2, and both for WS. It minimizes the relative error in P and the absolute error in y<sub>1</sub> of the bubble point at each T and x<sub>1</sub>; nonzero values above are used as the starting point."],
  "bin.fit.lij":         ["Ajustar también l<sub>ij</sub>", "Also fit l<sub>ij</sub>"],
  "bin.fit.b":           ["Ajustar también la pendiente b de k<sub>ij</sub>", "Also fit the k<sub>ij</sub> slope b"],
  "err.mez.comp":        ["Compuesto sin T<sub>c</sub>, P<sub>c</sub> y ω en la base.", "Component without T<sub>c</sub>, P<sub>c</sub> and ω in the database."],
  "err.mez.eos":         ["Ecuación de estado no disponible.", "Equation of state not available."],
  "err.mez.regla":       ["Regla de mezclado no disponible.", "Mixing rule not available."],
  "err.mez.mhv2":        ["MHV2 no tiene solución para α con estos parámetros.", "MHV2 has no solution for α with these parameters."],
  "pc.card.model":       ["PC-SAFT (Gross y Sadowski)", "PC-SAFT (Gross and Sadowski)"],
  "pc.card.pure":        ["Compuesto puro", "Pure component"],
  "pc.card.vle":         ["Equilibrio líquido-vapor binario", "Binary vapor-liquid equilibrium"],
  "pc.blurb": ["EoS molecular con cadena dura, dispersión, asociación 2B y término dipolar. Incluye los mismos compuestos de la pestaña de EoS cúbicas (salvo H<sub>2</sub> y He, que no tienen parámetros publicados en estas fuentes) y permite agregar otros.",
                          "Molecular EoS with hard-chain, dispersion, 2B association and dipolar terms. It includes the same compounds as the cubic EoS tab (except H<sub>2</sub> and He, which have no published parameters in these sources) and lets you add others."],
  "pc.btn.psat":         ["P<sup>sat</sup> a esta T", "P<sup>sat</sup> at this T"],
  "pc.btn.vle":          ["Calcular diagrama", "Calculate diagram"],
  "pc.lbl.c1":           ["Componente 1", "Component 1"],
  "pc.lbl.c2":           ["Componente 2", "Component 2"],
  "pc.lbl.kijb":         ["Pendiente b [1/K]", "Slope b [1/K]"],
  "pc.kij.fit":          ["k<sub>ij</sub>(T) = a + b (T − 351,15 K), ajustado a datos NIST. Puedes cambiarlo.",
                          "k<sub>ij</sub>(T) = a + b (T − 351.15 K), fitted to NIST data. You can change it."],
  "pc.kij.none":         ["Este par no tiene k<sub>ij</sub> ajustado: se usa 0 (predicción pura). Puedes ingresar uno.",
                          "This pair has no fitted k<sub>ij</sub>: 0 is used (pure prediction). You can enter one."],
  "pc.mode.txy":         ["Isobárico (T-x-y)", "Isobaric (T-x-y)"],
  "pc.mode.pxy":         ["Isotérmico (P-x-y)", "Isothermal (P-x-y)"],
  "pc.tbl.phase":        ["Fase", "Phase"],
  "pc.tbl.dens":         ["Densidad", "Density"],
  "pc.tbl.vm":           ["Volumen molar", "Molar volume"],
  "pc.tbl.eta":          ["Fracción de empaquetamiento η", "Packing fraction η"],
  "pc.tbl.psat":         ["Presión de saturación", "Saturation pressure"],
  "pc.tbl.dhvap":        ["Entalpía de vaporización", "Enthalpy of vaporization"],
  "pc.tbl.params":       ["Parámetros", "Parameters"],
  "pc.tbl.source":       ["Fuente", "Source"],
  "pc.tbl.stable":       ["estable", "stable"],
  "pc.tbl.metastable":   ["metaestable", "metastable"],
  "pc.vle.az":           ["Azeótropo: x<sub>1</sub> = y<sub>1</sub> ≈ ", "Azeotrope: x<sub>1</sub> = y<sub>1</sub> ≈ "],
  "pc.vle.noaz":         ["Sin azeótropo en este diagrama.", "No azeotrope in this diagram."],
  "pc.vle.partial":      ["Algunos puntos no convergieron y se omitieron.", "Some points did not converge and were left out."],
  "pc.vle.liq":          ["burbuja (líquido)", "bubble (liquid)"],
  "pc.vle.vap":          ["rocío (vapor)", "dew (vapor)"],
  "pc.vle.note": ["Cálculo de punto de burbuja con φ de PC-SAFT en ambas fases. No se verifica la separación líquido-líquido: en pares parcialmente miscibles (por ejemplo, hidrocarburos o 1-butanol con agua) la curva puede no ser estable.",
                          "Bubble-point calculation with PC-SAFT φ in both phases. Liquid-liquid splitting is not checked: for partially miscible pairs (for example hydrocarbons or 1-butanol with water) the curve may not be stable."],
  "pc.panel.terms":      ["Contribuciones a la energía de Helmholtz residual", "Contributions to the residual Helmholtz energy"],
  "pc.panel.props":      ["Propiedades residuales", "Residual properties"],
  "pc.panel.mix":        ["Reglas de combinación", "Combining rules"],
  "pc.card.user":        ["Agregar compuestos", "Add components"],
  "pc.user.blurb":       ["Ingresa los parámetros PC-SAFT de otro compuesto. Queda guardado en este dispositivo y aparece en las listas de puro y de binario. La asociación es esquema 2B: deja ε<sup>AB</sup> y κ<sup>AB</sup> vacíos si no se asocia.",
                          "Enter the PC-SAFT parameters of another component. It is saved on this device and appears in the pure and binary lists. Association uses the 2B scheme: leave ε<sup>AB</sup> and κ<sup>AB</sup> empty if it does not associate."],
  "pc.user.name":        ["Nombre", "Name"],
  "pc.user.m":           ["m (segmentos)", "m (segments)"],
  "pc.user.eab":         ["ε<sup>AB</sup>/k [K] (opcional)", "ε<sup>AB</sup>/k [K] (optional)"],
  "pc.user.kab":         ["κ<sup>AB</sup> (opcional)", "κ<sup>AB</sup> (optional)"],
  "pc.user.mu":          ["μ [D] (opcional)", "μ [D] (optional)"],
  "pc.user.add":         ["Agregar", "Add"],
  "pc.user.remove":      ["Quitar", "Remove"],
  "pc.user.none":        ["Todavía no agregas compuestos.", "You have not added any components yet."],
  "pc.user.src":         ["Parámetros ingresados por el usuario.", "User-entered parameters."],
  "pc.panel.dipole":     ["Término dipolar", "Dipolar term"],
  "err.pc.name":         ["Ponle un nombre al compuesto.", "Give the component a name."],
  "err.pc.exists":       ["Ese nombre ya está en la base. Usa otro.", "That name is already in the database. Use another one."],
  "err.pc.params":       ["Revisa los parámetros: M, σ y ε/k deben ser positivos, m ≥ 1, y ε<sup>AB</sup> y κ<sup>AB</sup> van juntos.",
                          "Check the parameters: M, σ and ε/k must be positive, m ≥ 1, and ε<sup>AB</sup> and κ<sup>AB</sup> go together."],
  "fit.card":            ["Ajustar parámetros a datos", "Fit parameters to data"],
  "fit.blurb":           ["Pega datos de presión de vapor y de densidad de líquido (o carga un CSV) y la app ajusta m, σ y ε/k minimizando el error relativo. Se aceptan espacios, tabulaciones, punto y coma o comas como separador; las líneas de encabezado se ignoran.",
                          "Paste vapor-pressure and liquid-density data (or load a CSV) and the app fits m, σ and ε/k by minimizing the relative error. Spaces, tabs, semicolons or commas are accepted as separators; header lines are ignored."],
  "fit.asoc":            ["Asociante (ajustar también ε<sup>AB</sup>/k y κ<sup>AB</sup>, esquema 2B)", "Associating (also fit ε<sup>AB</sup>/k and κ<sup>AB</sup>, 2B scheme)"],
  "fit.punit":           ["Unidad de presión de los datos", "Pressure unit of the data"],
  "fit.tunit":           ["Unidad de temperatura", "Temperature unit"],
  "fit.psat":            ["Presión de vapor: T y P<sup>sat</sup>, una fila por punto", "Vapor pressure: T and P<sup>sat</sup>, one row per point"],
  "fit.dens":            ["Densidad de líquido: T, ρ [kg/m³] y P opcional (si falta, se usa P<sup>sat</sup> del modelo)", "Liquid density: T, ρ [kg/m³] and optional P (if missing, the model P<sup>sat</sup> is used)"],
  "fit.csv":             ["Cargar CSV", "Load CSV"],
  "fit.ini":             ["Valores iniciales (opcional)", "Initial values (optional)"],
  "fit.run":             ["Ajustar", "Fit"],
  "fit.exploring":       ["Buscando punto de partida", "Searching for a starting point"],
  "fit.run.n":           ["Corrida", "Run"],
  "fit.iter":            ["Iteración", "Iteration"],
  "fit.fixed":           ["fijo", "fixed"],
  "fit.note":            ["Nota", "Note"],
  "fit.mlimit":          ["m llegó al mínimo físico (1). Prueba con otros valores iniciales.", "m reached its physical minimum (1). Try other initial values."],
  "fit.save":            ["Guardar como compuesto", "Save as component"],
  "fit.saved":           ["Guardado. Ya aparece en las listas de compuesto puro y de binario.", "Saved. It now appears in the pure and binary lists."],
  "err.fit.M":           ["Ingresa la masa molar.", "Enter the molar mass."],
  "err.fit.pocos":       ["Faltan datos: se necesitan más puntos que parámetros a ajustar.", "Not enough data: you need more points than parameters to fit."],
  "err.fit.inicio":      ["No se encontró un punto de partida en que el modelo converja en todos los datos.", "No starting point was found where the model converges at every data point."],
  "vista.gamma":         ["Binario (γ)", "Binary (γ)"],
  "g.card":              ["Equilibrio binario con coeficientes de actividad", "Binary equilibrium with activity coefficients"],
  "g.blurb":             ["Enfoque γ-φ con vapor ideal: y<sub>i</sub>P = x<sub>i</sub>γ<sub>i</sub>P<sub>i</sub><sup>sat</sup>. P<sup>sat</sup> se calcula por defecto con la ecuación de Antoine y los parámetros del NIST Chemistry WebBook; los compuestos sin esos datos (y los que agregues) usan PC-SAFT, que también se puede elegir para todos. UNIFAC y UNIFAC (Dortmund) usan los parámetros publicados por DDBST.",
                          "γ-φ approach with ideal vapor: y<sub>i</sub>P = x<sub>i</sub>γ<sub>i</sub>P<sub>i</sub><sup>sat</sup>. By default P<sup>sat</sup> comes from the Antoine equation with NIST Chemistry WebBook parameters; compounds without those data (and the ones you add) use PC-SAFT, which you can also choose for all. UNIFAC and UNIFAC (Dortmund) use the parameters published by DDBST."],
  "g.note":              ["No se verifica la separación líquido-líquido: con parámetros que la predicen, la curva de burbuja puede no ser estable.",
                          "Liquid-liquid splitting is not checked: with parameters that predict it, the bubble curve may not be stable."],
  "g.unifac.ok":         ["Los dos compuestos tienen grupos y parámetros de interacción publicados.", "Both components have published groups and interaction parameters."],
  "g.rq.src":            ["desde R y Q de UNIFAC", "from UNIFAC R and Q"],
  "g.v.src":             ["volumen de líquido de PC-SAFT a 298,15 K", "PC-SAFT liquid volume at 298.15 K"],
  "g.psat.lbl":          ["Presión de vapor", "Vapor pressure"],
  "g.psat.antoine":      ["Antoine (NIST WebBook)", "Antoine (NIST WebBook)"],
  "g.psat.pcsaft":       ["PC-SAFT", "PC-SAFT"],
  "g.psat.filas":        ["filas", "rows"],
  "g.psat.sin":          ["el NIST WebBook no tiene parámetros de Antoine de líquido", "the NIST WebBook has no liquid Antoine parameters"],
  "g.psat.ext":          ["Antoine extrapolado fuera de su rango de temperatura para:", "Antoine extrapolated outside its temperature range for:"],
  "g.fit.card":          ["Ajustar parámetros binarios", "Fit binary parameters"],
  "g.fit.blurb":         ["Usa el par y el modelo elegidos arriba. Minimiza el error relativo en P y el error absoluto en y<sub>1</sub> de la burbuja calculada a la T y x<sub>1</sub> de cada punto. Si hay parámetros distintos de cero arriba, se usan como valores iniciales.",
                          "Uses the pair and model chosen above. It minimizes the relative error in P and the absolute error in y<sub>1</sub> of the bubble point computed at each point's T and x<sub>1</sub>. Nonzero parameters above are used as initial values."],
  "g.fit.data":          ["Datos: T, P, x<sub>1</sub> y y<sub>1</sub> (opcional), una fila por punto", "Data: T, P, x<sub>1</sub> and y<sub>1</sub> (optional), one row per point"],
  "g.fit.used":          ["Los parámetros ajustados quedaron cargados arriba para calcular el diagrama.", "The fitted parameters were loaded above to calculate the diagram."],
  "err.act.unifacpar":   ["Falta un parámetro de interacción UNIFAC para este par.", "A UNIFAC interaction parameter is missing for this pair."],
  "err.act.unifac":      ["Este par no se puede representar con los grupos publicados de esta versión de UNIFAC (por ejemplo, gases livianos o refrigerantes).",
                          "This pair cannot be represented with the published groups of this UNIFAC version (for example light gases or refrigerants)."],
  "err.act.rq":          ["UNIQUAC necesita r y q, que se calculan desde los grupos UNIFAC, y este compuesto no los tiene.", "UNIQUAC needs r and q, computed from the UNIFAC groups, and this component has none."],
  "err.act.model":       ["Modelo desconocido.", "Unknown model."],
  "err.act.comp":        ["Elige los dos componentes.", "Pick both components."],
  "err.act.par":         ["Ingresa los parámetros del modelo.", "Enter the model parameters."],
  "err.act.psat":        ["No se pudo calcular P<sup>sat</sup> de algún componente en estas condiciones (¿está sobre su punto crítico?).",
                          "The P<sup>sat</sup> of a component could not be calculated at these conditions (is it above its critical point?)."],
  "err.act.nofit":       ["UNIFAC es predictivo: no tiene parámetros binarios que ajustar.", "UNIFAC is predictive: it has no binary parameters to fit."],
  "err.pc.same":         ["Elige dos componentes distintos.", "Pick two different components."],
  "err.pc.noroot":       ["PC-SAFT no encontró una densidad a esa T y P.", "PC-SAFT found no density at that T and P."],
  "err.pc.psatfail":     ["La iteración de P<sup>sat</sup> no convergió.", "The P<sup>sat</sup> iteration did not converge."],
  "err.pc.supercrit":    ["A esta T las fases líquido y vapor coinciden: T está cerca o sobre la temperatura crítica del modelo.",
                          "At this T the liquid and vapor phases coincide: T is near or above the model's critical temperature."],
  "err.pc.vlefail":      ["No se pudo calcular el diagrama (¿la condición está sobre el punto crítico de algún componente?).",
                          "The diagram could not be calculated (is the condition above a component's critical point?)."],
  "err.pc.kij":          ["k<sub>ij</sub> debe ser un número.", "k<sub>ij</sub> must be a number."]
};

/* Acceso a un texto. Si falta la clave, devuelve la clave, que hace
   evidente el olvido en vez de dejar un hueco en blanco. */
function t(clave) {
  var e = I18N[clave];
  if (!e) return clave;
  return LANG === "en" ? e[1] : e[0];
}

/* ------------------------------------------------------------------ */
/* Aplicar los textos estáticos del HTML                               */
/*   data-i18n       -> innerHTML                                      */
/*   data-i18n-ph    -> atributo placeholder                           */
/* ------------------------------------------------------------------ */
function aplicarTextos() {
  document.querySelectorAll("[data-i18n]").forEach(function (el) {
    el.innerHTML = t(el.getAttribute("data-i18n"));
  });
  document.querySelectorAll("[data-i18n-ph]").forEach(function (el) {
    el.placeholder = t(el.getAttribute("data-i18n-ph"));
  });
  document.documentElement.lang = LANG;
}

/* Cambia el idioma y redibuja todo lo que ya estaba en pantalla */
function setLang(nuevo) {
  if (nuevo !== "es" && nuevo !== "en") return;
  LANG = nuevo;
  try { localStorage.setItem("eoscalc-lang", LANG); } catch (e) { /* ignorar */ }

  aplicarTextos();

  var btn = document.getElementById("lang-toggle");
  if (btn) {
    btn.textContent = LANG === "es" ? "EN" : "ES";
    btn.title = LANG === "es" ? "Switch to English" : "Cambiar a español";
    btn.setAttribute("aria-label", btn.title);
  }

  /* Redibujar lo dinámico. Las funciones viven en eos-ui.js, que se
     carga después, así que se comprueba antes de llamarlas. */
  if (typeof populateComponents === "function") {
    var buscador = document.getElementById("search");
    populateComponents(buscador ? buscador.value : "");
  }
  if (typeof updateEosEq === "function") updateEosEq();

  var res = document.getElementById("results");
  if (res && res.classList.contains("show") && typeof calculate === "function") {
    calculate();
  }
  var sat = document.getElementById("results-sat");
  if (sat && sat.classList.contains("show") && typeof calculateSat === "function") {
    calculateSat();
  }
  if (typeof pcsaftRedibujar === "function") pcsaftRedibujar();
  if (typeof actividadRedibujar === "function") actividadRedibujar();
  if (typeof mezclasRedibujar === "function") mezclasRedibujar();
  var panelSat = document.getElementById("eq-panel-sat");
  if (panelSat && panelSat.classList.contains("open") && typeof renderSatPanel === "function") {
    renderSatPanel();
  }
}
