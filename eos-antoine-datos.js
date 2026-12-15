/* ============================================================
   EoSCalc — Parámetros de Antoine del NIST Chemistry WebBook
   log10(P / bar) = A − B / (T / K + C)
   Fuente: NIST Chemistry WebBook, SRD 69, sección "Phase change
   data", tabla "Antoine Equation Parameters"
   (https://webbook.nist.gov/chemistry/), consultada el 2026-12-15.
   Cada fila: [Tmin K, Tmax K, A, B, C, referencia original].

   Filas del WebBook que se dejaron fuera:
   • Agua, Liu y Lindsay (1970), 379–573 K: se aleja 4–8 % de
     IAPWS-95 (−4 % a 400 K, +8 % a 450 K).
   • Dióxido de carbono, Giauque y Egan (1937), 154–196 K: es la
     curva de sublimación (bajo el punto triple, 216,6 K). El CO2 no
     tiene fila de líquido y usa PC-SAFT.
   • Amoniaco, sulfuro de hidrógeno y dióxido de azufre, filas de
     Stull (1947) de baja temperatura: cruzan el punto triple.
   • n-Hexano a n-Decano, Carruth y Kobayashi (1973): a 298 K dan
     7–30 % menos que la otra fila del WebBook y que la literatura.
   • Benceno, Deshpande y Pandya (1967): A = 0,146 y C = −261 K, mal
     condicionada (diverge bajo 261 K).
   Sin datos de Antoine en el WebBook: monóxido de carbono y R-134a
   (usan PC-SAFT).
   ============================================================ */
var ANTOINE_NIST = {
  "Metano": { cas: "74-82-8", r: [
    [90.99, 189.99, 3.9895, 443.028, -0.49, "Prydz and Goodwin, 1972"],
    [96.89, 110.19, 2.00253, 125.819, -48.823, "Regnier, 1972"],
    [93.04, 107.84, 3.80235, 403.106, -5.479, "Cutler and Morrison, 1965"],
    [110.0, 190.5, 4.22061, 516.689, 11.223, "Hestermans and White, 1961"]
  ] },
  "Etano": { cas: "74-84-0", r: [
    [91.33, 144.13, 4.50706, 791.3, -6.422, "Carruth and Kobayashi, 1973"],
    [135.74, 199.91, 3.93835, 659.739, -16.719, "Loomis and Walters, 1926"]
  ] },
  "Propano": { cas: "74-98-6", r: [
    [277.6, 360.8, 4.53678, 1149.36, 24.906, "Helgeson and Sage, 1967"],
    [230.6, 320.7, 3.98292, 819.296, -24.417, "Rips, 1963"],
    [166.02, 231.41, 4.01158, 834.26, -22.763, "Kemp and Egan, 1938"]
  ] },
  "n-Butano": { cas: "106-97-8", r: [
    [135.42, 212.89, 4.70812, 1200.475, -13.013, "Carruth and Kobayashi, 1973"],
    [272.66, 425.0, 4.35576, 1175.581, -2.071, "Das, Reed, et al., 1973"],
    [195.11, 272.81, 3.85002, 909.65, -36.146, "Aston and Messerly, 1940"]
  ] },
  "i-Butano": { cas: "75-28-5", r: [
    [261.31, 408.12, 4.3281, 1132.108, 0.918, "Das, Reed, et al., 1973"],
    [188.06, 261.54, 3.94417, 912.141, -29.808, "Aston, Kennedy, et al., 1940, 2"]
  ] },
  "n-Pentano": { cas: "109-66-0", r: [
    [268.8, 341.37, 3.9892, 1070.617, -40.454, "Osborn and Douslin, 1974"]
  ] },
  "n-Hexano": { cas: "110-54-3", r: [
    [286.18, 342.69, 4.00266, 1171.53, -48.784, "Williamham, Taylor, et al., 1945"]
  ] },
  "n-Heptano": { cas: "142-82-5", r: [
    [299.07, 372.43, 4.02832, 1268.636, -56.199, "Williamham, Taylor, et al., 1945"]
  ] },
  "n-Octano": { cas: "111-65-9", r: [
    [326.08, 399.72, 4.04867, 1355.126, -63.633, "Williamham, Taylor, et al., 1945"]
  ] },
  "n-Nonano": { cas: "111-84-2", r: [
    [343.49, 424.94, 4.06245, 1430.377, -71.355, "Forziati, Norris, et al., 1949, 2"]
  ] },
  "n-Decano": { cas: "124-18-5", r: [
    [367.63, 448.27, 4.07857, 1501.268, -78.67, "Williamham, Taylor, et al., 1945"]
  ] },
  "Etileno": { cas: "74-85-1", r: [
    [149.37, 188.57, 3.87261, 584.146, -18.307, "Michels and Wassenaar, 1950"]
  ] },
  "Propileno": { cas: "115-07-1", r: [
    [165.81, 225.98, 3.97488, 795.819, -24.884, "Powell and Giauque, 1939"]
  ] },
  "1-Buteno": { cas: "106-98-9", r: [
    [195.7, 269.4, 4.24696, 1099.207, -8.256, "Coffin and Maass, 1928, 2"]
  ] },
  "Benceno": { cas: "71-43-2", r: [
    [333.4, 373.5, 4.72583, 1660.652, -1.461, "Eon, Pommier, et al., 1971"],
    [421.56, 554.8, 4.60362, 1701.073, 20.806, "Kalafati, Rasskazov, et al., 1967"],
    [287.7, 354.07, 4.01814, 1203.835, -53.226, "Williamham, Taylor, et al., 1945"]
  ] },
  "Tolueno": { cas: "108-88-3", r: [
    [273.13, 297.89, 4.23679, 1426.448, -45.957, "Besley and Bottomley, 1974"],
    [303.0, 343.0, 4.08245, 1346.382, -53.508, "Gaw and Swinton, 1968, 2"],
    [420.0, 580.0, 4.54436, 1738.123, 0.394, "Ambrose, Broderick, et al., 1967"],
    [308.52, 384.66, 4.07827, 1343.943, -53.773, "Williamham, Taylor, et al., 1945"],
    [273.0, 323.0, 4.14157, 1377.578, -50.507, "Pitzer and Scott, 1943"]
  ] },
  "o-Xileno": { cas: "95-47-6", r: [
    [336.61, 418.52, 4.12928, 1478.244, -59.076, "Williamham, Taylor, et al., 1945"],
    [273.0, 323.0, 4.93755, 1901.373, -26.268, "Pitzer and Scott, 1943"]
  ] },
  "Metanol": { cas: "67-56-1", r: [
    [353.5, 512.63, 5.15853, 1569.613, -34.846, "Ambrose, Sprake, et al., 1975"],
    [288.1, 356.83, 5.20409, 1581.341, -33.5, "Ambrose and Sprake, 1970"],
    [353.0, 483.0, 5.31301, 1676.569, -21.728, "Hirata and Suda, 1967"]
  ] },
  "Etanol": { cas: "64-17-5", r: [
    [364.8, 513.91, 4.92531, 1432.526, -61.819, "Ambrose, Sprake, et al., 1975"],
    [292.77, 366.63, 5.24677, 1598.673, -46.424, "Ambrose and Sprake, 1970"],
    [273.0, 351.7, 5.37229, 1670.409, -40.191, "Kretschmer and Wiebe, 1949"]
  ] },
  "1-Propanol": { cas: "71-23-8", r: [
    [333.32, 377.72, 4.87601, 1441.629, -74.299, "Ambrose and Sprake, 1970"],
    [292.4, 370.5, 5.31384, 1690.864, -51.804, "Kemme and Kreps, 1969"],
    [405.46, 536.71, 4.59871, 1300.491, -86.364, "Ambrose and Townsend, 1963, 2"]
  ] },
  "1-Butanol": { cas: "71-36-3", r: [
    [295.8, 391.0, 4.54607, 1351.555, -93.34, "Kemme and Kreps, 1969"],
    [391.0, 479.0, 4.39031, 1254.502, -105.246, "Hessel and Geiseler, 1965"],
    [419.34, 562.98, 4.42921, 1305.001, -94.676, "Ambrose and Townsend, 1963, 2"],
    [362.36, 398.84, 4.50393, 1313.878, -98.789, "Biddiscombe, Collerson, et al., 1963, 2"]
  ] },
  "Agua": { cas: "7732-18-5", r: [
    [273.0, 303.0, 5.40221, 1838.675, -31.737, "Bridgeman and Aldrich, 1964"],
    [304.0, 333.0, 5.20389, 1733.926, -39.485, "Bridgeman and Aldrich, 1964"],
    [334.0, 363.0, 5.0768, 1659.793, -45.854, "Bridgeman and Aldrich, 1964"],
    [344.0, 373.0, 5.08354, 1663.125, -45.622, "Bridgeman and Aldrich, 1964"],
    [293.0, 343.0, 6.20963, 2354.731, 7.559, "Gubkov, Fermor, et al., 1964"],
    [255.9, 373.0, 4.6543, 1435.264, -64.848, "Stull, 1947"]
  ] },
  "Nitrógeno": { cas: "7727-37-9", r: [
    [63.14, 126.0, 3.7362, 264.651, -6.788, "Edejer and Thodos, 1967"],
    [63.14, 78.0, 3.63792, 257.877, -6.344, "Moussa, Muijlwijk, et al., 1966"]
  ] },
  "Oxígeno": { cas: "7782-44-7", r: [
    [54.36, 100.16, 3.85845, 325.675, -5.667, "Brower and Thodos, 1968"],
    [54.36, 154.33, 3.9523, 340.024, -4.144, "Brower and Thodos, 1968"]
  ] },
  "Argón": { cas: "7440-37-1", r: [
    [114.4, 150.31, 4.46903, 481.012, 22.156, "McCain and Ziegler, 1967"],
    [83.78, 150.72, 3.29555, 215.24, -22.233, "Drii and Rabinovich, 1966"],
    [129.33, 147.4, 4.97171, 658.982, 49.819, "van Itterbeek, Verbeke, et al., 1963"],
    [90.94, 101.48, 3.73479, 302.683, -6.083, "Clark, Din, et al., 1951, 2"]
  ] },
  "Amoniaco": { cas: "7664-41-7", r: [
    [239.6, 371.5, 4.86886, 1113.928, -10.409, "Stull, 1947"]
  ] },
  "Sulfuro de hidrógeno": { cas: "7783-06-4", r: [
    [212.8, 349.5, 4.52887, 958.587, -0.539, "Stull, 1947"]
  ] },
  "Dióxido de azufre": { cas: "7446-09-5", r: [
    [263.0, 414.9, 4.37798, 966.575, -42.071, "Stull, 1947"]
  ] },
  "R-22": { cas: "75-45-6", r: [
    [229.6, 236.4, 4.17693, 857.673, -26.667, "Kletskii, 1964, 2"],
    [232.4, 358.5, 4.36567, 947.577, -14.964, "Stull, 1947"]
  ] },
  "R-32": { cas: "75-10-5", r: [
    [191.19, 241.33, 4.26224, 821.092, -28.554, "Malbrunot, Meunier, et al., 1968"]
  ] },
  "Acetona": { cas: "67-64-1", r: [
    [259.16, 507.6, 4.42448, 1312.253, -32.445, "Ambrose, Sprake, et al., 1974"]
  ] },
  "Cloroformo": { cas: "67-66-3", r: [
    [215.0, 334.4, 4.20772, 1233.129, -40.953, "Stull, 1947"],
    [334.4, 527.0, 4.56992, 1486.455, -8.612, "Stull, 1947"]
  ] },
  "Tetracloruro de carbono": { cas: "56-23-5", r: [
    [293.03, 350.86, 4.02291, 1221.781, -45.739, "Hildenbrand and McDonald, 1959, 2"]
  ] },
  "Acido acético": { cas: "64-19-7", r: [
    [290.26, 391.01, 4.68206, 1642.54, -39.764, "McDonald, Shrader, et al., 1959"]
  ] },
  "Ciclohexano": { cas: "110-82-7", r: [
    [323.0, 523.0, 4.13983, 1316.554, -35.581, "Kerns, Anthony, et al., 1974"],
    [303.0, 343.0, 3.992, 1216.93, -48.621, "Gaw and Swinton, 1968, 2"],
    [315.7, 353.9, 3.17125, 780.637, -107.29, "Marinichev and Susarev, 1965, 2"],
    [293.06, 354.73, 3.96988, 1203.526, -50.287, "Williamham, Taylor, et al., 1945"]
  ] }
};
