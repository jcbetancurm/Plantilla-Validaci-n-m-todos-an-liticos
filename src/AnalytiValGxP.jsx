import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  addDoc,
  deleteDoc,
  collection,
  onSnapshot
} from 'firebase/firestore';
import {
  FlaskConical,
  ShieldCheck,
  TrendingUp,
  Target,
  Crosshair,
  Gauge,
  Sliders,
  FileCheck2,
  GitBranch,
  UserCheck,
  Save,
  FolderOpen,
  History,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Download,
  Upload,
  Plus,
  Trash2,
  Printer,
  RefreshCw,
  LogOut,
  BookOpen,
  ClipboardCheck,
  Microscope,
  Copy,
  Check,
  Layers,
  Activity,
  Award,
  FileCode2,
  Cpu
} from 'lucide-react';

// ============================================================================
// CONSTANTES DEL REPOSITORIO GITHUB Y TÉCNICAS INSTRUMENTALES
// ============================================================================
const GITHUB_REPO_OWNER = 'jcbetancurm';
const GITHUB_REPO_NAME = 'Plantilla-Validaci-n-m-todos-an-liticos';
const GITHUB_REPO_SLUG = `${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}`;
const GITHUB_REPO_URL = `https://github.com/${GITHUB_REPO_SLUG}`;

const INSTRUMENT_PRESETS = {
  HPLC: {
    id: 'HPLC',
    name: 'HPLC / UHPLC (DAD / UV-Vis / FLD)',
    shortLabel: 'HPLC',
    unit: 'µg/mL',
    nominalConc: 50.0,
    analyteMassFraction: 0.05,
    studyName: 'Validación HPLC-DAD — Principio Activo en Forma Farmacéutica',
    analyte: 'Analito Orgánico (API)',
    matrix: 'Matriz Farmacéutica / Excipientes',
    systemRows: [
      { id: 1, level: '50%', conc: 25.0, r1: 624800, r2: 625900, r3: 625100 },
      { id: 2, level: '80%', conc: 40.0, r1: 1001200, r2: 999800, r3: 1000500 },
      { id: 3, level: '100%', conc: 50.0, r1: 1250400, r2: 1251900, r3: 1249600 },
      { id: 4, level: '120%', conc: 60.0, r1: 1502100, r2: 1500400, r3: 1501800 },
      { id: 5, level: '150%', conc: 75.0, r1: 1876500, r2: 1874900, r3: 1877200 }
    ],
    methodRows: [
      { id: 1, level: '50%', conc: 25.0, r1: 621500, r2: 628100, r3: 623900 },
      { id: 2, level: '80%', conc: 40.0, r1: 996400, r2: 1004200, r3: 998900 },
      { id: 3, level: '100%', conc: 50.0, r1: 1247800, r2: 1255100, r3: 1249200 },
      { id: 4, level: '120%', conc: 60.0, r1: 1496500, r2: 1506800, r3: 1501100 },
      { id: 5, level: '150%', conc: 75.0, r1: 1869200, r2: 1881400, r3: 1873600 }
    ],
    instrumental: [1250400, 1251800, 1249500, 1250900, 1252100, 1249800],
    method: [99.8, 100.4, 99.5, 100.9, 100.1, 99.6],
    sigmaBlankOrReg: 1850,
    calibrationSlope: 25010,
    factors: [
      { code: 'A/a', name: 'pH Fase Móvil', high: 'pH 3.2', low: 'pH 2.8' },
      { code: 'B/b', name: 'Flujo Bomba', high: '1.1 mL/min', low: '0.9 mL/min' },
      { code: 'C/c', name: 'Temp. Columna', high: '32 °C', low: '28 °C' },
      { code: 'D/d', name: '% Orgánico (ACN)', high: '42 %', low: '38 %' },
      { code: 'E/e', name: 'Longitud Onda DAD', high: '248 nm', low: '244 nm' },
      { code: 'F/f', name: 'Tiempo Extracción', high: '20 min', low: '10 min' },
      { code: 'G/g', name: 'Lote Columna C18', high: 'Lote B', low: 'Lote A' }
    ],
    runs: [
      { run: 1, comb: 'A B C D E F G', result: 100.4 },
      { run: 2, comb: 'A B c D e f g', result: 99.8 },
      { run: 3, comb: 'A b C d E f g', result: 100.2 },
      { run: 4, comb: 'A b c d e F G', result: 99.6 },
      { run: 5, comb: 'a B C d e F g', result: 99.5 },
      { run: 6, comb: 'a B c d E f G', result: 99.1 },
      { run: 7, comb: 'a b C D e f G', result: 99.7 },
      { run: 8, comb: 'a b c D E F g', result: 99.3 }
    ]
  },
  GC: {
    id: 'GC',
    name: 'GC / GC-FID / Headspace-GC-MS',
    shortLabel: 'GC',
    unit: 'mg/L',
    nominalConc: 100.0,
    analyteMassFraction: 0.01,
    studyName: 'Validación GC-FID — Solventes Residuales y Volátiles',
    analyte: 'Compuesto Volátil / Solvente',
    matrix: 'Matriz Sólida / Extracto Orgánico',
    systemRows: [
      { id: 1, level: '50%', conc: 50.0, r1: 498200, r2: 499500, r3: 497900 },
      { id: 2, level: '80%', conc: 80.0, r1: 799100, r2: 801400, r3: 798600 },
      { id: 3, level: '100%', conc: 100.0, r1: 1002500, r2: 1000800, r3: 1001900 },
      { id: 4, level: '120%', conc: 120.0, r1: 1201400, r2: 1199200, r3: 1202800 },
      { id: 5, level: '150%', conc: 150.0, r1: 1503200, r2: 1500900, r3: 1504100 }
    ],
    methodRows: [
      { id: 1, level: '50%', conc: 50.0, r1: 495000, r2: 501200, r3: 497400 },
      { id: 2, level: '80%', conc: 80.0, r1: 794500, r2: 803800, r3: 797200 },
      { id: 3, level: '100%', conc: 100.0, r1: 996800, r2: 1004500, r3: 999100 },
      { id: 4, level: '120%', conc: 120.0, r1: 1195200, r2: 1206100, r3: 1198700 },
      { id: 5, level: '150%', conc: 150.0, r1: 1494000, r2: 1508900, r3: 1499500 }
    ],
    instrumental: [1001800, 1002900, 1000500, 1001400, 1003100, 1001100],
    method: [99.4, 100.2, 99.7, 100.6, 99.9, 100.1],
    sigmaBlankOrReg: 2400,
    calibrationSlope: 10015,
    factors: [
      { code: 'A/a', name: 'Temp. Inyector', high: '260 °C', low: '240 °C' },
      { code: 'B/b', name: 'Relación Split', high: '25:1', low: '15:1' },
      { code: 'C/c', name: 'Flujo Gas Portador', high: '1.4 mL/min', low: '1.0 mL/min' },
      { code: 'D/d', name: 'Rampa Horno (°C/min)', high: '12 °C/min', low: '8 °C/min' },
      { code: 'E/e', name: 'Temp. Detector FID', high: '290 °C', low: '270 °C' },
      { code: 'F/f', name: 'Temp. Headspace', high: '85 °C', low: '75 °C' },
      { code: 'G/g', name: 'Tiempo Equilibrio', high: '25 min', low: '15 min' }
    ],
    runs: [
      { run: 1, comb: 'A B C D E F G', result: 100.1 },
      { run: 2, comb: 'A B c D e f g', result: 99.7 },
      { run: 3, comb: 'A b C d E f g', result: 100.3 },
      { run: 4, comb: 'A b c d e F G', result: 99.8 },
      { run: 5, comb: 'a B C d e F g', result: 99.6 },
      { run: 6, comb: 'a B c d E f G', result: 99.5 },
      { run: 7, comb: 'a b C D e f G', result: 100.0 },
      { run: 8, comb: 'a b c D E F g', result: 99.4 }
    ]
  },
  ICP_OES: {
    id: 'ICP_OES',
    name: 'ICP-OES (Espectrometría de Emisión por Plasma)',
    shortLabel: 'ICP-OES',
    unit: 'mg/L',
    nominalConc: 10.0,
    analyteMassFraction: 0.0005,
    studyName: 'Validación ICP-OES — Determinación Multielemental de Metales',
    analyte: 'Elemento Metálico (Cu / Zn / Fe)',
    matrix: 'Digestión Ácida de Matriz Ambiental / Alimentaria',
    systemRows: [
      { id: 1, level: '50%', conc: 5.0, r1: 50210, r2: 50350, r3: 50180 },
      { id: 2, level: '80%', conc: 8.0, r1: 80420, r2: 80190, r3: 80310 },
      { id: 3, level: '100%', conc: 10.0, r1: 100540, r2: 100780, r3: 100490 },
      { id: 4, level: '120%', conc: 12.0, r1: 120620, r2: 120890, r3: 120510 },
      { id: 5, level: '150%', conc: 15.0, r1: 150910, r2: 150640, r3: 151020 }
    ],
    methodRows: [
      { id: 1, level: '50%', conc: 5.0, r1: 49850, r2: 50520, r3: 50110 },
      { id: 2, level: '80%', conc: 8.0, r1: 79900, r2: 80740, r3: 80150 },
      { id: 3, level: '100%', conc: 10.0, r1: 100120, r2: 101150, r3: 100380 },
      { id: 4, level: '120%', conc: 12.0, r1: 120180, r2: 121340, r3: 120450 },
      { id: 5, level: '150%', conc: 15.0, r1: 150240, r2: 151780, r3: 150690 }
    ],
    instrumental: [100540, 100710, 100420, 100630, 100790, 100510],
    method: [99.5, 100.8, 99.9, 101.1, 99.6, 100.3],
    sigmaBlankOrReg: 145,
    calibrationSlope: 10055,
    factors: [
      { code: 'A/a', name: 'Potencia RF Plasma', high: '1350 W', low: '1200 W' },
      { code: 'B/b', name: 'Flujo Gas Nebulizador', high: '0.75 L/min', low: '0.65 L/min' },
      { code: 'C/c', name: 'Flujo Gas Auxiliar', high: '1.2 L/min', low: '0.8 L/min' },
      { code: 'D/d', name: 'Vista del Plasma', high: 'Axial', low: 'Radial' },
      { code: 'E/e', name: 'Tiempo Integración', high: '10 s', low: '5 s' },
      { code: 'F/f', name: '% HNO₃ en Dilución', high: '3.0 %', low: '1.0 %' },
      { code: 'G/g', name: 'Velocidad Bomba Peris.', high: '20 rpm', low: '15 rpm' }
    ],
    runs: [
      { run: 1, comb: 'A B C D E F G', result: 100.3 },
      { run: 2, comb: 'A B c D e f g', result: 99.6 },
      { run: 3, comb: 'A b C d E f g', result: 100.5 },
      { run: 4, comb: 'A b c d e F G', result: 99.4 },
      { run: 5, comb: 'a B C d e F g', result: 99.8 },
      { run: 6, comb: 'a B c d E f G', result: 99.2 },
      { run: 7, comb: 'a b C D e f G', result: 100.1 },
      { run: 8, comb: 'a b c D E F g', result: 99.5 }
    ]
  },
  AAS: {
    id: 'AAS',
    name: 'AAS (Absorción Atómica — Llama / Horno de Grafito)',
    shortLabel: 'AAS',
    unit: 'mg/L',
    nominalConc: 4.0,
    analyteMassFraction: 0.0001,
    studyName: 'Validación AAS — Cuantificación de Metales Trazas',
    analyte: 'Analito Metálico (Pb / Cd / Ca)',
    matrix: 'Solución Digerida / Agua / Matriz Mineral',
    systemRows: [
      { id: 1, level: '50%', conc: 2.0, r1: 0.148, r2: 0.150, r3: 0.149 },
      { id: 2, level: '80%', conc: 3.2, r1: 0.238, r2: 0.240, r3: 0.239 },
      { id: 3, level: '100%', conc: 4.0, r1: 0.298, r2: 0.301, r3: 0.299 },
      { id: 4, level: '120%', conc: 4.8, r1: 0.358, r2: 0.360, r3: 0.359 },
      { id: 5, level: '150%', conc: 6.0, r1: 0.448, r2: 0.451, r3: 0.449 }
    ],
    methodRows: [
      { id: 1, level: '50%', conc: 2.0, r1: 0.146, r2: 0.151, r3: 0.148 },
      { id: 2, level: '80%', conc: 3.2, r1: 0.236, r2: 0.242, r3: 0.238 },
      { id: 3, level: '100%', conc: 4.0, r1: 0.296, r2: 0.303, r3: 0.298 },
      { id: 4, level: '120%', conc: 4.8, r1: 0.355, r2: 0.363, r3: 0.358 },
      { id: 5, level: '150%', conc: 6.0, r1: 0.445, r2: 0.454, r3: 0.448 }
    ],
    instrumental: [0.299, 0.301, 0.298, 0.300, 0.302, 0.299],
    method: [99.3, 100.6, 99.8, 100.9, 99.5, 100.1],
    sigmaBlankOrReg: 0.0018,
    calibrationSlope: 0.075,
    factors: [
      { code: 'A/a', name: 'Flujo Aire / Combustible', high: '2.2 L/min', low: '1.8 L/min' },
      { code: 'B/b', name: 'Altura Quemador', high: '9 mm', low: '7 mm' },
      { code: 'C/c', name: 'Corriente Lámpara HCL', high: '12 mA', low: '8 mA' },
      { code: 'D/d', name: 'Ancho Rendija (Slit)', high: '0.7 nm', low: '0.5 nm' },
      { code: 'E/e', name: 'Longitud Onda Lámpara', high: '217.5 nm', low: '216.5 nm' },
      { code: 'F/f', name: 'Modificador de Matriz', high: 'Con Pd/Mg', low: 'Sin Modif.' },
      { code: 'G/g', name: 'Tiempo Lectura Señal', high: '5 s', low: '3 s' }
    ],
    runs: [
      { run: 1, comb: 'A B C D E F G', result: 100.2 },
      { run: 2, comb: 'A B c D e f g', result: 99.6 },
      { run: 3, comb: 'A b C d E f g', result: 100.4 },
      { run: 4, comb: 'A b c d e F G', result: 99.5 },
      { run: 5, comb: 'a B C d e F g', result: 99.7 },
      { run: 6, comb: 'a B c d E f G', result: 99.3 },
      { run: 7, comb: 'a b C D e f G', result: 100.0 },
      { run: 8, comb: 'a b c D E F g', result: 99.4 }
    ]
  }
};

// ============================================================================
// MARCOS NORMATIVOS, VALORES INICIALES Y FUNCIONES ESTADÍSTICAS
// ============================================================================
const FRAMEWORKS = {
  USP_1225: {
    code: 'USP <1225>',
    title: 'USP <1225> — Validation of Compendial Procedures',
    description: 'Categorías I y II para ensayo e impurezas; linealidad, precisión, exactitud, rango, LOD/LOQ y robustez.',
    minR2: 0.999,
    maxRSDSystem: 2.0,
    maxRSDMethod: 2.0,
    maxRSDIntermediate: 3.0,
    recoveryMin: 98.0,
    recoveryMax: 102.0,
    maxInterferenceLOQ: 20.0,
    minResolution: 2.0,
    loqMaxRSD: 10.0
  },
  USP_1226: {
    code: 'USP <1226>',
    title: 'USP <1226> — Verification of Compendial Procedures',
    description: 'Verificación de adecuación de métodos farmacopeicos en condiciones propias del laboratorio.',
    minR2: 0.998,
    maxRSDSystem: 2.0,
    maxRSDMethod: 2.0,
    maxRSDIntermediate: 3.0,
    recoveryMin: 98.0,
    recoveryMax: 102.0,
    maxInterferenceLOQ: 20.0,
    minResolution: 2.0,
    loqMaxRSD: 10.0
  },
  ICH_Q2R2: {
    code: 'ICH Q2(R2)',
    title: 'ICH Q2(R2) — Validation of Analytical Procedures',
    description: 'Enfoque basado en ciencia y gestión del riesgo (Q9) con análisis de residuales y especificidad/selectividad.',
    minR2: 0.999,
    maxRSDSystem: 2.0,
    maxRSDMethod: 2.0,
    maxRSDIntermediate: 3.0,
    recoveryMin: 98.0,
    recoveryMax: 102.0,
    maxInterferenceLOQ: 20.0,
    minResolution: 2.0,
    loqMaxRSD: 10.0
  },
  EURACHEM: {
    code: 'EURACHEM',
    title: 'Eurachem Guide — The Fitness for Purpose of Analytical Methods',
    description: 'Veracidad frente a CRM, recuperación con matriz dopada, límites r y R, índice HorRat y LOQ experimental.',
    minR2: 0.995,
    maxRSDSystem: 2.0,
    maxRSDMethod: 3.0,
    maxRSDIntermediate: 4.0,
    recoveryMin: 95.0,
    recoveryMax: 105.0,
    maxInterferenceLOQ: 15.0,
    minResolution: 1.5,
    loqMaxRSD: 15.0
  }
};

const DEFAULT_METHOD_INFO = {
  studyName: INSTRUMENT_PRESETS.HPLC.studyName,
  analyte: INSTRUMENT_PRESETS.HPLC.analyte,
  matrix: INSTRUMENT_PRESETS.HPLC.matrix,
  unit: INSTRUMENT_PRESETS.HPLC.unit,
  nominalConc: INSTRUMENT_PRESETS.HPLC.nominalConc
};

const DEFAULT_SPECIFICITY = {
  blankSignal: 120,
  placeboSignal: 240,
  loqSignal: 12500,
  standardSignal: 1250400,
  spikedSignal: 1252100,
  slopeStandard: 25010,
  slopeMatrix: 24790,
  degradedPurityAngle: 0.42,
  degradedPurityThreshold: 1.0,
  criticalResolution: 2.85
};

const DEFAULT_LINEARITY_SYSTEM = INSTRUMENT_PRESETS.HPLC.systemRows;
const DEFAULT_LINEARITY_METHOD = INSTRUMENT_PRESETS.HPLC.methodRows;

const DEFAULT_PRECISION = {
  analyteMassFraction: INSTRUMENT_PRESETS.HPLC.analyteMassFraction,
  instrumental: INSTRUMENT_PRESETS.HPLC.instrumental,
  method: INSTRUMENT_PRESETS.HPLC.method,
  intermediate: [
    { group: 'Día 1 / Analista A', values: [99.8, 100.2, 99.6, 100.1, 99.9, 100.0] },
    { group: 'Día 2 / Analista B', values: [99.5, 100.4, 99.7, 100.0, 99.8, 100.2] },
    { group: 'Día 3 / Equipo 2', values: [99.6, 100.1, 99.4, 99.9, 100.0, 99.7] }
  ],
  reproducibility: [
    { group: 'Laboratorio 1 (Sede Principal)', values: [99.8, 100.1, 99.7, 100.0, 99.9, 100.2] },
    { group: 'Laboratorio 2 (Referencia)', values: [99.4, 99.9, 99.6, 100.1, 99.7, 99.8] },
    { group: 'Laboratorio 3 (Control)', values: [99.7, 100.3, 99.5, 99.8, 100.0, 99.9] }
  ]
};

const DEFAULT_ACCURACY = {
  crmValue: 100.0,
  crmUncertainty: 0.6,
  crmMeasurements: [99.7, 100.2, 99.9, 100.1, 99.6, 100.0],
  spikedLevels: [
    { id: 1, level: '80% (Bajo)', added: 40.0, f1: 39.8, f2: 40.1, f3: 39.9 },
    { id: 2, level: '100% (Nominal)', added: 50.0, f1: 49.9, f2: 50.2, f3: 49.7 },
    { id: 3, level: '120% (Alto)', added: 60.0, f1: 59.8, f2: 60.3, f3: 59.9 }
  ]
};

const DEFAULT_SENSITIVITY = {
  mode: 'regression',
  sigmaBlankOrReg: INSTRUMENT_PRESETS.HPLC.sigmaBlankOrReg,
  calibrationSlope: INSTRUMENT_PRESETS.HPLC.calibrationSlope,
  snRatioLOD: 4.2,
  snRatioLOQ: 14.6,
  loqExperimentalRecoveries: [98.4, 101.2, 97.9, 100.5, 99.1, 102.0]
};

const DEFAULT_ROBUSTNESS = {
  methodStdDev: 0.48,
  factors: INSTRUMENT_PRESETS.HPLC.factors,
  runs: INSTRUMENT_PRESETS.HPLC.runs
};

const mean = (arr = []) => {
  const nums = arr.map(Number).filter((n) => !isNaN(n));
  if (!nums.length) return 0;
  return nums.reduce((acc, v) => acc + v, 0) / nums.length;
};

const stdDev = (arr = []) => {
  const nums = arr.map(Number).filter((n) => !isNaN(n));
  if (nums.length < 2) return 0;
  const m = mean(nums);
  const variance = nums.reduce((acc, v) => acc + Math.pow(v - m, 2), 0) / (nums.length - 1);
  return Math.sqrt(variance);
};

const rsd = (arr = []) => {
  const m = mean(arr);
  if (!m) return 0;
  return (stdDev(arr) / Math.abs(m)) * 100;
};

const getTCritical95 = (df = 1) => {
  const d = Math.max(1, Math.round(df));
  const table = {
    1: 12.706, 2: 4.303, 3: 3.182, 4: 2.776, 5: 2.571,
    6: 2.447, 7: 2.365, 8: 2.306, 9: 2.262, 10: 2.228,
    12: 2.179, 13: 2.160, 14: 2.145, 15: 2.131, 17: 2.110, 20: 2.086, 30: 2.042
  };
  if (table[d]) return table[d];
  return d > 30 ? 1.96 : 2.05;
};

const getFCritical95 = (df1 = 1, df2 = 1) => {
  const n2 = Math.max(1, Math.round(df2));
  if (df1 === 1) {
    const f1Table = { 1: 161.4, 2: 18.51, 3: 10.13, 4: 7.71, 5: 6.61, 8: 5.32, 10: 4.96, 13: 4.67, 15: 4.54, 20: 4.35 };
    return f1Table[n2] || (n2 > 20 ? 4.0 : 4.6);
  }
  const fMultiTable = { 1: 199.5, 2: 19.0, 3: 9.55, 4: 6.94, 5: 5.79, 10: 4.10, 15: 3.68, 20: 3.49 };
  return fMultiTable[n2] || (n2 > 20 ? 3.2 : 3.8);
};

const getCochranCritical95 = (k = 3, n = 3) => {
  const gTable = {
    '3_3': 0.798, '4_3': 0.684, '5_3': 0.600, '6_3': 0.536,
    '3_4': 0.706, '4_4': 0.590, '5_4': 0.506
  };
  return gTable[`${k}_${n}`] || 0.70;
};

const ComplianceBadge = ({ pass, labelPass = 'CUMPLE', labelFail = 'NO CUMPLE' }) => (
  <span
    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
      pass
        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
        : 'bg-rose-100 text-rose-800 border border-rose-200'
    }`}
  >
    {pass ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <XCircle className="w-3.5 h-3.5 text-rose-600" />}
    {pass ? labelPass : labelFail}
  </span>
);

// ============================================================================
// CONFIGURACIÓN FIREBASE CON FALLBACK SEGURO PARA PREVIEW WEB
// ============================================================================
let app = null;
let auth = null;
let db = null;
const appId = typeof __app_id !== 'undefined' && __app_id ? __app_id : 'analytival-gxp-default';

try {
  const rawConfig = typeof __firebase_config !== 'undefined' && __firebase_config ? __firebase_config : null;
  const parsedConfig = typeof rawConfig === 'string' ? JSON.parse(rawConfig) : rawConfig;
  if (parsedConfig && parsedConfig.apiKey) {
    app = initializeApp(parsedConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  }
} catch (err) {
  console.warn('Vista previa sin conexión Firebase externa; operando en modo local/sesión:', err);
}

// ============================================================================
// GRÁFICOS SVG NATIVOS, NÍTIDOS Y RESPONSIVOS (SIN DEPENDENCIAS EXTERNAS)
// ============================================================================
const SvgCalibrationChart = ({ points = [], slope = 1, intercept = 0, unit = '' }) => {
  if (!points || points.length < 2) {
    return <div className="h-60 flex items-center justify-center text-xs text-slate-400">Datos insuficientes para curva</div>;
  }
  const width = 520;
  const height = 250;
  const pad = { top: 20, right: 24, bottom: 38, left: 66 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const xs = points.map((p) => p.x);
  const ys = points.flatMap((p) => [p.observedMean, p.predicted]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanX = maxX - minX || 1;
  const spanY = maxY - minY || 1;

  const toSvgX = (x) => pad.left + ((x - minX) / spanX) * plotW;
  const toSvgY = (y) => pad.top + plotH - ((y - minY) / spanY) * plotH;

  const lineStartY = slope * minX + intercept;
  const lineEndY = slope * maxX + intercept;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-60 select-none overflow-visible">
      {/* Cuadrícula horizontal */}
      {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
        const yVal = minY + t * spanY;
        const yPos = toSvgY(yVal);
        return (
          <g key={i}>
            <line x1={pad.left} y1={yPos} x2={width - pad.right} y2={yPos} stroke="#e2e8f0" strokeDasharray="3 3" />
            <text x={pad.left - 8} y={yPos + 3} textAnchor="end" fontSize="10" fill="#64748b" fontFamily="monospace">
              {Math.abs(yVal) >= 1000 ? yVal.toFixed(0) : yVal.toFixed(3)}
            </text>
          </g>
        );
      })}

      {/* Ejes */}
      <line x1={pad.left} y1={pad.top} x2={pad.left} y2={height - pad.bottom} stroke="#94a3b8" strokeWidth="1.2" />
      <line x1={pad.left} y1={height - pad.bottom} x2={width - pad.right} y2={height - pad.bottom} stroke="#94a3b8" strokeWidth="1.2" />

      {/* Recta ajustada OLS */}
      <line
        x1={toSvgX(minX)}
        y1={toSvgY(lineStartY)}
        x2={toSvgX(maxX)}
        y2={toSvgY(lineEndY)}
        stroke="#0284c7"
        strokeWidth="2.2"
      />

      {/* Puntos observados */}
      {points.map((pt, idx) => (
        <g key={idx}>
          <circle
            cx={toSvgX(pt.x)}
            cy={toSvgY(pt.observedMean)}
            r="4.5"
            fill="#0f172a"
            stroke="#ffffff"
            strokeWidth="1.5"
          />
          <text
            x={toSvgX(pt.x)}
            y={height - pad.bottom + 14}
            textAnchor="middle"
            fontSize="10"
            fill="#475569"
            fontFamily="monospace"
          >
            {pt.x}
          </text>
        </g>
      ))}

      <text x={pad.left + plotW / 2} y={height - 4} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#334155">
        Concentración ({unit})
      </text>
    </svg>
  );
};

const SvgResidualsChart = ({ residuals = [], unit = '' }) => {
  if (!residuals || residuals.length === 0) {
    return <div className="h-60 flex items-center justify-center text-xs text-slate-400">Sin residuales</div>;
  }
  const width = 520;
  const height = 250;
  const pad = { top: 20, right: 24, bottom: 38, left: 66 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const xs = residuals.map((r) => r.x);
  const resVals = residuals.map((r) => r.residual);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const maxAbsR = Math.max(...resVals.map((v) => Math.abs(v)), 1);
  const spanX = maxX - minX || 1;

  const toSvgX = (x) => pad.left + ((x - minX) / spanX) * plotW;
  const toSvgY = (r) => pad.top + plotH / 2 - (r / maxAbsR) * (plotH * 0.42);
  const zeroY = toSvgY(0);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-60 select-none overflow-visible">
      <line x1={pad.left} y1={pad.top} x2={pad.left} y2={height - pad.bottom} stroke="#94a3b8" strokeWidth="1.2" />
      <line x1={pad.left} y1={zeroY} x2={width - pad.right} y2={zeroY} stroke="#dc2626" strokeDasharray="4 4" strokeWidth="1.3" />
      <line x1={pad.left} y1={height - pad.bottom} x2={width - pad.right} y2={height - pad.bottom} stroke="#94a3b8" strokeWidth="1.2" />

      <text x={pad.left - 8} y={zeroY + 3} textAnchor="end" fontSize="10" fill="#dc2626" fontFamily="monospace">
        0
      </text>
      <text x={pad.left - 8} y={pad.top + 8} textAnchor="end" fontSize="10" fill="#64748b" fontFamily="monospace">
        +{maxAbsR >= 100 ? maxAbsR.toFixed(0) : maxAbsR.toFixed(3)}
      </text>
      <text x={pad.left - 8} y={height - pad.bottom - 2} textAnchor="end" fontSize="10" fill="#64748b" fontFamily="monospace">
        -{maxAbsR >= 100 ? maxAbsR.toFixed(0) : maxAbsR.toFixed(3)}
      </text>

      {residuals.map((pt, idx) => {
        const cx = toSvgX(pt.x);
        const cy = toSvgY(pt.residual);
        return (
          <g key={idx}>
            <line x1={cx} y1={zeroY} x2={cx} y2={cy} stroke="#94a3b8" strokeWidth="1" />
            <circle cx={cx} cy={cy} r="4" fill="#2563eb" />
          </g>
        );
      })}

      <text x={pad.left + plotW / 2} y={height - 4} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#334155">
        Concentración ({unit}) — Residuales (yᵢ - ŷᵢ)
      </text>
    </svg>
  );
};

const SvgRecoveryChart = ({ levels = [], minAccept = 98, maxAccept = 102 }) => {
  if (!levels || levels.length === 0) return null;
  const width = 520;
  const height = 220;
  const pad = { top: 20, right: 20, bottom: 36, left: 48 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const yMin = Math.min(minAccept - 4, ...levels.map((l) => l.meanRec - l.sdRec - 1), 90);
  const yMax = Math.max(maxAccept + 4, ...levels.map((l) => l.meanRec + l.sdRec + 1), 108);
  const spanY = yMax - yMin || 1;
  const toY = (v) => pad.top + plotH - ((v - yMin) / spanY) * plotH;

  const colW = plotW / levels.length;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-56 select-none overflow-visible">
      <line x1={pad.left} y1={toY(maxAccept)} x2={width - pad.right} y2={toY(maxAccept)} stroke="#059669" strokeDasharray="4 3" />
      <line x1={pad.left} y1={toY(minAccept)} x2={width - pad.right} y2={toY(minAccept)} stroke="#059669" strokeDasharray="4 3" />
      <text x={width - pad.right} y={toY(maxAccept) - 4} textAnchor="end" fontSize="10" fill="#059669" fontFamily="monospace">
        Lím. Sup {maxAccept}%
      </text>
      <text x={width - pad.right} y={toY(minAccept) + 11} textAnchor="end" fontSize="10" fill="#059669" fontFamily="monospace">
        Lím. Inf {minAccept}%
      </text>

      <line x1={pad.left} y1={pad.top} x2={pad.left} y2={height - pad.bottom} stroke="#94a3b8" />
      <line x1={pad.left} y1={height - pad.bottom} x2={width - pad.right} y2={height - pad.bottom} stroke="#94a3b8" />

      {levels.map((lvl, idx) => {
        const cx = pad.left + colW * idx + colW / 2;
        const barW = Math.min(48, colW * 0.45);
        const topBar = toY(lvl.meanRec);
        const baseBar = toY(yMin);
        const errTop = toY(lvl.meanRec + lvl.sdRec);
        const errBot = toY(lvl.meanRec - lvl.sdRec);

        return (
          <g key={lvl.id || idx}>
            <rect
              x={cx - barW / 2}
              y={topBar}
              width={barW}
              height={Math.max(2, baseBar - topBar)}
              rx="4"
              fill={lvl.levelPass ? '#0284c7' : '#e11d48'}
              opacity="0.88"
            />
            {/* Barra de error ± 1 DE */}
            <line x1={cx} y1={errTop} x2={cx} y2={errBot} stroke="#0f172a" strokeWidth="1.5" />
            <line x1={cx - 6} y1={errTop} x2={cx + 6} y2={errTop} stroke="#0f172a" strokeWidth="1.5" />
            <line x1={cx - 6} y1={errBot} x2={cx + 6} y2={errBot} stroke="#0f172a" strokeWidth="1.5" />

            <text x={cx} y={topBar - 6} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0f172a" fontFamily="monospace">
              {lvl.meanRec.toFixed(1)}%
            </text>
            <text x={cx} y={height - pad.bottom + 15} textAnchor="middle" fontSize="10" fill="#334155">
              {lvl.level}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// ============================================================================
// COMPONENTE PRINCIPAL EXPORTADO POR DEFECTO
// ============================================================================
export default function App() {
  // --- Estado de Autenticación y Perfil del Analista GxP ---
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [analystProfile, setAnalystProfile] = useState(null);
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    analystCode: '',
    role: 'Analista de Validaciones QC',
    department: 'Control de Calidad y Validación Analítica',
    instrument: 'HPLC-DAD / UHPLC'
  });

  // --- Estado de Navegación, Técnica Instrumental y Marco Normativo ---
  const [activeTab, setActiveTab] = useState('specificity');
  const [technique, setTechnique] = useState('HPLC'); // 'HPLC' | 'GC' | 'ICP_OES' | 'AAS'
  const [frameworkKey, setFrameworkKey] = useState('USP_1225');
  const currentFramework = FRAMEWORKS[frameworkKey];

  // --- Soporte Multi-Analito Simultáneo (Máximo 10 analitos) ---
  const [analytes, setAnalytes] = useState([
    { id: 1, name: 'Analito 1 (API Principal)', conc: 50.0, unit: 'µg/mL', slope: 25010, recovery: 100.1, rsd: 0.45, r2: 0.9996 },
    { id: 2, name: 'Analito 2 (Impureza / Co-analito)', conc: 25.0, unit: 'µg/mL', slope: 18450, recovery: 99.4, rsd: 0.82, r2: 0.9992 }
  ]);
  const [activeAnalyteId, setActiveAnalyteId] = useState(1);

  // --- Modo Alternativo de Degradación Forzada en Selectividad ---
  const [selectivityMode, setSelectivityMode] = useState('standard'); // 'standard' | 'forced_degradation'
  const [forcedDegradation, setForcedDegradation] = useState([
    { id: 'acid', stress: 'Estrés Ácido (HCl)', condition: '0.1 M HCl, 60 °C, 2 h', assayAfter: 88.4, minRsDegradants: 2.35, purityPass: true },
    { id: 'base', stress: 'Estrés Básico (NaOH)', condition: '0.1 M NaOH, 60 °C, 2 h', assayAfter: 86.1, minRsDegradants: 2.18, purityPass: true },
    { id: 'oxidative', stress: 'Agente Oxidativo (H₂O₂)', condition: '3% H₂O₂, Temp. Amb., 4 h', assayAfter: 90.2, minRsDegradants: 2.64, purityPass: true },
    { id: 'thermal', stress: 'Proceso Térmico', condition: 'Horno seco 80 °C, 24 h', assayAfter: 94.8, minRsDegradants: 3.10, purityPass: true },
    { id: 'photolytic', stress: 'Proceso Fotolítico (ICH Q1B)', condition: 'Luz UV/Visible 1.2M lux·h', assayAfter: 92.5, minRsDegradants: 2.48, purityPass: true }
  ]);

  // --- Estado de Datos Crudos de Validación ---
  const [methodInfo, setMethodInfo] = useState(DEFAULT_METHOD_INFO);
  const [specificityData, setSpecificityData] = useState(DEFAULT_SPECIFICITY);
  const [linearityMode, setLinearityMode] = useState('system'); // 'system' | 'method'
  const [linearitySystem, setLinearitySystem] = useState(DEFAULT_LINEARITY_SYSTEM);
  const [linearityMethod, setLinearityMethod] = useState(DEFAULT_LINEARITY_METHOD);
  const [precisionMode, setPrecisionMode] = useState('method'); // 'instrumental' | 'method' | 'intermediate' | 'reproducibility'
  const [precisionData, setPrecisionData] = useState(DEFAULT_PRECISION);
  const [accuracyMode, setAccuracyMode] = useState('recovery'); // 'trueness' | 'recovery'
  const [accuracyData, setAccuracyData] = useState(DEFAULT_ACCURACY);
  const [sensitivityData, setSensitivityData] = useState(DEFAULT_SENSITIVITY);
  const [robustnessData, setRobustnessData] = useState(DEFAULT_ROBUSTNESS);

  // --- Estado de Persistencia Cloud, Audit Trail & GitHub ---
  const [savedStudies, setSavedStudies] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [modalType, setModalType] = useState(null); // 'studies' | 'audit' | 'csv' | null
  const [csvText, setCsvText] = useState('');
  const [toast, setToast] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(null);

  const notify = (msg, type = 'success') => {
    const safeMsg =
      msg && typeof msg === 'object'
        ? msg?.message || 'Notificación del sistema'
        : String(msg ?? '');
    setToast({ msg: safeMsg, type });
    setTimeout(() => {
      setToast((prev) => (prev && prev.msg === safeMsg ? null : prev));
    }, 3200);
  };

  const handleCopySnippet = (key, text) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedSnippet(key);
    notify('Plantilla copiada al portapapeles.');
    setTimeout(() => setCopiedSnippet(null), 2500);
  };

  // Gestión de hasta 10 analitos simultáneos
  const handleAddAnalyte = () => {
    if (analytes.length >= 10) {
      notify('Se ha alcanzado el límite máximo de 10 analitos simultáneos.', 'error');
      return;
    }
    const nextNum = analytes.length + 1;
    const newId = Date.now();
    const newItem = {
      id: newId,
      name: `Analito ${nextNum}`,
      conc: methodInfo.nominalConc,
      unit: methodInfo.unit,
      slope: sensitivityData.calibrationSlope || 25000,
      recovery: 99.8,
      rsd: 0.65,
      r2: 0.9994
    };
    setAnalytes([...analytes, newItem]);
    setActiveAnalyteId(newId);
    recordAuditEvent('MULTI-ANALITO', `Agregado "${newItem.name}" (${analytes.length + 1}/10 analitos).`);
    notify(`Analito ${nextNum} añadido (${analytes.length + 1}/10).`);
  };

  const handleRemoveAnalyte = (id) => {
    if (analytes.length <= 1) {
      notify('Debe mantenerse al menos 1 analito activo.', 'error');
      return;
    }
    const filtered = analytes.filter((a) => a.id !== id);
    setAnalytes(filtered);
    if (activeAnalyteId === id) {
      setActiveAnalyteId(filtered[0].id);
    }
  };

  const activeAnalyte = analytes.find((a) => a.id === activeAnalyteId) || analytes[0];

  // Aplicar preset instrumental (HPLC, GC, ICP-OES, AAS)
  const handleSelectTechnique = (techKey) => {
    const preset = INSTRUMENT_PRESETS[techKey] || INSTRUMENT_PRESETS.HPLC;
    setTechnique(preset.id);
    setMethodInfo((prev) => ({
      ...prev,
      studyName: preset.studyName,
      analyte: preset.analyte,
      matrix: preset.matrix,
      unit: preset.unit,
      nominalConc: preset.nominalConc
    }));
    setLinearitySystem(preset.systemRows);
    setLinearityMethod(preset.methodRows);
    setPrecisionData((prev) => ({
      ...prev,
      analyteMassFraction: preset.analyteMassFraction,
      instrumental: preset.instrumental,
      method: preset.method
    }));
    setSensitivityData((prev) => ({
      ...prev,
      sigmaBlankOrReg: preset.sigmaBlankOrReg,
      calibrationSlope: preset.calibrationSlope
    }));
    setRobustnessData((prev) => ({
      ...prev,
      factors: preset.factors,
      runs: preset.runs
    }));
    recordAuditEvent('TÉCNICA INSTRUMENTAL', `Dataset cargado para técnica ${preset.shortLabel} (${preset.name}).`);
    notify(`Plantilla cargada para ${preset.shortLabel}.`);
  };

  // ==========================================================================
  // EFECTO 1: INICIALIZACIÓN DE FIREBASE AUTH
  // ==========================================================================
  useEffect(() => {
    if (!auth) {
      setAuthLoading(false);
      return;
    }
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Error autenticando sesión GxP:', err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // ==========================================================================
  // EFECTO 2: CARGA DE PERFIL, ESTUDIOS Y AUDIT TRAIL DESDE FIRESTORE
  // ==========================================================================
  useEffect(() => {
    if (!user || !db) return;

    // 1. Verificar si existe perfil del analista guardado
    const fetchProfile = async () => {
      try {
        const profileRef = doc(db, 'artifacts', appId, 'users', user.uid, 'analystProfile', 'active');
        const snap = await getDoc(profileRef);
        if (snap.exists()) {
          const data = snap.data();
          setAnalystProfile(data);
          setProfileForm(data);
        }
      } catch (err) {
        console.error('Error leyendo perfil:', err);
      }
    };
    fetchProfile();

    // 2. Escuchar estudios guardados
    const studiesCol = collection(db, 'artifacts', appId, 'users', user.uid, 'validationStudies');
    const unsubStudies = onSnapshot(
      studiesCol,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
        setSavedStudies(list);
      },
      (error) => console.error('Error en suscripción de estudios:', error)
    );

    // 3. Escuchar Audit Trail
    const auditCol = collection(db, 'artifacts', appId, 'users', user.uid, 'auditTrail');
    const unsubAudit = onSnapshot(
      auditCol,
      (snapshot) => {
        const logs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        logs.sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''));
        setAuditLogs(logs);
      },
      (error) => console.error('Error en suscripción de Audit Trail:', error)
    );

    return () => {
      unsubStudies();
      unsubAudit();
    };
  }, [user]);

  // Función auxiliar para registrar evento en Audit Trail (21 CFR Part 11 / GxP)
  const recordAuditEvent = async (action, details, profileOverride = null) => {
    const activeProf = profileOverride || analystProfile;
    const entry = {
      timestamp: new Date().toISOString(),
      analystName: activeProf?.fullName || 'Analista',
      analystCode: activeProf?.analystCode || 'N/A',
      role: activeProf?.role || 'Analista',
      framework: frameworkKey,
      action,
      details
    };
    if (user && db) {
      try {
        const auditCol = collection(db, 'artifacts', appId, 'users', user.uid, 'auditTrail');
        await addDoc(auditCol, entry);
      } catch (e) {
        console.error('Error guardando audit trail:', e);
      }
    } else {
      setAuditLogs((prev) => [{ id: crypto.randomUUID(), ...entry }, ...prev]);
    }
  };

  // Guardar registro / inicio de sesión del Analista
  const handleRegisterAnalyst = async (e) => {
    e.preventDefault();
    if (!profileForm.fullName.trim() || !profileForm.analystCode.trim()) {
      notify('Por favor ingrese el Nombre Completo y Código de Analista.', 'error');
      return;
    }
    const newProfile = {
      ...profileForm,
      registeredAt: new Date().toISOString(),
      uid: user?.uid || 'local-session'
    };
    setAnalystProfile(newProfile);

    if (user && db) {
      try {
        const profileRef = doc(db, 'artifacts', appId, 'users', user.uid, 'analystProfile', 'active');
        await setDoc(profileRef, newProfile);
        await recordAuditEvent(
          'INICIO DE SESIÓN GxP',
          `Analista ${newProfile.fullName} (${newProfile.analystCode}) autenticado en ${newProfile.department}.`,
          newProfile
        );
      } catch (err) {
        console.error('Error guardando perfil en la nube:', err);
      }
    }
    notify(`Bienvenido(a), ${newProfile.fullName}. Sesión GxP iniciada.`);
  };

  // Guardar Estudio Completo en Firestore
  const handleSaveStudy = async () => {
    if (!analystProfile) return;
    setIsSaving(true);
    try {
      const payload = {
        studyName: methodInfo.studyName,
        analyte: methodInfo.analyte,
        frameworkKey,
        updatedAt: new Date().toISOString(),
        analystName: analystProfile.fullName,
        analystCode: analystProfile.analystCode,
        payloadJson: JSON.stringify({
          methodInfo,
          specificityData,
          linearitySystem,
          linearityMethod,
          precisionData,
          accuracyData,
          sensitivityData,
          robustnessData
        })
      };

      if (user && db) {
        const studiesCol = collection(db, 'artifacts', appId, 'users', user.uid, 'validationStudies');
        await addDoc(studiesCol, payload);
        await recordAuditEvent(
          'GUARDADO DE ESTUDIO',
          `Estudio "${methodInfo.studyName}" almacenado bajo lineamiento ${currentFramework.code}.`
        );
        notify('Estudio de validación guardado con firma de auditoría.');
      } else {
        setSavedStudies((prev) => [{ id: crypto.randomUUID(), ...payload }, ...prev]);
        notify('Estudio almacenado en memoria de sesión.');
      }
    } catch (err) {
      console.error('Error al guardar estudio:', err);
      notify('Error al guardar el estudio.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Cargar Estudio Guardado
  const handleLoadStudy = async (study) => {
    try {
      const parsed = JSON.parse(study.payloadJson);
      if (parsed.methodInfo) setMethodInfo(parsed.methodInfo);
      if (parsed.specificityData) setSpecificityData(parsed.specificityData);
      if (parsed.linearitySystem) setLinearitySystem(parsed.linearitySystem);
      if (parsed.linearityMethod) setLinearityMethod(parsed.linearityMethod);
      if (parsed.precisionData) setPrecisionData(parsed.precisionData);
      if (parsed.accuracyData) setAccuracyData(parsed.accuracyData);
      if (parsed.sensitivityData) setSensitivityData(parsed.sensitivityData);
      if (parsed.robustnessData) setRobustnessData(parsed.robustnessData);
      if (study.frameworkKey) setFrameworkKey(study.frameworkKey);

      await recordAuditEvent(
        'CARGA DE ESTUDIO',
        `Se restauró la data cruda del estudio "${study.studyName}".`
      );
      setModalType(null);
      notify(`Estudio "${study.studyName}" cargado correctamente.`);
    } catch (err) {
      notify('Error al leer el archivo del estudio.', 'error');
    }
  };

  const handleDeleteStudy = async (study) => {
    if (user && db && study.id) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'validationStudies', study.id));
        await recordAuditEvent('ELIMINACIÓN DE ESTUDIO', `Registro eliminado: "${study.studyName}".`);
        notify('Estudio eliminado del repositorio.');
      } catch (err) {
        notify('No fue posible eliminar el estudio.', 'error');
      }
    }
  };

  // Restaurar Data de Ejemplo con 1 clic
  const handleLoadDemoData = async () => {
    setMethodInfo(DEFAULT_METHOD_INFO);
    setSpecificityData(DEFAULT_SPECIFICITY);
    setForcedDegradation([
      { id: 'acid', stress: 'Estrés Ácido (HCl)', condition: '0.1 M HCl, 60 °C, 2 h', assayAfter: 88.4, minRsDegradants: 2.35, purityPass: true },
      { id: 'base', stress: 'Estrés Básico (NaOH)', condition: '0.1 M NaOH, 60 °C, 2 h', assayAfter: 86.1, minRsDegradants: 2.18, purityPass: true },
      { id: 'oxidative', stress: 'Agente Oxidativo (H₂O₂)', condition: '3% H₂O₂, Temp. Amb., 4 h', assayAfter: 90.2, minRsDegradants: 2.64, purityPass: true },
      { id: 'thermal', stress: 'Proceso Térmico', condition: 'Horno seco 80 °C, 24 h', assayAfter: 94.8, minRsDegradants: 3.10, purityPass: true },
      { id: 'photolytic', stress: 'Proceso Fotolítico (ICH Q1B)', condition: 'Luz UV/Visible 1.2M lux·h', assayAfter: 92.5, minRsDegradants: 2.48, purityPass: true }
    ]);
    setLinearitySystem(DEFAULT_LINEARITY_SYSTEM);
    setLinearityMethod(DEFAULT_LINEARITY_METHOD);
    setPrecisionData(DEFAULT_PRECISION);
    setAccuracyData(DEFAULT_ACCURACY);
    setSensitivityData(DEFAULT_SENSITIVITY);
    setRobustnessData(DEFAULT_ROBUSTNESS);
    await recordAuditEvent('RESTAURACIÓN DEMO', 'Se restauraron los datos crudos de ejemplo.');
    notify('Datos de ejemplo restaurados.');
  };

  // ==========================================================================
  // MOTORES ESTADÍSTICOS POR PARÁMETRO
  // ==========================================================================

  // 1. ESPECIFICIDAD Y SELECTIVIDAD (INCLUYENDO DEGRADACIÓN FORZADA)
  const specificityCalc = useMemo(() => {
    const s = specificityData;
    const blankInterfLOQ = s.loqSignal > 0 ? (s.blankSignal / s.loqSignal) * 100 : 0;
    const placeboInterfLOQ = s.loqSignal > 0 ? (s.placeboSignal / s.loqSignal) * 100 : 0;
    const placeboInterfStd = s.standardSignal > 0 ? (s.placeboSignal / s.standardSignal) * 100 : 0;
    const discrepancySpiked = s.standardSignal > 0 ? (Math.abs(s.spikedSignal - s.standardSignal) / s.standardSignal) * 100 : 0;
    const matrixSlopeDiff = s.slopeStandard > 0 ? (Math.abs(s.slopeMatrix - s.slopeStandard) / s.slopeStandard) * 100 : 0;
    const peakPure = s.degradedPurityAngle < s.degradedPurityThreshold;
    const resolutionPass = s.criticalResolution >= currentFramework.minResolution;
    const interferencePass = blankInterfLOQ <= currentFramework.maxInterferenceLOQ && placeboInterfLOQ <= currentFramework.maxInterferenceLOQ;
    const matrixPass = matrixSlopeDiff <= (frameworkKey === 'EURACHEM' ? 3.0 : 5.0);

    const stressEvaluations = forcedDegradation.map((st) => {
      const degPct = Math.max(0, 100 - Number(st.assayAfter || 0));
      const inTargetWindow = degPct >= 5 && degPct <= 20;
      const rsOk = Number(st.minRsDegradants || 0) >= currentFramework.minResolution;
      const pass = Boolean(st.purityPass) && rsOk;
      return { ...st, degPct, inTargetWindow, rsOk, pass };
    });
    const forcedDegradationPass = stressEvaluations.every((item) => item.pass);

    const overallPass =
      selectivityMode === 'forced_degradation'
        ? forcedDegradationPass
        : interferencePass && peakPure && resolutionPass && matrixPass;

    return {
      blankInterfLOQ,
      placeboInterfLOQ,
      placeboInterfStd,
      discrepancySpiked,
      matrixSlopeDiff,
      peakPure,
      resolutionPass,
      interferencePass,
      matrixPass,
      stressEvaluations,
      forcedDegradationPass,
      overallPass
    };
  }, [specificityData, currentFramework, frameworkKey, selectivityMode, forcedDegradation]);

  // 2. LINEALIDAD (FUNCIÓN REUTILIZABLE PARA SISTEMA Y MÉTODO)
  const computeLinearityStats = (rows, minR2Target, maxCochranTarget = true) => {
    const points = [];
    const levelStats = [];

    rows.forEach((row) => {
      const x = Number(row.conc) || 0;
      const reps = [Number(row.r1), Number(row.r2), Number(row.r3)].filter((v) => !isNaN(v) && v > 0);
      reps.forEach((y) => points.push({ x, y }));
      if (reps.length > 0) {
        const m = mean(reps);
        const sd = stdDev(reps);
        const variance = Math.pow(sd, 2);
        const responseFactor = x > 0 ? m / x : 0;
        levelStats.push({
          level: row.level,
          conc: x,
          n: reps.length,
          meanY: m,
          sd,
          rsd: m > 0 ? (sd / m) * 100 : 0,
          variance,
          responseFactor
        });
      }
    });

    const N = points.length;
    if (N < 3) {
      return { valid: false, overallPass: false };
    }

    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    const xBar = mean(xs);
    const yBar = mean(ys);

    let Sxx = 0;
    let Syy = 0;
    let Sxy = 0;
    for (let i = 0; i < N; i++) {
      const dx = xs[i] - xBar;
      const dy = ys[i] - yBar;
      Sxx += dx * dx;
      Syy += dy * dy;
      Sxy += dx * dy;
    }

    const slope = Sxx !== 0 ? Sxy / Sxx : 0;
    const intercept = yBar - slope * xBar;
    const r = Sxx > 0 && Syy > 0 ? Sxy / Math.sqrt(Sxx * Syy) : 0;
    const r2 = r * r;

    // Residuales y ANOVA de Regresión
    let SSres = 0;
    const chartCalibration = [];
    const chartResiduals = [];

    points.forEach((p, idx) => {
      const yHat = slope * p.x + intercept;
      const res = p.y - yHat;
      SSres += res * res;
      chartResiduals.push({ id: idx + 1, x: p.x, residual: Number(res.toFixed(2)) });
    });

    levelStats.forEach((ls) => {
      chartCalibration.push({
        conc: ls.conc,
        observedMean: Number(ls.meanY.toFixed(1)),
        predicted: Number((slope * ls.conc + intercept).toFixed(1))
      });
    });

    const dfReg = 1;
    const dfRes = Math.max(1, N - 2);
    const SSreg = Syy - SSres;
    const MSreg = SSreg / dfReg;
    const MSres = SSres / dfRes;
    const syx = Math.sqrt(MSres); // Error típico de la regresión
    const Fcalc = MSres > 0 ? MSreg / MSres : 99999;
    const Fcrit = getFCritical95(1, dfRes);

    // Errores estándar y pruebas t de pendiente e intercepto
    const sb = Sxx > 0 ? syx / Math.sqrt(Sxx) : 0;
    const sa = syx * Math.sqrt(1 / N + (xBar * xBar) / (Sxx || 1));
    const tSlope = sb > 0 ? Math.abs(slope) / sb : 0;
    const tIntercept = sa > 0 ? Math.abs(intercept) / sa : 0;
    const tCrit = getTCritical95(dfRes);

    // Porcentaje de sesgo del intercepto al 100% de concentración nominal
    const yAt100 = slope * methodInfo.nominalConc + intercept;
    const interceptPctNominal = yAt100 !== 0 ? (Math.abs(intercept) / yAt100) * 100 : 0;

    // Prueba G de Cochran para homocedasticidad de varianzas
    const variances = levelStats.map((l) => l.variance);
    const sumVar = variances.reduce((a, b) => a + b, 0);
    const maxVar = variances.length > 0 ? Math.max(...variances) : 0;
    const cochranC = sumVar > 0 ? maxVar / sumVar : 0;
    const cochranCrit = getCochranCritical95(levelStats.length, 3);
    const homoscedastic = cochranC <= cochranCrit;

    // %RSD de factores de respuesta
    const rfRsd = rsd(levelStats.map((l) => l.responseFactor));

    const r2Pass = r2 >= minR2Target;
    const slopeSignificant = tSlope > tCrit && Fcalc > Fcrit;
    const interceptPass = tIntercept <= tCrit || interceptPctNominal <= 2.0;
    const overallPass = r2Pass && slopeSignificant && (maxCochranTarget ? homoscedastic : true);

    return {
      valid: true,
      N,
      slope,
      intercept,
      r,
      r2,
      syx,
      sb,
      sa,
      tSlope,
      tIntercept,
      tCrit,
      SSreg,
      SSres,
      Fcalc,
      Fcrit,
      interceptPctNominal,
      cochranC,
      cochranCrit,
      homoscedastic,
      rfRsd,
      levelStats,
      chartCalibration,
      chartResiduals,
      r2Pass,
      slopeSignificant,
      interceptPass,
      overallPass
    };
  };

  const linSystemStats = useMemo(
    () => computeLinearityStats(linearitySystem, currentFramework.minR2),
    [linearitySystem, currentFramework, methodInfo.nominalConc]
  );

  const linMethodStats = useMemo(
    () => computeLinearityStats(linearityMethod, currentFramework.minR2),
    [linearityMethod, currentFramework, methodInfo.nominalConc]
  );

  const activeLinStats = linearityMode === 'system' ? linSystemStats : linMethodStats;
  const activeLinRows = linearityMode === 'system' ? linearitySystem : linearityMethod;
  const setActiveLinRows = linearityMode === 'system' ? setLinearitySystem : setLinearityMethod;

  // 3. PRECISIÓN (4 SUB-MODOS + ANOVA + HORRAT + LÍMITES EURACHEM r y R)
  const precisionStats = useMemo(() => {
    const cMass = Math.max(0.000001, Number(precisionData.analyteMassFraction) || 0.05);
    // Ecuación de Horwitz: PRSD_R = 2 * C^(-0.1505)
    const horwitzPRSD = 2 * Math.pow(cMass, -0.1505);

    // Helper para un vector simple (Instrumental / Método)
    const calcSimple = (arr, maxRsdAllowed, isRepeatability = true) => {
      const n = arr.length;
      const m = mean(arr);
      const s = stdDev(arr);
      const cv = rsd(arr);
      const tCrit = getTCritical95(n - 1);
      const ciHalf = n > 0 ? (tCrit * s) / Math.sqrt(n) : 0;
      const limit28 = 2.8 * s; // r = 2.8 * sr (Eurachem / ISO 5725)
      // HorRat para repetibilidad usa 0.66 * PRSD_R; para reproducibilidad usa PRSD_R
      const denomHorwitz = isRepeatability ? 0.66 * horwitzPRSD : horwitzPRSD;
      const horRat = denomHorwitz > 0 ? cv / denomHorwitz : 0;
      const pass = cv <= maxRsdAllowed;
      return { n, mean: m, s, cv, ciLow: m - ciHalf, ciHigh: m + ciHalf, limit28, horRat, horwitzPRSD, maxRsdAllowed, pass };
    };

    // Helper ANOVA de 1 vía para Precisión Intermedia y Reproducibilidad
    const calcAnovaGroups = (groups, maxRsdAllowed) => {
      const allValues = groups.flatMap((g) => g.values);
      const N = allValues.length;
      const k = groups.length;
      const grandMean = mean(allValues);

      let SSbetween = 0;
      let SSwithin = 0;
      groups.forEach((g) => {
        const gm = mean(g.values);
        SSbetween += g.values.length * Math.pow(gm - grandMean, 2);
        g.values.forEach((v) => {
          SSwithin += Math.pow(v - gm, 2);
        });
      });

      const dfBetween = Math.max(1, k - 1);
      const dfWithin = Math.max(1, N - k);
      const MSbetween = SSbetween / dfBetween;
      const MSwithin = SSwithin / dfWithin;
      const Fcalc = MSwithin > 0 ? MSbetween / MSwithin : 0;
      const Fcrit = getFCritical95(dfBetween, dfWithin);

      const nPerGroup = N / k;
      const sr = Math.sqrt(MSwithin); // Repetibilidad intra-grupo
      const sBetweenSq = Math.max(0, (MSbetween - MSwithin) / nPerGroup);
      const sR = Math.sqrt(MSwithin + sBetweenSq); // Desviación total combinada (Intermedia o Reproducibilidad)
      const cvTotal = grandMean !== 0 ? (sR / Math.abs(grandMean)) * 100 : 0;
      const tCrit = getTCritical95(N - 1);
      const ciHalf = (tCrit * sR) / Math.sqrt(N);

      const limit_r = 2.8 * sr;
      const limit_R = 2.8 * sR;
      const horRat = horwitzPRSD > 0 ? cvTotal / horwitzPRSD : 0;
      const pass = cvTotal <= maxRsdAllowed && horRat <= 2.0;

      return {
        N,
        k,
        grandMean,
        sr,
        sR,
        cvTotal,
        ciLow: grandMean - ciHalf,
        ciHigh: grandMean + ciHalf,
        MSbetween,
        MSwithin,
        Fcalc,
        Fcrit,
        limit_r,
        limit_R,
        horRat,
        horwitzPRSD,
        maxRsdAllowed,
        pass
      };
    };

    const inst = calcSimple(precisionData.instrumental, currentFramework.maxRSDSystem, true);
    const meth = calcSimple(precisionData.method, currentFramework.maxRSDMethod, true);
    const inter = calcAnovaGroups(precisionData.intermediate, currentFramework.maxRSDIntermediate);
    const repro = calcAnovaGroups(precisionData.reproducibility, currentFramework.maxRSDIntermediate + 0.5);

    return {
      inst,
      meth,
      inter,
      repro,
      overallPass: inst.pass && meth.pass && inter.pass
    };
  }, [precisionData, currentFramework]);

  // 4. EXACTITUD (VERACIDAD CRM Y RECUPERACIÓN EN MATRIZ DOPADA)
  const accuracyStats = useMemo(() => {
    // Modo A: Veracidad frente a CRM (Eurachem / ICH)
    const crmArr = accuracyData.crmMeasurements;
    const nCrm = crmArr.length;
    const meanCrm = mean(crmArr);
    const sdCrm = stdDev(crmArr);
    const rsdCrm = rsd(crmArr);
    const refVal = Number(accuracyData.crmValue) || 100;
    const uRef = Number(accuracyData.crmUncertainty) || 0;
    const absBias = meanCrm - refVal;
    const relBiasPct = refVal !== 0 ? (absBias / refVal) * 100 : 0;

    // Prueba t frente a CRM considerando incertidumbre combinada
    const seCombined = Math.sqrt((sdCrm * sdCrm) / Math.max(1, nCrm) + Math.pow(uRef / 2, 2));
    const tCrmCalc = seCombined > 0 ? Math.abs(absBias) / seCombined : 0;
    const tCrmCrit = getTCritical95(nCrm - 1);
    const truenessPass =
      meanCrm >= currentFramework.recoveryMin &&
      meanCrm <= currentFramework.recoveryMax &&
      (tCrmCalc <= tCrmCrit || Math.abs(relBiasPct) <= 1.5);

    // Modo B: Recuperación en Matriz Dopada (80%, 100%, 120%)
    const allRecoveries = [];
    const levelResults = accuracyData.spikedLevels.map((lvl) => {
      const added = Number(lvl.added) || 1;
      const founds = [Number(lvl.f1), Number(lvl.f2), Number(lvl.f3)];
      const recs = founds.map((f) => (f / added) * 100);
      recs.forEach((r) => allRecoveries.push(r));
      const m = mean(recs);
      const s = stdDev(recs);
      return {
        ...lvl,
        recs,
        meanRec: m,
        sdRec: s,
        rsdRec: m > 0 ? (s / m) * 100 : 0,
        variance: s * s,
        levelPass: m >= currentFramework.recoveryMin && m <= currentFramework.recoveryMax
      };
    });

    const globalMean = mean(allRecoveries);
    const globalSd = stdDev(allRecoveries);
    const globalRsd = rsd(allRecoveries);
    const nTotal = allRecoveries.length;
    const tRecCalc = globalSd > 0 ? (Math.abs(globalMean - 100) * Math.sqrt(nTotal)) / globalSd : 0;
    const tRecCrit = getTCritical95(nTotal - 1);

    const sumVar = levelResults.reduce((acc, l) => acc + l.variance, 0);
    const maxVar = Math.max(...levelResults.map((l) => l.variance), 0);
    const cochranG = sumVar > 0 ? maxVar / sumVar : 0;
    const cochranGCrit = getCochranCritical95(levelResults.length, 3);

    const recoveryPass =
      globalMean >= currentFramework.recoveryMin &&
      globalMean <= currentFramework.recoveryMax &&
      globalRsd <= currentFramework.maxRSDMethod &&
      cochranG <= cochranGCrit;

    return {
      trueness: {
        nCrm,
        meanCrm,
        sdCrm,
        rsdCrm,
        absBias,
        relBiasPct,
        tCrmCalc,
        tCrmCrit,
        pass: truenessPass
      },
      recovery: {
        levelResults,
        globalMean,
        globalSd,
        globalRsd,
        tRecCalc,
        tRecCrit,
        cochranG,
        cochranGCrit,
        pass: recoveryPass
      },
      overallPass: accuracyMode === 'trueness' ? truenessPass : recoveryPass
    };
  }, [accuracyData, currentFramework, accuracyMode]);

  // 5. SENSIBILIDAD (LOD Y LOQ)
  const sensitivityStats = useMemo(() => {
    const s = sensitivityData;
    // 1. Por Desviación Estándar / Pendiente (ICH Q2(R2) / USP)
    const slope = Number(s.calibrationSlope) > 0 ? Number(s.calibrationSlope) : 1;
    const sigma = Number(s.sigmaBlankOrReg) || 0;
    const lodReg = (3.3 * sigma) / slope;
    const loqReg = (10.0 * sigma) / slope;

    // 2. Por Relación Señal / Ruido (S/N)
    const snLodPass = Number(s.snRatioLOD) >= 3.0;
    const snLoqPass = Number(s.snRatioLOQ) >= 10.0;

    // 3. Verificación Experimental en LOQ (Eurachem / USP <1225>)
    const expArr = s.loqExperimentalRecoveries;
    const expMean = mean(expArr);
    const expRsd = rsd(expArr);
    const expPass = expRsd <= currentFramework.loqMaxRSD && expMean >= 85.0 && expMean <= 115.0;

    let activePass = true;
    if (s.mode === 'regression') activePass = loqReg < methodInfo.nominalConc * 0.2 && expPass;
    if (s.mode === 'sn') activePass = snLodPass && snLoqPass;
    if (s.mode === 'experimental') activePass = expPass;

    return {
      lodReg,
      loqReg,
      snLodPass,
      snLoqPass,
      expMean,
      expRsd,
      expPass,
      overallPass: activePass
    };
  }, [sensitivityData, currentFramework, methodInfo.nominalConc]);

  // 6. ROBUSTEZ (DISEÑO DE YOUDEN-STEINER DE 8 ENSAYOS PARA 7 FACTORES)
  const robustnessStats = useMemo(() => {
    // Matriz estándar de signos para los 8 ensayos del diseño de Youden-Steiner
    // Orden de mayúsculas (nivel alto +1) vs minúsculas (nivel bajo -1)
    const signMatrix = [
      // F1(A), F2(B), F3(C), F4(D), F5(E), F6(F), F7(G)
      [+1, +1, +1, +1, +1, +1, +1], // Run 1: A B C D E F G
      [+1, +1, -1, +1, -1, -1, -1], // Run 2: A B c D e f g
      [+1, -1, +1, -1, +1, -1, -1], // Run 3: A b C d E f g
      [+1, -1, -1, -1, -1, +1, +1], // Run 4: A b c d e F G
      [-1, +1, +1, -1, -1, +1, -1], // Run 5: a B C d e F g
      [-1, +1, -1, -1, +1, -1, +1], // Run 6: a B c d E f G
      [-1, -1, +1, +1, -1, -1, +1], // Run 7: a b C D e f G
      [-1, -1, -1, +1, +1, +1, -1]  // Run 8: a b c D E F g
    ];

    const sMethod = Math.max(0.05, Number(robustnessData.methodStdDev) || 0.5);
    // Criterio crítico de Youden-Steiner: |Di| <= s * sqrt(2)
    const criticalLimit = sMethod * Math.SQRT2;

    const effects = robustnessData.factors.map((factor, fIdx) => {
      let sumHigh = 0;
      let sumLow = 0;
      robustnessData.runs.forEach((r, rIdx) => {
        const val = Number(r.result) || 0;
        if (signMatrix[rIdx][fIdx] === 1) sumHigh += val;
        else sumLow += val;
      });
      const avgHigh = sumHigh / 4;
      const avgLow = sumLow / 4;
      const diff = avgHigh - avgLow;
      const absEffect = Math.abs(diff);
      const isCritical = absEffect > criticalLimit;
      return {
        ...factor,
        avgHigh,
        avgLow,
        diff,
        absEffect: Number(absEffect.toFixed(3)),
        isCritical
      };
    });

    const criticalCount = effects.filter((e) => e.isCritical).length;
    const runValues = robustnessData.runs.map((r) => Number(r.result) || 0);
    const pooledRsd = rsd(runValues);

    return {
      criticalLimit,
      effects,
      criticalCount,
      pooledMean: mean(runValues),
      pooledRsd,
      overallPass: criticalCount === 0
    };
  }, [robustnessData]);

  // ==========================================================================
  // IMPORTADOR RÁPIDO DE CSV PARA LINEALIDAD
  // ==========================================================================
  const handleImportLinearityCSV = () => {
    const lines = csvText
      .trim()
      .split(/\r?\n/)
      .filter((l) => l.trim().length > 0);
    if (lines.length < 3) {
      notify('Ingrese al menos 3 niveles con formato: Nivel, Conc, Rep1, Rep2, Rep3', 'error');
      return;
    }
    const parsedRows = [];
    lines.forEach((line, idx) => {
      const cols = line.split(/[,\t;]+/).map((c) => c.trim());
      // Ignorar encabezado si la segunda columna no es numérica
      if (idx === 0 && isNaN(Number(cols[1]))) return;
      if (cols.length >= 4) {
        parsedRows.push({
          id: idx + 1,
          level: cols[0] || `Nivel ${idx + 1}`,
          conc: Number(cols[1]) || 0,
          r1: Number(cols[2]) || 0,
          r2: Number(cols[3]) || 0,
          r3: cols[4] !== undefined ? Number(cols[4]) : Number(cols[3]) || 0
        });
      }
    });

    if (parsedRows.length < 3) {
      notify('No se detectaron suficientes filas numéricas válidas.', 'error');
      return;
    }
    setActiveLinRows(parsedRows);
    setModalType(null);
    setCsvText('');
    recordAuditEvent('IMPORTACIÓN CSV', `Importados ${parsedRows.length} niveles en Linealidad (${linearityMode}).`);
    notify(`Se importaron ${parsedRows.length} niveles de concentración correctamente.`);
  };

  // ==========================================================================
  // PANTALLA DE CARGA INICIAL
  // ==========================================================================
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white p-6">
        <FlaskConical className="w-12 h-12 text-teal-400 animate-bounce mb-4" />
        <h1 className="text-xl font-bold tracking-wide">Inicializando Entorno AnalytiVal GxP...</h1>
        <p className="text-sm text-slate-400 mt-1">Verificando credenciales de integridad de datos y conexión segura</p>
      </div>
    );
  }

  // ==========================================================================
  // PANTALLA 1: REGISTRO E INICIO DE SESIÓN DEL ANALISTA (ANTES DE DATA CRUDA)
  // ==========================================================================
  if (!analystProfile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 flex items-center justify-center p-4 sm:p-8">
        <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200">
          {/* Panel Izquierdo Informativo GxP */}
          <div className="lg:col-span-5 bg-slate-900 text-white p-8 flex flex-col justify-between relative overflow-hidden">
            <div>
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-300 text-xs font-semibold mb-6">
                <ShieldCheck className="w-4 h-4" />
                Cumplimiento GxP • ALCOA+ Ready
              </div>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-2xl bg-teal-500 text-slate-950 shadow-lg shadow-teal-500/30">
                  <FlaskConical className="w-8 h-8" />
                </div>
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight">AnalytiVal GxP</h1>
                  <p className="text-xs text-teal-300 font-medium">Software Quimiométrico de Validación</p>
                </div>
              </div>
              <p className="text-slate-300 text-sm leading-relaxed mt-4">
                Plataforma integral para la evaluación estadística de data cruda en validación y verificación de procedimientos analíticos bajo estándares internacionales:
              </p>

              <div className="mt-6 space-y-3">
                {[
                  { badge: 'USP <1225>', desc: 'Validación de Procedimientos Farmacopeicos' },
                  { badge: 'USP <1226>', desc: 'Verificación de Métodos Compendiales' },
                  { badge: 'ICH Q2(R2)', desc: 'Guía Armonizada de Validación Analítica' },
                  { badge: 'Eurachem', desc: 'Adecuación al Uso, HorRat, Límites r / R y CRM' }
                ].map((item) => (
                  <div key={item.badge} className="flex items-center gap-3 bg-slate-800/70 border border-slate-700/70 rounded-xl p-3">
                    <span className="px-2.5 py-1 rounded-md bg-teal-500/20 text-teal-300 font-mono text-xs font-bold shrink-0">
                      {item.badge}
                    </span>
                    <span className="text-xs text-slate-200">{item.desc}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
              <span>Trazabilidad de Auditoría Activa</span>
              <span className="font-mono text-teal-400">v3.2 Web/GitHub</span>
            </div>
          </div>

          {/* Panel Derecho: Formulario de Registro del Analista */}
          <div className="lg:col-span-7 p-8 sm:p-10 bg-white">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <UserCheck className="w-6 h-6 text-teal-600" />
                Registro de Sesión del Analista
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                De acuerdo con las Buenas Prácticas de Laboratorio (BPL/GMP), regístrese antes de ingresar o procesar datos crudos de validación.
              </p>
            </div>

            <form onSubmit={handleRegisterAnalyst} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Nombre Completo del Analista *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Q.F. Camila Restrepo"
                    value={profileForm.fullName}
                    onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    ID / Código de Analista *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. ANL-QC-042"
                    value={profileForm.analystCode}
                    onChange={(e) => setProfileForm({ ...profileForm, analystCode: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 font-mono text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Cargo / Rol GxP
                  </label>
                  <select
                    value={profileForm.role}
                    onChange={(e) => setProfileForm({ ...profileForm, role: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 text-sm bg-white focus:ring-2 focus:ring-teal-500 outline-none"
                  >
                    <option value="Analista de Validaciones QC">Analista de Validaciones QC</option>
                    <option value="Analista I+D Analítico">Analista I+D Analítico</option>
                    <option value="Revisor Control de Calidad">Revisor Control de Calidad</option>
                    <option value="Aseguramiento de Calidad (QA)">Aseguramiento de Calidad (QA)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Técnica / Instrumento Principal
                  </label>
                  <select
                    value={profileForm.instrument}
                    onChange={(e) => setProfileForm({ ...profileForm, instrument: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 text-sm bg-white focus:ring-2 focus:ring-teal-500 outline-none"
                  >
                    <option value="HPLC-DAD / UHPLC">HPLC-DAD / UHPLC</option>
                    <option value="GC-FID / GC-MS">GC-FID / GC-MS</option>
                    <option value="Espectrofotometría UV-Vis">Espectrofotometría UV-Vis</option>
                    <option value="ICP-OES / ICP-MS">ICP-OES / ICP-MS</option>
                    <option value="Valoración Potenciométrica">Valoración Potenciométrica</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Laboratorio / Área Operativa
                </label>
                <input
                  type="text"
                  value={profileForm.department}
                  onChange={(e) => setProfileForm({ ...profileForm, department: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600 flex items-start gap-2.5">
                <ClipboardCheck className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                <div>
                  Al iniciar sesión se vinculará su firma electrónica básica (<span className="font-mono font-semibold">{user?.uid || 'Sesión Segura'}</span>) a los cálculos y reportes de validación generados en este espacio de trabajo.
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  className="flex-1 py-3 px-5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm shadow-lg shadow-teal-600/25 transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShieldCheck className="w-5 h-5" />
                  Autenticar Analista e Iniciar Evaluación
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileForm({
                      fullName: 'Dra. Laura Gómez Restrepo',
                      analystCode: 'ANL-USP-108',
                      role: 'Analista de Validaciones QC',
                      department: 'Desarrollo y Validación Analítica',
                      instrument: 'HPLC-DAD / UHPLC'
                    });
                  }}
                  className="py-3 px-4 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold text-xs transition cursor-pointer"
                >
                  Autocompletar Demo
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // MENÚ DE MÓDULOS ANALÍTICOS
  // ==========================================================================
  const navItems = [
    { id: 'specificity', label: '1. Especificidad y Selectividad', icon: Microscope, pass: specificityCalc.overallPass },
    { id: 'linearity_sys', label: '2. Linealidad del Sistema', icon: TrendingUp, pass: linSystemStats.overallPass },
    { id: 'linearity_met', label: '3. Linealidad del Método', icon: Activity, pass: linMethodStats.overallPass },
    { id: 'precision_inst', label: '4. Repetibilidad Instrumental', icon: Cpu, pass: precisionStats.inst.pass },
    { id: 'precision_met', label: '5. Repetibilidad del Método', icon: Target, pass: precisionStats.meth.pass },
    { id: 'precision_int', label: '6. Precisión Intermedia', icon: Layers, pass: precisionStats.inter.pass },
    { id: 'precision_rep', label: '7. Reproducibilidad', icon: Award, pass: precisionStats.repro.pass },
    { id: 'accuracy', label: '8. Exactitud (CRM / Recobro)', icon: Crosshair, pass: accuracyStats.overallPass },
    { id: 'sensitivity', label: '9. Sensibilidad (LOD y LOQ)', icon: Gauge, pass: sensitivityStats.overallPass },
    { id: 'robustness', label: '10. Robustez (Youden-Steiner)', icon: Sliders, pass: robustnessStats.overallPass },
    { id: 'report', label: 'Dictamen y Reporte Global', icon: FileCheck2, pass: null },
    { id: 'github', label: 'Arquitectura & GitHub', icon: GitBranch, pass: null }
  ];

  // ==========================================================================
  // PANTALLA PRINCIPAL DE EVALUACIÓN DE VALIDACIÓN ANALÍTICA
  // ==========================================================================
  return (
    <div className="min-h-screen bg-amber-50/40 text-slate-950 flex flex-col">
      {/* Notificación flotante Toast */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-2xl border-2 text-sm font-bold flex items-center gap-2.5 print:hidden ${
            toast.type === 'error'
              ? 'bg-slate-950 text-amber-300 border-amber-400'
              : 'bg-slate-950 text-amber-300 border-blue-500'
          }`}
        >
          {toast.type === 'error' ? <AlertTriangle className="w-4 h-4 text-amber-400" /> : <CheckCircle2 className="w-4 h-4 text-blue-400" />}
          {toast.msg}
        </div>
      )}

      {/* BARRA SUPERIOR NEGRO + AZUL + AMARILLO */}
      <header className="bg-slate-950 text-white border-b-4 border-amber-400 sticky top-0 z-30 print:hidden">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          {/* Marca, Repo GitHub y Analista */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-600 text-amber-300 shadow-lg border border-amber-400/50">
              <FlaskConical className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight text-amber-300">AnalytiVal GxP</span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-blue-900 text-amber-200 font-mono border border-blue-500">
                  {analystProfile.analystCode}
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-mono font-extrabold">
                  Analitos: {analytes.length}/10
                </span>
                <a
                  href={GITHUB_REPO_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-slate-900 hover:bg-blue-950 text-blue-300 font-mono border border-blue-700 transition"
                  title="Abrir repositorio en GitHub"
                >
                  <GitBranch className="w-3 h-3 text-amber-400" />
                  {GITHUB_REPO_SLUG}
                </a>
              </div>
              <p className="text-xs text-slate-300">
                {analystProfile.fullName} • <span className="text-amber-300 font-semibold">{analystProfile.role} ({INSTRUMENT_PRESETS[technique]?.shortLabel || analystProfile.instrument})</span>
              </p>
            </div>
          </div>

          {/* Controles Globales: Técnica, Normativa y Persistencia */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center bg-slate-900 border border-blue-600 rounded-xl px-2.5 py-1.5">
              <Cpu className="w-3.5 h-3.5 text-amber-400 mr-1.5 shrink-0" />
              <select
                value={technique}
                onChange={(e) => handleSelectTechnique(e.target.value)}
                className="bg-transparent text-xs font-bold text-white outline-none cursor-pointer"
                title="Seleccionar técnica instrumental"
              >
                <option value="HPLC" className="bg-slate-950">HPLC / UHPLC</option>
                <option value="GC" className="bg-slate-950">GC / GC-FID</option>
                <option value="ICP_OES" className="bg-slate-950">ICP-OES</option>
                <option value="AAS" className="bg-slate-950">AAS</option>
              </select>
            </div>

            <div className="flex items-center bg-slate-900 border border-amber-400/70 rounded-xl px-2.5 py-1.5">
              <BookOpen className="w-3.5 h-3.5 text-amber-400 mr-1.5 shrink-0" />
              <select
                value={frameworkKey}
                onChange={(e) => {
                  setFrameworkKey(e.target.value);
                  recordAuditEvent('CAMBIO DE MARCO NORMATIVO', `Marco ajustado a ${FRAMEWORKS[e.target.value].code}`);
                }}
                className="bg-transparent text-xs font-bold text-amber-300 outline-none cursor-pointer"
              >
                <option value="USP_1225" className="bg-slate-950 text-white">USP &lt;1225&gt; Validación</option>
                <option value="USP_1226" className="bg-slate-950 text-white">USP &lt;1226&gt; Verificación</option>
                <option value="ICH_Q2R2" className="bg-slate-950 text-white">ICH Q2(R2)</option>
                <option value="EURACHEM" className="bg-slate-950 text-white">Guía Eurachem</option>
              </select>
            </div>

            <button
              onClick={handleLoadDemoData}
              title="Restaurar datos crudos de ejemplo"
              className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden md:inline">Precargar Demo</span>
            </button>

            <button
              onClick={handleSaveStudy}
              disabled={isSaving}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-amber-200 border border-amber-400/50 text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Guardar Estudio
            </button>

            <button
              onClick={() => setModalType('studies')}
              className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-blue-700 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5 text-amber-400" />
              <span>Estudios ({savedStudies.length})</span>
            </button>

            <button
              onClick={() => setModalType('audit')}
              className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-blue-700 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <History className="w-3.5 h-3.5 text-blue-400" />
              <span className="hidden sm:inline">Audit Trail</span>
            </button>

            <button
              onClick={() => setAnalystProfile(null)}
              title="Cambiar de Analista"
              className="p-2 rounded-xl bg-slate-900 hover:bg-amber-500 hover:text-slate-950 border border-slate-700 text-slate-300 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* CINTA DE IDENTIFICACIÓN DEL MÉTODO Y GESTOR DE HASTA 10 ANALITOS */}
      <div className="bg-white border-b-2 border-blue-600 print:hidden">
        <div className="max-w-7xl mx-auto px-4 py-3 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-4">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-blue-700">
              Título del Estudio / Procedimiento Analítico
            </label>
            <input
              type="text"
              value={methodInfo.studyName}
              onChange={(e) => setMethodInfo({ ...methodInfo, studyName: e.target.value })}
              className="w-full text-sm font-bold text-slate-950 border-b border-slate-200 focus:border-blue-600 outline-none py-0.5"
            />
          </div>
          <div className="md:col-span-3">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-blue-700">
              Analito Activo ({analytes.length}/10)
            </label>
            <div className="flex items-center gap-1.5 mt-0.5">
              <select
                value={activeAnalyte.id}
                onChange={(e) => {
                  const selId = Number(e.target.value);
                  setActiveAnalyteId(selId);
                  const found = analytes.find((a) => a.id === selId);
                  if (found) {
                    setMethodInfo((prev) => ({ ...prev, analyte: found.name, nominalConc: found.conc, unit: found.unit }));
                  }
                }}
                className="flex-1 text-xs font-bold text-slate-950 bg-amber-100 border border-amber-400 rounded-lg px-2 py-1 outline-none"
              >
                {analytes.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.conc} {a.unit})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddAnalyte}
                disabled={analytes.length >= 10}
                title="Agregar analito (máximo 10)"
                className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-amber-200 text-xs font-extrabold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                +Analito
              </button>
            </div>
          </div>
          <div className="md:col-span-2">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-blue-700">Conc. Nominal (100%)</label>
            <div className="flex items-center gap-1">
              <input
                type="number"
                step="0.1"
                value={methodInfo.nominalConc}
                onChange={(e) => {
                  const val = Number(e.target.value) || 1;
                  setMethodInfo({ ...methodInfo, nominalConc: val });
                  setAnalytes(analytes.map((a) => (a.id === activeAnalyte.id ? { ...a, conc: val } : a)));
                }}
                className="w-20 text-xs font-mono font-bold text-slate-900 border-b border-slate-300 focus:border-blue-600 outline-none py-0.5"
              />
              <input
                type="text"
                value={methodInfo.unit}
                onChange={(e) => setMethodInfo({ ...methodInfo, unit: e.target.value })}
                className="w-16 text-xs font-mono text-slate-600 border-b border-transparent hover:border-slate-300 outline-none py-0.5"
              />
            </div>
          </div>
          <div className="md:col-span-3 bg-amber-100 border-2 border-amber-400 rounded-xl px-3 py-1.5">
            <div className="text-[11px] font-extrabold text-slate-950">{currentFramework.title}</div>
            <div className="text-[10px] text-slate-800 truncate">{currentFramework.description}</div>
          </div>
        </div>

        {/* Barra de Chips de Analitos (Hasta 10 simultáneos) */}
        <div className="max-w-7xl mx-auto px-4 pb-2.5 flex flex-wrap items-center gap-1.5">
          {analytes.map((a, idx) => {
            const isSel = a.id === activeAnalyte.id;
            return (
              <div
                key={a.id}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                  isSel
                    ? 'bg-slate-950 text-amber-300 border-amber-400 shadow-sm'
                    : 'bg-blue-50 text-blue-900 border-blue-200 hover:bg-blue-100'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveAnalyteId(a.id);
                    setMethodInfo((prev) => ({ ...prev, analyte: a.name, nominalConc: a.conc, unit: a.unit }));
                  }}
                  className="cursor-pointer"
                >
                  #{idx + 1} {a.name}
                </button>
                {analytes.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveAnalyte(a.id)}
                    title="Quitar analito"
                    className="text-rose-500 hover:text-rose-700 font-extrabold cursor-pointer"
                  >
                    ×
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* CUERPO PRINCIPAL: MENÚ VERTICAL IZQUIERDO + PANEL DE TRABAJO */}
      <div className="max-w-7xl w-full mx-auto px-4 py-6 flex-1 flex flex-col lg:flex-row gap-6 items-start">
        {/* Navegación Vertical Estricta */}
        <aside className="w-full lg:w-72 shrink-0 flex flex-col space-y-1.5 print:hidden">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left text-xs font-bold transition cursor-pointer ${
                  isActive
                    ? 'bg-slate-950 text-amber-300 border-l-4 border-amber-400 shadow-md'
                    : 'bg-white hover:bg-blue-50 text-slate-900 border border-blue-200'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-400' : 'text-blue-600'}`} />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.pass !== null && (
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                      item.pass ? 'bg-blue-500 ring-2 ring-amber-300' : 'bg-amber-400 ring-2 ring-slate-900'
                    }`}
                    title={item.pass ? 'Cumple criterios' : 'Revisar criterio'}
                  />
                )}
              </button>
            );
          })}

          {/* Tarjeta rápida de criterios activos */}
          <div className="mt-4 bg-slate-950 text-slate-200 rounded-2xl p-4 space-y-2 border-2 border-blue-600">
            <div className="text-xs font-extrabold text-amber-300 uppercase tracking-wider">
              Límites Activos ({currentFramework.code})
            </div>
            <div className="text-xs flex justify-between">
              <span className="text-slate-400">Linealidad R² mín:</span>
              <span className="font-mono font-bold text-amber-300">≥ {currentFramework.minR2}</span>
            </div>
            <div className="text-xs flex justify-between">
              <span className="text-slate-400">%RSD Sistema máx:</span>
              <span className="font-mono font-bold text-blue-300">≤ {currentFramework.maxRSDSystem.toFixed(1)}%</span>
            </div>
            <div className="text-xs flex justify-between">
              <span className="text-slate-400">%RSD Método máx:</span>
              <span className="font-mono font-bold text-blue-300">≤ {currentFramework.maxRSDMethod.toFixed(1)}%</span>
            </div>
            <div className="text-xs flex justify-between">
              <span className="text-slate-400">Recuperación Exactitud:</span>
              <span className="font-mono font-bold text-amber-300">{currentFramework.recoveryMin}–{currentFramework.recoveryMax}%</span>
            </div>
            <div className="text-xs flex justify-between">
              <span className="text-slate-400">Resolución Crítica Rs:</span>
              <span className="font-mono font-bold text-blue-300">≥ {currentFramework.minResolution.toFixed(1)}</span>
            </div>
          </div>
        </aside>

        {/* ÁREA PRINCIPAL DE EVALUACIÓN */}
        <main className="flex-1 w-full space-y-6">
          {/* ================================================================
              MÓDULO 1: ESPECIFICIDAD Y SELECTIVIDAD (+ DEGRADACIÓN FORZADA)
              ================================================================ */}
          {activeTab === 'specificity' && (
            <div className="bg-white rounded-2xl border-2 border-blue-600/30 p-6 shadow-sm space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-950">
                    1. Especificidad y Selectividad ({INSTRUMENT_PRESETS[technique]?.shortLabel}) — {activeAnalyte.name}
                  </h2>
                  <p className="text-xs text-slate-600">
                    Evaluación de interferencia frente a LOQ, resolución crítica (R<sub>s</sub>) y pendientes solvente vs. matriz, o bien mediante procesos de degradación forzada.
                  </p>
                </div>
                <ComplianceBadge pass={specificityCalc.overallPass} />
              </div>

              {/* Selector de Modo Estándar vs Degradación Forzada */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectivityMode('standard')}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                    selectivityMode === 'standard'
                      ? 'bg-slate-950 text-amber-300 border-amber-400'
                      : 'bg-blue-50 text-blue-900 border-blue-200 hover:bg-blue-100'
                  }`}
                >
                  Evaluación Estándar (Blanco, Placebo, Rs y Efecto Matriz)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectivityMode('forced_degradation')}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                    selectivityMode === 'forced_degradation'
                      ? 'bg-blue-600 text-amber-200 border-slate-950'
                      : 'bg-amber-100 text-slate-950 border-amber-400 hover:bg-amber-200'
                  }`}
                >
                  Opción Alternativa: Degradación Forzada (Ácido, Base, Oxidativo, Térmico, Fotolítico)
                </button>
              </div>

              {selectivityMode === 'standard' ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[
                      { key: 'blankSignal', label: 'Señal Blanco Reactivos', step: 'any' },
                      { key: 'placeboSignal', label: 'Señal Matriz / Placebo', step: 'any' },
                      { key: 'loqSignal', label: 'Señal Nivel LOQ', step: 'any' },
                      { key: 'standardSignal', label: 'Señal Estándar Nominal (100%)', step: 'any' },
                      { key: 'spikedSignal', label: 'Señal Muestra Adicionada', step: 'any' },
                      { key: 'criticalResolution', label: 'Resolución Crítica (Rs)', step: '0.01' },
                      { key: 'slopeStandard', label: 'Pendiente en Solvente', step: 'any' },
                      { key: 'slopeMatrix', label: 'Pendiente en Matriz', step: 'any' },
                      { key: 'degradedPurityAngle', label: 'Ángulo / Índice Pureza', step: '0.01' }
                    ].map((field) => (
                      <div key={field.key} className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-300">
                        <label className="block text-xs font-bold text-slate-900 mb-1">{field.label}</label>
                        <input
                          type="number"
                          step={field.step}
                          value={specificityData[field.key]}
                          onChange={(e) =>
                            setSpecificityData({ ...specificityData, [field.key]: Number(e.target.value) || 0 })
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-blue-300 bg-white font-mono text-xs font-bold"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="p-4 rounded-xl bg-slate-950 text-white border border-blue-600">
                      <div className="text-xs text-slate-300">Interf. Placebo vs LOQ</div>
                      <div className="text-xl font-mono font-extrabold text-amber-300 mt-1">
                        {specificityCalc.placeboInterfLOQ.toFixed(2)}%
                      </div>
                      <div className="text-[11px] text-blue-300">Límite: ≤ {currentFramework.maxInterferenceLOQ}%</div>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-950 text-white border border-blue-600">
                      <div className="text-xs text-slate-300">Resolución Crítica (Rs)</div>
                      <div className="text-xl font-mono font-extrabold text-blue-400 mt-1">
                        {Number(specificityData.criticalResolution).toFixed(2)}
                      </div>
                      <div className="text-[11px] text-amber-300">Mínimo: ≥ {currentFramework.minResolution.toFixed(1)}</div>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-950 text-white border border-blue-600">
                      <div className="text-xs text-slate-300">Efecto Matriz (Δ Pendiente)</div>
                      <div className="text-xl font-mono font-extrabold text-amber-300 mt-1">
                        {specificityCalc.matrixSlopeDiff.toFixed(2)}%
                      </div>
                      <div className="text-[11px] text-blue-300">
                        Límite: ≤ {frameworkKey === 'EURACHEM' ? '3.0%' : '5.0%'}
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-950 text-white border border-blue-600">
                      <div className="text-xs text-slate-300">Pureza del Pico / Señal</div>
                      <div className="text-base font-extrabold mt-1.5">
                        <ComplianceBadge pass={specificityCalc.peakPure} labelPass="PURO" labelFail="COELUCIÓN" />
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="p-3.5 rounded-xl bg-amber-100 border border-amber-400 text-xs text-slate-950">
                    <strong>Degradación Forzada (ICH Q1A / Q2(R2)):</strong> ingrese el % de analito remanente tras cada estrés (Ácido, Base, Oxidativo, Térmico y Fotolítico) y la resolución mínima (R<sub>s</sub>) entre el analito y los productos de degradación.
                  </div>
                  <div className="overflow-x-auto rounded-xl border-2 border-blue-600/40">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-950 text-amber-300 uppercase font-bold">
                        <tr>
                          <th className="px-3 py-2.5">Vía de Estrés</th>
                          <th className="px-3 py-2.5">Condición Aplicada</th>
                          <th className="px-3 py-2.5">% Remanente</th>
                          <th className="px-3 py-2.5">% Degradación</th>
                          <th className="px-3 py-2.5">R<sub>s</sub> Mín. Degradantes</th>
                          <th className="px-3 py-2.5 text-center">Pureza Pico</th>
                          <th className="px-3 py-2.5 text-center">Estado</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white">
                        {specificityCalc.stressEvaluations.map((st, idx) => (
                          <tr key={st.id} className="hover:bg-amber-50/60">
                            <td className="px-3 py-2.5 font-extrabold text-slate-950">{st.stress}</td>
                            <td className="px-3 py-2.5">
                              <input
                                type="text"
                                value={st.condition}
                                onChange={(e) => {
                                  const next = [...forcedDegradation];
                                  next[idx] = { ...next[idx], condition: e.target.value };
                                  setForcedDegradation(next);
                                }}
                                className="w-44 px-2 py-1 rounded border border-slate-300 text-xs"
                              />
                            </td>
                            <td className="px-3 py-2.5">
                              <input
                                type="number"
                                step="0.1"
                                value={st.assayAfter}
                                onChange={(e) => {
                                  const next = [...forcedDegradation];
                                  next[idx] = { ...next[idx], assayAfter: Number(e.target.value) };
                                  setForcedDegradation(next);
                                }}
                                className="w-20 px-2 py-1 rounded border border-blue-300 font-mono font-bold"
                              />
                            </td>
                            <td className="px-3 py-2.5 font-mono font-bold text-blue-700">
                              {st.degPct.toFixed(1)}%
                            </td>
                            <td className="px-3 py-2.5">
                              <input
                                type="number"
                                step="0.05"
                                value={st.minRsDegradants}
                                onChange={(e) => {
                                  const next = [...forcedDegradation];
                                  next[idx] = { ...next[idx], minRsDegradants: Number(e.target.value) };
                                  setForcedDegradation(next);
                                }}
                                className="w-20 px-2 py-1 rounded border border-blue-300 font-mono font-bold"
                              />
                            </td>
                            <td className="px-3 py-2.5 text-center">
                              <input
                                type="checkbox"
                                checked={Boolean(st.purityPass)}
                                onChange={(e) => {
                                  const next = [...forcedDegradation];
                                  next[idx] = { ...next[idx], purityPass: e.target.checked };
                                  setForcedDegradation(next);
                                }}
                                className="w-4 h-4 accent-blue-600 cursor-pointer"
                              />
                            </td>
                            <td className="px-3 py-2.5 text-center">
                              <ComplianceBadge pass={st.pass} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================================================================
              MÓDULOS 2 Y 3: LINEALIDAD DEL SISTEMA Y LINEALIDAD DEL MÉTODO
              ================================================================ */}
          {(activeTab === 'linearity_sys' || activeTab === 'linearity_met') && (() => {
            const isSystem = activeTab === 'linearity_sys';
            const stStats = isSystem ? linSystemStats : linMethodStats;
            const stRows = isSystem ? linearitySystem : linearityMethod;
            const setStRows = isSystem ? setLinearitySystem : setLinearityMethod;

            return (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-5">
                    <div>
                      <h2 className="text-lg font-extrabold text-slate-900">
                        {isSystem
                          ? '2. Linealidad del Sistema (Respuesta Instrumental vs. Concentración)'
                          : '3. Linealidad del Método (Preparaciones en Matriz / Rango Analítico)'}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {isSystem
                          ? 'Evalúa la linealidad de la respuesta del detector/instrumento (HPLC, GC, ICP-OES, AAS) mediante regresión OLS, prueba t y homocedasticidad de Cochran.'
                          : 'Evalúa la relación lineal desde preparaciones independientes a través del rango analítico, incluyendo análisis de varianza (ANOVA) de regresión y residuales.'}
                      </p>
                    </div>
                    <ComplianceBadge pass={stStats.overallPass} />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div className="text-xs text-slate-600 font-medium">
                      Técnica activa: <strong className="text-slate-900">{INSTRUMENT_PRESETS[technique]?.name}</strong> • Norma: <strong className="text-sky-700">{currentFramework.code}</strong>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setLinearityMode(isSystem ? 'system' : 'method');
                          setModalType('csv');
                        }}
                        className="px-3 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5 text-sky-600" />
                        Pegar CSV / Excel
                      </button>
                      <button
                        onClick={() => {
                          const nextId = stRows.length + 1;
                          const sampleY = stRows[stRows.length - 1]?.r1 || 1000;
                          setStRows([
                            ...stRows,
                            { id: Date.now(), level: `Nivel ${nextId}`, conc: methodInfo.nominalConc * 1.4, r1: sampleY, r2: sampleY, r3: sampleY }
                          ]);
                        }}
                        className="px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Añadir Nivel
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-slate-200 mb-6">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-100 text-slate-700 uppercase font-bold">
                        <tr>
                          <th className="px-3 py-2.5">Nivel</th>
                          <th className="px-3 py-2.5">Conc. ({methodInfo.unit})</th>
                          <th className="px-3 py-2.5">Réplica 1</th>
                          <th className="px-3 py-2.5">Réplica 2</th>
                          <th className="px-3 py-2.5">Réplica 3</th>
                          <th className="px-3 py-2.5 text-right">Media</th>
                          <th className="px-3 py-2.5 text-right">%RSD</th>
                          <th className="px-3 py-2.5 text-right">Factor Resp.</th>
                          <th className="px-2 py-2.5 text-center">Acción</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white">
                        {stRows.map((row, idx) => {
                          const st = stStats.levelStats?.[idx];
                          const updateRow = (field, val) => {
                            const updated = stRows.map((r) => (r.id === row.id ? { ...r, [field]: val } : r));
                            setStRows(updated);
                          };
                          return (
                            <tr key={row.id} className="hover:bg-slate-50">
                              <td className="px-3 py-2">
                                <input
                                  type="text"
                                  value={row.level}
                                  onChange={(e) => updateRow('level', e.target.value)}
                                  className="w-20 px-2 py-1 rounded border border-slate-200 font-semibold"
                                />
                              </td>
                              <td className="px-3 py-2">
                                <input
                                  type="number"
                                  step="0.1"
                                  value={row.conc}
                                  onChange={(e) => updateRow('conc', Number(e.target.value))}
                                  className="w-24 px-2 py-1 rounded border border-slate-200 font-mono font-bold"
                                />
                              </td>
                              {['r1', 'r2', 'r3'].map((rk) => (
                                <td key={rk} className="px-3 py-2">
                                  <input
                                    type="number"
                                    step="any"
                                    value={row[rk]}
                                    onChange={(e) => updateRow(rk, Number(e.target.value))}
                                    className="w-28 px-2 py-1 rounded border border-slate-200 font-mono"
                                  />
                                </td>
                              ))}
                              <td className="px-3 py-2 text-right font-mono font-semibold text-slate-800">
                                {st ? (Math.abs(st.meanY) < 10 ? st.meanY.toFixed(4) : st.meanY.toFixed(1)) : '-'}
                              </td>
                              <td className="px-3 py-2 text-right font-mono">
                                <span className={st && st.rsd > 2 ? 'text-rose-600 font-bold' : 'text-emerald-700 font-semibold'}>
                                  {st ? `${st.rsd.toFixed(2)}%` : '-'}
                                </span>
                              </td>
                              <td className="px-3 py-2 text-right font-mono text-slate-600">
                                {st ? st.responseFactor.toFixed(2) : '-'}
                              </td>
                              <td className="px-2 py-2 text-center">
                                {stRows.length > 3 && (
                                  <button
                                    onClick={() => setStRows(stRows.filter((r) => r.id !== row.id))}
                                    className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {stStats.valid && (
                    <>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <div className="text-[11px] text-slate-500">Ecuación y = bx + a</div>
                          <div className="text-xs font-mono font-bold text-slate-900 mt-1">
                            y = {stStats.slope.toFixed(2)}x {stStats.intercept >= 0 ? '+' : ''} {stStats.intercept.toFixed(2)}
                          </div>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <div className="text-[11px] text-slate-500">Coef. Determinación R²</div>
                          <div className="text-base font-mono font-extrabold text-sky-700 mt-0.5">{stStats.r2.toFixed(5)}</div>
                          <div className="text-[10px] text-slate-500">r = {stStats.r.toFixed(5)} (≥ {currentFramework.minR2})</div>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <div className="text-[11px] text-slate-500">Test t Pendiente (b ≠ 0)</div>
                          <div className="text-base font-mono font-extrabold text-slate-900 mt-0.5">t = {stStats.tSlope.toFixed(1)}</div>
                          <div className="text-[10px] text-emerald-700 font-semibold">t crít = {stStats.tCrit.toFixed(2)}</div>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <div className="text-[11px] text-slate-500">Test t Intercepto (a = 0)</div>
                          <div className="text-base font-mono font-extrabold text-slate-900 mt-0.5">t = {stStats.tIntercept.toFixed(2)}</div>
                          <div className="text-[10px] text-slate-500">Sesgo 100%: {stStats.interceptPctNominal.toFixed(2)}%</div>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <div className="text-[11px] text-slate-500">Cochran Homocedasticidad</div>
                          <div className="text-base font-mono font-extrabold text-slate-900 mt-0.5">C = {stStats.cochranC.toFixed(3)}</div>
                          <div className={`text-[10px] font-semibold ${stStats.homoscedastic ? 'text-emerald-700' : 'text-rose-600'}`}>
                            C crít = {stStats.cochranCrit.toFixed(3)}
                          </div>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <div className="text-[11px] text-slate-500">ANOVA Regresión (F)</div>
                          <div className="text-base font-mono font-extrabold text-slate-900 mt-0.5">{stStats.Fcalc.toFixed(0)}</div>
                          <div className="text-[10px] text-slate-500">%RSD Fact. Resp: {stStats.rfRsd.toFixed(2)}%</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="border border-slate-200 rounded-2xl p-4 bg-white">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                            Curva de Calibración OLS ({isSystem ? 'Sistema' : 'Método'})
                          </h3>
                          <SvgCalibrationChart
                            points={stStats.chartCalibration}
                            slope={stStats.slope}
                            intercept={stStats.intercept}
                            unit={methodInfo.unit}
                          />
                        </div>
                        <div className="border border-slate-200 rounded-2xl p-4 bg-white">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                            Gráfico de Residuales (yᵢ - ŷᵢ) — ICH Q2(R2)
                          </h3>
                          <SvgResidualsChart residuals={stStats.chartResiduals} unit={methodInfo.unit} />
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })()}

          {/* ================================================================
              MÓDULOS 4 A 7: PRECISIÓN DESGLOSADA POR NIVEL DE EVALUACIÓN
              ================================================================ */}
          {(['precision_inst', 'precision_met', 'precision_int', 'precision_rep'].includes(activeTab)) && (() => {
            const modeMap = {
              precision_inst: 'instrumental',
              precision_met: 'method',
              precision_int: 'intermediate',
              precision_rep: 'reproducibility'
            };
            const currentPMode = modeMap[activeTab];
            const titles = {
              precision_inst: '4. Repetibilidad Instrumental (Inyecciones / Lecturas Repetidas)',
              precision_met: '5. Repetibilidad del Método (Preparaciones Independientes)',
              precision_int: '6. Precisión Intermedia (Días / Analistas / Equipos — ANOVA 1 Vía)',
              precision_rep: '7. Reproducibilidad (Evaluación Interlaboratorio / Límites r y R)'
            };

            return (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-5">
                    <div>
                      <h2 className="text-lg font-extrabold text-slate-900">{titles[activeTab]}</h2>
                      <p className="text-xs text-slate-500">
                        Cálculo de Media, DE (s), %RSD, IC 95%, ANOVA de 1 vía, límites de repetibilidad/reproducibilidad Eurachem (r = 2.8·sᵣ, R = 2.8·sᴿ) e índice HorRat.
                      </p>
                    </div>
                    <ComplianceBadge
                      pass={
                        currentPMode === 'instrumental'
                          ? precisionStats.inst.pass
                          : currentPMode === 'method'
                          ? precisionStats.meth.pass
                          : currentPMode === 'intermediate'
                          ? precisionStats.inter.pass
                          : precisionStats.repro.pass
                      }
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 mb-5 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <div className="text-xs text-slate-600">
                      Ecuación de Horwitz para concentración másica <strong className="font-mono">C = {precisionData.analyteMassFraction}</strong>: PRSD<sub>R</sub> = <strong className="font-mono">{precisionStats.inst.horwitzPRSD.toFixed(2)}%</strong>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-700">Fracción Másica C:</span>
                      <input
                        type="number"
                        step="0.0001"
                        value={precisionData.analyteMassFraction}
                        onChange={(e) =>
                          setPrecisionData({ ...precisionData, analyteMassFraction: Number(e.target.value) || 0.001 })
                        }
                        className="w-24 px-2 py-1 rounded border border-slate-300 bg-white font-mono text-xs font-bold text-right"
                      />
                    </div>
                  </div>

                  {(currentPMode === 'instrumental' || currentPMode === 'method') && (() => {
                    const arr = precisionData[currentPMode];
                    const stats = currentPMode === 'instrumental' ? precisionStats.inst : precisionStats.meth;
                    return (
                      <div className="space-y-5">
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                              {currentPMode === 'instrumental'
                                ? 'Réplicas de Lectura / Inyección sobre Solución Única'
                                : 'Preparaciones Independientes de Muestra bajo Mismas Condiciones'}
                            </h3>
                            <button
                              onClick={() =>
                                setPrecisionData({
                                  ...precisionData,
                                  [currentPMode]: [...arr, arr[arr.length - 1] ?? 100.0]
                                })
                              }
                              className="px-2.5 py-1 rounded-lg bg-sky-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" /> Añadir Réplica
                            </button>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                            {arr.map((val, i) => (
                              <div key={i} className="bg-white p-2.5 rounded-lg border border-slate-200">
                                <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold mb-1">
                                  <span>RÉPLICA #{i + 1}</span>
                                  {arr.length > 3 && (
                                    <button
                                      onClick={() =>
                                        setPrecisionData({
                                          ...precisionData,
                                          [currentPMode]: arr.filter((_, idx) => idx !== i)
                                        })
                                      }
                                      className="text-rose-400 hover:text-rose-600 cursor-pointer"
                                    >
                                      ×
                                    </button>
                                  )}
                                </div>
                                <input
                                  type="number"
                                  step="any"
                                  value={val}
                                  onChange={(e) => {
                                    const next = [...arr];
                                    next[i] = Number(e.target.value);
                                    setPrecisionData({ ...precisionData, [currentPMode]: next });
                                  }}
                                  className="w-full font-mono text-xs font-bold text-slate-900 border-b border-slate-200 focus:border-sky-600 outline-none"
                                />
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                          <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
                            <div className="text-[11px] text-slate-500">Media (x̄, n={stats.n})</div>
                            <div className="text-base font-mono font-extrabold text-slate-900 mt-1">
                              {Math.abs(stats.mean) < 10 ? stats.mean.toFixed(4) : stats.mean.toFixed(2)}
                            </div>
                          </div>
                          <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
                            <div className="text-[11px] text-slate-500">Desv. Estándar (sᵣ)</div>
                            <div className="text-base font-mono font-extrabold text-slate-900 mt-1">
                              {Math.abs(stats.s) < 0.1 ? stats.s.toFixed(5) : stats.s.toFixed(3)}
                            </div>
                          </div>
                          <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
                            <div className="text-[11px] text-slate-500">%RSD (CV%)</div>
                            <div className={`text-base font-mono font-extrabold mt-1 ${stats.pass ? 'text-emerald-700' : 'text-rose-600'}`}>
                              {stats.cv.toFixed(2)}%
                            </div>
                            <div className="text-[10px] text-slate-500">Límite: ≤ {stats.maxRsdAllowed}%</div>
                          </div>
                          <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
                            <div className="text-[11px] text-slate-500">IC 95% Media</div>
                            <div className="text-xs font-mono font-bold text-slate-800 mt-1.5">
                              [{stats.ciLow.toFixed(2)} ; {stats.ciHigh.toFixed(2)}]
                            </div>
                          </div>
                          <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
                            <div className="text-[11px] text-slate-500">Límite Eurachem r</div>
                            <div className="text-base font-mono font-extrabold text-sky-700 mt-1">
                              {stats.limit28.toFixed(3)}
                            </div>
                            <div className="text-[10px] text-slate-500">r = 2.8 · sᵣ</div>
                          </div>
                          <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
                            <div className="text-[11px] text-slate-500">Índice HorRatᵣ</div>
                            <div className="text-base font-mono font-extrabold text-slate-900 mt-1">
                              {stats.horRat.toFixed(2)}
                            </div>
                            <div className="text-[10px] text-slate-500">Aceptable ≤ 2.0</div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {(currentPMode === 'intermediate' || currentPMode === 'reproducibility') && (() => {
                    const groups = precisionData[currentPMode];
                    const stats = currentPMode === 'intermediate' ? precisionStats.inter : precisionStats.repro;

                    return (
                      <div className="space-y-5">
                        <div className="space-y-3">
                          {groups.map((grp, gIdx) => (
                            <div key={gIdx} className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                                <input
                                  type="text"
                                  value={grp.group}
                                  onChange={(e) => {
                                    const next = [...groups];
                                    next[gIdx] = { ...grp, group: e.target.value };
                                    setPrecisionData({ ...precisionData, [currentPMode]: next });
                                  }}
                                  className="font-bold text-xs text-slate-800 bg-white px-2.5 py-1 rounded border border-slate-200 w-72"
                                />
                                <span className="text-xs font-mono text-slate-600">
                                  Media: <strong>{mean(grp.values).toFixed(2)}%</strong> | %RSD: <strong>{rsd(grp.values).toFixed(2)}%</strong>
                                </span>
                              </div>
                              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                                {grp.values.map((v, vIdx) => (
                                  <input
                                    key={vIdx}
                                    type="number"
                                    step="0.1"
                                    value={v}
                                    onChange={(e) => {
                                      const next = [...groups];
                                      const nextVals = [...grp.values];
                                      nextVals[vIdx] = Number(e.target.value);
                                      next[gIdx] = { ...grp, values: nextVals };
                                      setPrecisionData({ ...precisionData, [currentPMode]: next });
                                    }}
                                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-mono text-xs font-bold text-center"
                                  />
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                          <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
                            <div className="text-[11px] text-slate-500">Gran Media (N={stats.N})</div>
                            <div className="text-base font-mono font-extrabold text-slate-900 mt-1">{stats.grandMean.toFixed(2)}%</div>
                          </div>
                          <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
                            <div className="text-[11px] text-slate-500">%RSD Combinado</div>
                            <div className={`text-base font-mono font-extrabold mt-1 ${stats.pass ? 'text-emerald-700' : 'text-rose-600'}`}>
                              {stats.cvTotal.toFixed(2)}%
                            </div>
                            <div className="text-[10px] text-slate-500">Máx: ≤ {stats.maxRsdAllowed}%</div>
                          </div>
                          <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
                            <div className="text-[11px] text-slate-500">ANOVA 1 Vía (F)</div>
                            <div className="text-base font-mono font-extrabold text-slate-900 mt-1">F = {stats.Fcalc.toFixed(2)}</div>
                            <div className="text-[10px] text-slate-500">F crít = {stats.Fcrit.toFixed(2)}</div>
                          </div>
                          <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
                            <div className="text-[11px] text-slate-500">sᵣ / sᴿ</div>
                            <div className="text-xs font-mono font-bold text-slate-800 mt-1.5">
                              sᵣ={stats.sr.toFixed(2)} / sᴿ={stats.sR.toFixed(2)}
                            </div>
                          </div>
                          <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
                            <div className="text-[11px] text-slate-500">Límite Eurachem R</div>
                            <div className="text-base font-mono font-extrabold text-sky-700 mt-1">{stats.limit_R.toFixed(2)}%</div>
                            <div className="text-[10px] text-slate-500">R = 2.8 · sᴿ</div>
                          </div>
                          <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
                            <div className="text-[11px] text-slate-500">Índice HorRat</div>
                            <div className="text-base font-mono font-extrabold text-slate-900 mt-1">{stats.horRat.toFixed(2)}</div>
                            <div className="text-[10px] text-slate-500">Criterio ≤ 2.0</div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            );
          })()}

          {/* ================================================================
              MÓDULO 8: EXACTITUD (VERACIDAD CRM Y RECUPERACIÓN MATRIZ DOPADA)
              ================================================================ */}
          {activeTab === 'accuracy' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-5">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">
                      4. Exactitud del Método (Veracidad CRM o Recuperación en Matriz Dopada)
                    </h2>
                    <p className="text-xs text-slate-500">
                      Evaluación de sesgo (bias %) frente a Material de Referencia Certificado (CRM) o porcentaje de recobro en 3 niveles (80%, 100%, 120%) con pruebas G de Cochran y t de Student.
                    </p>
                  </div>
                  <ComplianceBadge pass={accuracyStats.overallPass} />
                </div>

                <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 mb-6">
                  <button
                    onClick={() => setAccuracyMode('recovery')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                      accuracyMode === 'recovery' ? 'bg-slate-900 text-white shadow' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    b) Recuperación con Matriz Dopada (80% - 100% - 120%)
                  </button>
                  <button
                    onClick={() => setAccuracyMode('trueness')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                      accuracyMode === 'trueness' ? 'bg-slate-900 text-white shadow' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    a) Veracidad (Trueness) con Material Certificado (CRM)
                  </button>
                </div>

                {accuracyMode === 'recovery' ? (
                  <div className="space-y-6">
                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-slate-100 text-slate-700 uppercase font-bold">
                          <tr>
                            <th className="px-3 py-2.5">Nivel</th>
                            <th className="px-3 py-2.5">Cant. Añadida ({methodInfo.unit})</th>
                            <th className="px-3 py-2.5">Hallado R1</th>
                            <th className="px-3 py-2.5">Hallado R2</th>
                            <th className="px-3 py-2.5">Hallado R3</th>
                            <th className="px-3 py-2.5 text-right">% Recobro Medio</th>
                            <th className="px-3 py-2.5 text-right">%RSD</th>
                            <th className="px-3 py-2.5 text-center">Estado</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 bg-white">
                          {accuracyStats.recovery.levelResults.map((lvl) => {
                            const updateSpike = (field, val) => {
                              setAccuracyData({
                                ...accuracyData,
                                spikedLevels: accuracyData.spikedLevels.map((s) =>
                                  s.id === lvl.id ? { ...s, [field]: Number(val) } : s
                                )
                              });
                            };
                            return (
                              <tr key={lvl.id} className="hover:bg-slate-50">
                                <td className="px-3 py-2.5 font-bold text-slate-800">{lvl.level}</td>
                                <td className="px-3 py-2.5">
                                  <input
                                    type="number"
                                    step="0.1"
                                    value={lvl.added}
                                    onChange={(e) => updateSpike('added', e.target.value)}
                                    className="w-24 px-2 py-1 rounded border border-slate-300 font-mono font-bold"
                                  />
                                </td>
                                {['f1', 'f2', 'f3'].map((fk) => (
                                  <td key={fk} className="px-3 py-2.5">
                                    <input
                                      type="number"
                                      step="0.01"
                                      value={lvl[fk]}
                                      onChange={(e) => updateSpike(fk, e.target.value)}
                                      className="w-24 px-2 py-1 rounded border border-slate-300 font-mono"
                                    />
                                  </td>
                                ))}
                                <td className="px-3 py-2.5 text-right font-mono font-extrabold text-slate-900">
                                  {lvl.meanRec.toFixed(2)}%
                                </td>
                                <td className="px-3 py-2.5 text-right font-mono text-slate-700">
                                  {lvl.rsdRec.toFixed(2)}%
                                </td>
                                <td className="px-3 py-2.5 text-center">
                                  <ComplianceBadge pass={lvl.levelPass} />
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-xs text-slate-500">Recuperación Global (n=9)</div>
                        <div className="text-xl font-mono font-extrabold text-sky-700 mt-1">
                          {accuracyStats.recovery.globalMean.toFixed(2)}%
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Rango: {currentFramework.recoveryMin}% – {currentFramework.recoveryMax}%
                        </div>
                      </div>
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-xs text-slate-500">%RSD Global Recobro</div>
                        <div className="text-xl font-mono font-extrabold text-slate-900 mt-1">
                          {accuracyStats.recovery.globalRsd.toFixed(2)}%
                        </div>
                        <div className="text-[11px] text-slate-500">Criterio: ≤ {currentFramework.maxRSDMethod}%</div>
                      </div>
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-xs text-slate-500">Prueba G de Cochran</div>
                        <div className="text-xl font-mono font-extrabold text-slate-900 mt-1">
                          G = {accuracyStats.recovery.cochranG.toFixed(3)}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          G crít = {accuracyStats.recovery.cochranGCrit.toFixed(3)}
                        </div>
                      </div>
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-xs text-slate-500">Test t Student vs 100%</div>
                        <div className="text-xl font-mono font-extrabold text-slate-900 mt-1">
                          t = {accuracyStats.recovery.tRecCalc.toFixed(2)}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          t crít (gl=8) = {accuracyStats.recovery.tRecCrit.toFixed(2)}
                        </div>
                      </div>
                    </div>

                    <div className="border border-slate-200 rounded-2xl p-4 bg-white">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                        Recuperación Media por Nivel (%) con Barras de Error (± 1 DE)
                      </h3>
                      <SvgRecoveryChart
                        levels={accuracyStats.recovery.levelResults}
                        minAccept={currentFramework.recoveryMin}
                        maxAccept={currentFramework.recoveryMax}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Valor Certificado CRM (μ₀)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          value={accuracyData.crmValue}
                          onChange={(e) => setAccuracyData({ ...accuracyData, crmValue: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono text-sm font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Incertidumbre Expandida CRM (U, k=2)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          value={accuracyData.crmUncertainty}
                          onChange={(e) => setAccuracyData({ ...accuracyData, crmUncertainty: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono text-sm font-bold"
                        />
                      </div>
                      <div className="flex flex-col justify-end">
                        <div className="text-xs text-slate-500">
                          Criterio Metrológico Eurachem: evaluación de sesgo relativo y compatibilidad frente a incertidumbre combinada.
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                      {accuracyData.crmMeasurements.map((val, idx) => (
                        <div key={idx} className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                          <div className="text-[10px] font-bold text-slate-400 mb-1">MEDICIÓN CRM #{idx + 1}</div>
                          <input
                            type="number"
                            step="0.01"
                            value={val}
                            onChange={(e) => {
                              const next = [...accuracyData.crmMeasurements];
                              next[idx] = Number(e.target.value);
                              setAccuracyData({ ...accuracyData, crmMeasurements: next });
                            }}
                            className="w-full px-2 py-1 rounded border border-slate-300 bg-white font-mono text-xs font-bold"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="p-4 rounded-xl bg-white border border-slate-200">
                        <div className="text-xs text-slate-500">Media Experimental CRM</div>
                        <div className="text-xl font-mono font-extrabold text-slate-900 mt-1">
                          {accuracyStats.trueness.meanCrm.toFixed(2)}
                        </div>
                        <div className="text-[11px] text-slate-500">%RSD = {accuracyStats.trueness.rsdCrm.toFixed(2)}%</div>
                      </div>
                      <div className="p-4 rounded-xl bg-white border border-slate-200">
                        <div className="text-xs text-slate-500">Sesgo Absoluto (Bias)</div>
                        <div className="text-xl font-mono font-extrabold text-slate-900 mt-1">
                          {accuracyStats.trueness.absBias >= 0 ? '+' : ''}
                          {accuracyStats.trueness.absBias.toFixed(3)}
                        </div>
                      </div>
                      <div className="p-4 rounded-xl bg-white border border-slate-200">
                        <div className="text-xs text-slate-500">Error Relativo / Bias %</div>
                        <div className="text-xl font-mono font-extrabold text-teal-700 mt-1">
                          {accuracyStats.trueness.relBiasPct.toFixed(2)}%
                        </div>
                      </div>
                      <div className="p-4 rounded-xl bg-white border border-slate-200">
                        <div className="text-xs text-slate-500">Test t frente al CRM</div>
                        <div className="text-xl font-mono font-extrabold text-slate-900 mt-1">
                          t = {accuracyStats.trueness.tCrmCalc.toFixed(2)}
                        </div>
                        <div className="text-[11px] text-slate-500">t crít = {accuracyStats.trueness.tCrmCrit.toFixed(2)}</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================================================================
              MÓDULO 5: SENSIBILIDAD (LOD Y LOQ)
              ================================================================ */}
          {activeTab === 'sensitivity' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-5">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">
                      5. Sensibilidad del Método: Límite de Detección (LOD) y Cuantificación (LOQ)
                    </h2>
                    <p className="text-xs text-slate-500">
                      Determinación mediante desviación estándar y pendiente (ICH Q2(R2)), relación Señal/Ruido (S/N) y confirmación experimental de precisión y exactitud en el nivel LOQ (Eurachem / USP).
                    </p>
                  </div>
                  <ComplianceBadge pass={sensitivityStats.overallPass} />
                </div>

                {/* Selector de enfoque de cálculo */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {[
                    { id: 'regression', label: '1) Desviación Estándar / Pendiente (3.3·σ/S y 10·σ/S)' },
                    { id: 'sn', label: '2) Relación Señal / Ruido (S/N ≥ 3 y ≥ 10)' },
                    { id: 'experimental', label: '3) Verificación Experimental en LOQ (Eurachem)' }
                  ].map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setSensitivityData({ ...sensitivityData, mode: m.id })}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                        sensitivityData.mode === m.id
                          ? 'bg-slate-900 text-white border-slate-900 shadow'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Panel Izquierdo: Parámetros según modo */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Parámetros Estadísticos / Señal-Ruido
                      </h3>
                      <button
                        onClick={() =>
                          setSensitivityData({
                            ...sensitivityData,
                            sigmaBlankOrReg: Number(linMethodStats.syx?.toFixed(1)) || 1850,
                            calibrationSlope: Number(linMethodStats.slope?.toFixed(1)) || 25010
                          })
                        }
                        className="text-[11px] font-bold text-teal-700 hover:underline cursor-pointer"
                      >
                        Usar σ y Pendiente de Linealidad
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-slate-600 mb-1">Desv. Estándar (σ blanco o s_y/x)</label>
                        <input
                          type="number"
                          value={sensitivityData.sigmaBlankOrReg}
                          onChange={(e) =>
                            setSensitivityData({ ...sensitivityData, sigmaBlankOrReg: Number(e.target.value) })
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-mono text-xs font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-600 mb-1">Pendiente Curva Calibración (S)</label>
                        <input
                          type="number"
                          value={sensitivityData.calibrationSlope}
                          onChange={(e) =>
                            setSensitivityData({ ...sensitivityData, calibrationSlope: Number(e.target.value) })
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-mono text-xs font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-600 mb-1">Relación S/N experimental en LOD</label>
                        <input
                          type="number"
                          step="0.1"
                          value={sensitivityData.snRatioLOD}
                          onChange={(e) =>
                            setSensitivityData({ ...sensitivityData, snRatioLOD: Number(e.target.value) })
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-mono text-xs font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-600 mb-1">Relación S/N experimental en LOQ</label>
                        <input
                          type="number"
                          step="0.1"
                          value={sensitivityData.snRatioLOQ}
                          onChange={(e) =>
                            setSensitivityData({ ...sensitivityData, snRatioLOQ: Number(e.target.value) })
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-mono text-xs font-bold"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Panel Derecho: Verificación Experimental en el Nivel LOQ */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Verificación Experimental en Nivel LOQ (% Recuperación, n=6)
                    </h3>
                    <div className="grid grid-cols-3 gap-2.5">
                      {sensitivityData.loqExperimentalRecoveries.map((v, i) => (
                        <div key={i} className="bg-white p-2 rounded-lg border border-slate-200">
                          <div className="text-[10px] text-slate-400 font-bold">LOQ RÉP #{i + 1}</div>
                          <input
                            type="number"
                            step="0.1"
                            value={v}
                            onChange={(e) => {
                              const next = [...sensitivityData.loqExperimentalRecoveries];
                              next[i] = Number(e.target.value);
                              setSensitivityData({ ...sensitivityData, loqExperimentalRecoveries: next });
                            }}
                            className="w-full font-mono text-xs font-bold text-slate-900 outline-none border-b border-slate-200"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Resultados Calculados LOD / LOQ */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
                  <div className="p-4 rounded-xl border border-slate-200 bg-white">
                    <div className="text-xs text-slate-500">LOD Calculado (3.3·σ/S)</div>
                    <div className="text-xl font-mono font-extrabold text-slate-900 mt-1">
                      {sensitivityStats.lodReg.toFixed(3)} {methodInfo.unit}
                    </div>
                    <div className="text-[11px] text-slate-500">S/N LOD = {sensitivityData.snRatioLOD} (≥ 3.0)</div>
                  </div>
                  <div className="p-4 rounded-xl border border-slate-200 bg-white">
                    <div className="text-xs text-slate-500">LOQ Calculado (10·σ/S)</div>
                    <div className="text-xl font-mono font-extrabold text-teal-700 mt-1">
                      {sensitivityStats.loqReg.toFixed(3)} {methodInfo.unit}
                    </div>
                    <div className="text-[11px] text-slate-500">S/N LOQ = {sensitivityData.snRatioLOQ} (≥ 10.0)</div>
                  </div>
                  <div className="p-4 rounded-xl border border-slate-200 bg-white">
                    <div className="text-xs text-slate-500">Recobro Medio en LOQ</div>
                    <div className="text-xl font-mono font-extrabold text-slate-900 mt-1">
                      {sensitivityStats.expMean.toFixed(1)}%
                    </div>
                    <div className="text-[11px] text-slate-500">Criterio: 85.0% – 115.0%</div>
                  </div>
                  <div className="p-4 rounded-xl border border-slate-200 bg-white">
                    <div className="text-xs text-slate-500">Precisión (%RSD) en LOQ</div>
                    <div className="text-xl font-mono font-extrabold text-slate-900 mt-1">
                      {sensitivityStats.expRsd.toFixed(2)}%
                    </div>
                    <div className="text-[11px] text-slate-500">Criterio Eurachem: ≤ {currentFramework.loqMaxRSD}%</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              MÓDULO 6: ROBUSTEZ DEL MÉTODO (DISEÑO YOUDEN-STEINER)
              ================================================================ */}
          {activeTab === 'robustness' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-5">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">
                      6. Robustez del Método — Diseño Factorial Fraccionado de Youden-Steiner (L8)
                    </h2>
                    <p className="text-xs text-slate-500">
                      Evaluación simultánea de 7 factores críticos mediante 8 ensayos ortogonales. Un factor afecta significativamente si |Dᵢ| &gt; s · √2.
                    </p>
                  </div>
                  <ComplianceBadge
                    pass={robustnessStats.overallPass}
                    labelPass="ROBUSTO (0 Críticos)"
                    labelFail={`${robustnessStats.criticalCount} FACTOR(ES) CRÍTICO(S)`}
                  />
                </div>

                {/* Desviación estándar de referencia s */}
                <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 p-3.5 rounded-xl border border-slate-200 mb-6">
                  <div className="flex items-center gap-3">
                    <label className="text-xs font-bold text-slate-700">
                      DE Repetibilidad del Método (s):
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={robustnessData.methodStdDev}
                      onChange={(e) =>
                        setRobustnessData({ ...robustnessData, methodStdDev: Number(e.target.value) || 0.1 })
                      }
                      className="w-24 px-2.5 py-1 rounded-lg border border-slate-300 bg-white font-mono text-xs font-bold"
                    />
                    <button
                      onClick={() =>
                        setRobustnessData({
                          ...robustnessData,
                          methodStdDev: Number(precisionStats.meth.s.toFixed(3)) || 0.52
                        })
                      }
                      className="text-xs font-bold text-teal-700 hover:underline cursor-pointer"
                    >
                      Sincronizar con Repetibilidad (s = {precisionStats.meth.s.toFixed(3)})
                    </button>
                  </div>
                  <div className="text-xs font-mono font-bold text-rose-700 bg-rose-50 px-3 py-1 rounded-lg border border-rose-200">
                    Umbral Crítico (s · √2) = {robustnessStats.criticalLimit.toFixed(3)}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Tabla de Factores y Efectos Calculados */}
                  <div className="lg:col-span-7 overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-100 text-slate-700 uppercase font-bold">
                        <tr>
                          <th className="px-2.5 py-2">Cód.</th>
                          <th className="px-2.5 py-2">Factor Deliberado</th>
                          <th className="px-2.5 py-2">Alto (+)</th>
                          <th className="px-2.5 py-2">Bajo (-)</th>
                          <th className="px-2.5 py-2 text-right">|Efecto Dᵢ|</th>
                          <th className="px-2.5 py-2 text-center">Estado</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white">
                        {robustnessStats.effects.map((ef, idx) => (
                          <tr key={ef.code} className="hover:bg-slate-50">
                            <td className="px-2.5 py-2 font-mono font-bold text-slate-700">{ef.code}</td>
                            <td className="px-2.5 py-2">
                              <input
                                type="text"
                                value={ef.name}
                                onChange={(e) => {
                                  const next = [...robustnessData.factors];
                                  next[idx] = { ...next[idx], name: e.target.value };
                                  setRobustnessData({ ...robustnessData, factors: next });
                                }}
                                className="w-36 px-1.5 py-0.5 rounded border border-slate-200 font-semibold"
                              />
                            </td>
                            <td className="px-2.5 py-2">
                              <input
                                type="text"
                                value={ef.high}
                                onChange={(e) => {
                                  const next = [...robustnessData.factors];
                                  next[idx] = { ...next[idx], high: e.target.value };
                                  setRobustnessData({ ...robustnessData, factors: next });
                                }}
                                className="w-20 px-1.5 py-0.5 rounded border border-slate-200 text-slate-600"
                              />
                            </td>
                            <td className="px-2.5 py-2">
                              <input
                                type="text"
                                value={ef.low}
                                onChange={(e) => {
                                  const next = [...robustnessData.factors];
                                  next[idx] = { ...next[idx], low: e.target.value };
                                  setRobustnessData({ ...robustnessData, factors: next });
                                }}
                                className="w-20 px-1.5 py-0.5 rounded border border-slate-200 text-slate-600"
                              />
                            </td>
                            <td className="px-2.5 py-2 text-right font-mono font-extrabold">
                              <span className={ef.isCritical ? 'text-rose-600' : 'text-emerald-700'}>
                                {ef.absEffect.toFixed(3)}
                              </span>
                            </td>
                            <td className="px-2.5 py-2 text-center">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  ef.isCritical ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                                }`}
                              >
                                {ef.isCritical ? 'CRÍTICO' : 'Robusto'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Matriz de los 8 Ensayos Experimentales */}
                  <div className="lg:col-span-5 overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-100 text-slate-700 uppercase font-bold">
                        <tr>
                          <th className="px-3 py-2">Ensayo</th>
                          <th className="px-3 py-2">Combinación Niveles</th>
                          <th className="px-3 py-2 text-right">Resultado (%)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white">
                        {robustnessData.runs.map((r, rIdx) => (
                          <tr key={r.run}>
                            <td className="px-3 py-2 font-bold text-slate-700">#{r.run}</td>
                            <td className="px-3 py-2 font-mono text-[11px] text-slate-600">{r.comb}</td>
                            <td className="px-3 py-2 text-right">
                              <input
                                type="number"
                                step="0.1"
                                value={r.result}
                                onChange={(e) => {
                                  const next = [...robustnessData.runs];
                                  next[rIdx] = { ...r, result: Number(e.target.value) };
                                  setRobustnessData({ ...robustnessData, runs: next });
                                }}
                                className="w-24 px-2 py-1 rounded border border-slate-300 font-mono font-bold text-right"
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Gráfico Tipo Pareto de Efectos de Youden-Steiner */}
                <div className="mt-6 border border-slate-200 rounded-2xl p-4 bg-white">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                    Gráfico de Pareto de Efectos Absolutos |Dᵢ| frente al Límite Crítico (s · √2 = {robustnessStats.criticalLimit.toFixed(3)})
                  </h3>
                  <SvgYoudenParetoChart effects={robustnessStats.effects} criticalLimit={robustnessStats.criticalLimit} />
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              MÓDULO 7: REPORTE Y DICTAMEN AUTOMÁTICO DE VALIDACIÓN
              ================================================================ */}
          {activeTab === 'report' && (() => {
            const summaryRows = [
              {
                param: 'Especificidad y Selectividad',
                result: `Interferencia Placebo: ${specificityCalc.placeboInterfLOQ.toFixed(2)}% LOQ | Rs = ${specificityData.criticalResolution.toFixed(2)} | Δ Pendiente Matriz = ${specificityCalc.matrixSlopeDiff.toFixed(2)}%`,
                criteria: `Interf ≤ ${currentFramework.maxInterferenceLOQ}%, Rs ≥ ${currentFramework.minResolution}, Pureza DAD cumplida`,
                pass: specificityCalc.overallPass
              },
              {
                param: 'Linealidad del Sistema',
                result: `R² = ${linSystemStats.r2?.toFixed(5)} | r = ${linSystemStats.r?.toFixed(5)} | Cochran C = ${linSystemStats.cochranC?.toFixed(3)}`,
                criteria: `R² ≥ ${currentFramework.minR2}, Pendiente significativa (t > t crít), Varianzas homogéneas`,
                pass: linSystemStats.overallPass
              },
              {
                param: 'Linealidad del Método (Matriz)',
                result: `R² = ${linMethodStats.r2?.toFixed(5)} | Sesgo Intercepto = ${linMethodStats.interceptPctNominal?.toFixed(2)}% | Cochran C = ${linMethodStats.cochranC?.toFixed(3)}`,
                criteria: `R² ≥ ${currentFramework.minR2}, Sesgo intercepto ≤ 2.0%, Homocedasticidad`,
                pass: linMethodStats.overallPass
              },
              {
                param: 'Precisión (Sistema, Método e Intermedia)',
                result: `RSD Sist: ${precisionStats.inst.cv.toFixed(2)}% | RSD Mét: ${precisionStats.meth.cv.toFixed(2)}% | RSD Interm: ${precisionStats.inter.cvTotal.toFixed(2)}% (HorRat=${precisionStats.inter.horRat.toFixed(2)})`,
                criteria: `Sist ≤ ${currentFramework.maxRSDSystem}%, Mét ≤ ${currentFramework.maxRSDMethod}%, Interm ≤ ${currentFramework.maxRSDIntermediate}%, HorRat ≤ 2.0`,
                pass: precisionStats.overallPass
              },
              {
                param: `Exactitud (${accuracyMode === 'recovery' ? 'Recuperación Matriz Dopada' : 'Veracidad CRM'})`,
                result:
                  accuracyMode === 'recovery'
                    ? `Recobro Global = ${accuracyStats.recovery.globalMean.toFixed(2)}% | RSD = ${accuracyStats.recovery.globalRsd.toFixed(2)}% | G = ${accuracyStats.recovery.cochranG.toFixed(3)}`
                    : `Media CRM = ${accuracyStats.trueness.meanCrm.toFixed(2)} | Bias = ${accuracyStats.trueness.relBiasPct.toFixed(2)}% | t = ${accuracyStats.trueness.tCrmCalc.toFixed(2)}`,
                criteria: `Recobro ${currentFramework.recoveryMin}% – ${currentFramework.recoveryMax}%, RSD ≤ ${currentFramework.maxRSDMethod}%`,
                pass: accuracyStats.overallPass
              },
              {
                param: 'Sensibilidad (LOD y LOQ)',
                result: `LOD = ${sensitivityStats.lodReg.toFixed(3)} ${methodInfo.unit} | LOQ = ${sensitivityStats.loqReg.toFixed(3)} ${methodInfo.unit} | RSD LOQ = ${sensitivityStats.expRsd.toFixed(2)}%`,
                criteria: `RSD experimental en LOQ ≤ ${currentFramework.loqMaxRSD}%, Recobro LOQ 85–115%`,
                pass: sensitivityStats.overallPass
              },
              {
                param: 'Robustez (Youden-Steiner 7 Factores)',
                result: `Factores críticos: ${robustnessStats.criticalCount} de 7 | RSD global ensayos = ${robustnessStats.pooledRsd.toFixed(2)}%`,
                criteria: `|Efecto Dᵢ| ≤ s·√2 (${robustnessStats.criticalLimit.toFixed(3)}) para todos los factores`,
                pass: robustnessStats.overallPass
              }
            ];

            const allCompliant = summaryRows.every((r) => r.pass);

            return (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
                  <div>
                    <div className="text-xs font-mono font-bold text-teal-700 uppercase">
                      CERTIFICADO QUIMIOMÉTRICO DE DICTAMEN ANALÍTICO • {currentFramework.code}
                    </div>
                    <h2 className="text-xl font-extrabold text-slate-900 mt-1">{methodInfo.studyName}</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Analito: <strong>{methodInfo.analyte}</strong> | Matriz: {methodInfo.matrix} | Concentración Nominal: {methodInfo.nominalConc} {methodInfo.unit}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 print:hidden">
                    <button
                      onClick={() => window.print()}
                      className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
                    >
                      <Printer className="w-4 h-4" />
                      Imprimir / Exportar PDF
                    </button>
                  </div>
                </div>

                {/* Banner de Dictamen Global */}
                <div
                  className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-4 ${
                    allCompliant
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                      : 'bg-amber-50 border-amber-300 text-amber-950'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {allCompliant ? (
                      <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-8 h-8 text-amber-600 shrink-0" />
                    )}
                    <div>
                      <div className="text-sm font-extrabold">
                        DICTAMEN GLOBAL DEL PROCEDIMIENTO:{' '}
                        {allCompliant ? 'MÉTODO APTO PARA SU USO PREVISTO (CUMPLE)' : 'REQUIERE REVISIÓN EN PARÁMETROS OBSERVADOS'}
                      </div>
                      <div className="text-xs opacity-80">
                        Evaluado conforme a los criterios de aceptación establecidos en {currentFramework.title}.
                      </div>
                    </div>
                  </div>
                  <ComplianceBadge pass={allCompliant} labelPass="VALIDADO / VERIFICADO" labelFail="CON OBSERVACIONES" />
                </div>

                {/* Tabla Resumen Consolidada */}
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-100 text-slate-700 uppercase font-bold">
                      <tr>
                        <th className="px-3.5 py-3">Parámetro Evaluado</th>
                        <th className="px-3.5 py-3">Resultados Estadísticos Obtenidos</th>
                        <th className="px-3.5 py-3">Criterio Normativo ({currentFramework.code})</th>
                        <th className="px-3.5 py-3 text-center">Dictamen</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {summaryRows.map((row) => (
                        <tr key={row.param} className="hover:bg-slate-50">
                          <td className="px-3.5 py-3 font-bold text-slate-900">{row.param}</td>
                          <td className="px-3.5 py-3 font-mono text-[11px] text-slate-700">{row.result}</td>
                          <td className="px-3.5 py-3 text-slate-600">{row.criteria}</td>
                          <td className="px-3.5 py-3 text-center">
                            <ComplianceBadge pass={row.pass} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pie de Firma GxP */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-200 text-xs">
                  <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-300">
                    <div className="text-[10px] font-bold uppercase text-blue-800">Analitos Registrados en el Estudio ({analytes.length}/10)</div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {analytes.map((a, i) => (
                        <span key={a.id} className="px-2 py-0.5 rounded bg-slate-950 text-amber-300 font-mono text-[11px]">
                          #{i + 1} {a.name} ({a.conc} {a.unit})
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[10px] font-bold uppercase text-slate-400">Elaborado y Evaluado Por</div>
                    <div className="font-bold text-slate-900 mt-1">{analystProfile.fullName}</div>
                    <div className="text-slate-600">
                      Código: <span className="font-mono">{analystProfile.analystCode}</span> • {analystProfile.role}
                    </div>
                    <div className="text-slate-500 mt-1">{analystProfile.department}</div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 sm:col-span-2">
                    <div className="text-[10px] font-bold uppercase text-slate-400">Trazabilidad Electrónica</div>
                    <div className="font-mono text-slate-800 mt-1">Fecha Emisión: {new Date().toLocaleString('es-CO')}</div>
                    <div className="text-slate-600 mt-0.5">Marco Regulatorio: {currentFramework.title}</div>
                    <div className="text-slate-500 mt-0.5 font-mono text-[11px]">Sesión UID: {user?.uid || 'Local-Verified'}</div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ================================================================
              MÓDULO 12: ARQUITECTURA DE SOFTWARE E INTEGRACIÓN CON GITHUB
              ================================================================ */}
          {activeTab === 'github' && (() => {
            const readmeTemplate = `# AnalytiVal GxP — Validación y Verificación Analítica (${INSTRUMENT_PRESETS[technique]?.shortLabel})

Repositorio vinculado: \`${GITHUB_REPO_SLUG}\`

## Lineamientos Normativos Soportados
- **USP <1225>**: Validación de procedimientos analíticos.
- **USP <1226>**: Verificación de procedimientos compendiales.
- **ICH Q2(R2)**: Validación basada en ciencia y gestión de riesgos.
- **Eurachem**: Aptitud para el uso, incertidumbre, límites *r* y *R*, HorRat y recuperación/CRM.

## Técnicas Instrumentales
- HPLC / UHPLC (DAD, UV-Vis, FLD)
- GC / GC-FID / Headspace-GC-MS
- ICP-OES (Emisión por Plasma)
- AAS (Absorción Atómica)
`;
            const backupJson = JSON.stringify(
              {
                repository: GITHUB_REPO_SLUG,
                exportedAt: new Date().toISOString(),
                analyst: analystProfile,
                technique,
                framework: currentFramework.code,
                methodInfo,
                specificityData,
                linearitySystem,
                linearityMethod,
                precisionData,
                accuracyData,
                sensitivityData,
                robustnessData
              },
              null,
              2
            );

            return (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                      <GitBranch className="w-5 h-5 text-sky-600" />
                      Arquitectura del Software y Despliegue en GitHub
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Estructura modular y flujo CI/CD para <span className="font-mono font-bold text-slate-800">{GITHUB_REPO_SLUG}</span>.
                    </p>
                  </div>
                  <a
                    href={GITHUB_REPO_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <GitBranch className="w-3.5 h-3.5 text-sky-400" />
                    Ver Repositorio en GitHub
                  </a>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="font-bold text-xs text-slate-900 mb-1.5 flex items-center gap-1.5">
                      <FileCode2 className="w-4 h-4 text-sky-600" /> Estructura Recomendada
                    </div>
                    <pre className="font-mono text-[11px] text-slate-700 leading-relaxed whitespace-pre-wrap">
{`${GITHUB_REPO_NAME}/
├── src/
│   ├── components/
│   ├── engine/
│   │   ├── olsRegression.js
│   │   ├── cochranAnova.js
│   │   └── youdenSteiner.js
│   └── presets/
│       └── instruments.js
├── .github/workflows/deploy.yml
└── README.md`}
                    </pre>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="font-bold text-xs text-slate-900 mb-1.5">Despliegue Web en GitHub Pages</div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Cada <em>commit</em> o <em>pull request</em> aprobado en <code className="font-mono bg-slate-200 px-1 rounded">main</code> ejecuta el flujo de compilación y publica la aplicación estática en GitHub Pages con trazabilidad de versión y hash de commit.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="font-bold text-xs text-slate-900 mb-1.5">Armonización Multinorma</div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Separa las fórmulas quimiométricas (OLS, ANOVA, Cochran, HorRat, Youden) de los umbrales regulatorios de <strong>USP &lt;1225&gt;</strong>, <strong>USP &lt;1226&gt;</strong>, <strong>ICH Q2(R2)</strong> y <strong>Eurachem</strong>.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="bg-slate-950 text-slate-100 rounded-2xl p-4 font-mono text-xs space-y-2">
                    <div className="flex items-center justify-between text-sky-400 font-bold">
                      <span>Plantilla README.md</span>
                      <button
                        onClick={() => handleCopySnippet('readme', readmeTemplate)}
                        className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] flex items-center gap-1 cursor-pointer"
                      >
                        {copiedSnippet === 'readme' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        Copiar
                      </button>
                    </div>
                    <pre className="text-[11px] text-slate-300 overflow-x-auto max-h-48 whitespace-pre-wrap">{readmeTemplate}</pre>
                  </div>

                  <div className="bg-slate-950 text-slate-100 rounded-2xl p-4 font-mono text-xs space-y-2">
                    <div className="flex items-center justify-between text-sky-400 font-bold">
                      <span>Respaldo Estructurado (JSON)</span>
                      <button
                        onClick={() => handleCopySnippet('json', backupJson)}
                        className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] flex items-center gap-1 cursor-pointer"
                      >
                        {copiedSnippet === 'json' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        Copiar JSON
                      </button>
                    </div>
                    <pre className="text-[11px] text-slate-300 overflow-x-auto max-h-48 whitespace-pre-wrap">{backupJson}</pre>
                  </div>
                </div>
              </div>
            );
          })()}
        </main>
      </div>

      {/* ====================================================================
          MODALES: ESTUDIOS GUARDADOS, AUDIT TRAIL E IMPORTADOR CSV
          ==================================================================== */}
      {modalType && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-2">
                {modalType === 'studies' && (
                  <>
                    <FolderOpen className="w-4 h-4 text-teal-400" /> Repositorio en la Nube de Estudios de Validación
                  </>
                )}
                {modalType === 'audit' && (
                  <>
                    <History className="w-4 h-4 text-purple-400" /> Registro de Auditoría GxP (Audit Trail)
                  </>
                )}
                {modalType === 'csv' && (
                  <>
                    <Upload className="w-4 h-4 text-teal-400" /> Importar Tabla Cruda CSV / Excel ({linearityMode === 'system' ? 'Sistema' : 'Método'})
                  </>
                )}
              </h3>
              <button
                onClick={() => setModalType(null)}
                className="text-slate-400 hover:text-white text-lg font-bold leading-none cursor-pointer"
              >
                ×
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              {modalType === 'studies' && (
                <>
                  {savedStudies.length === 0 ? (
                    <div className="text-center py-10 text-slate-500">
                      Aún no hay estudios guardados. Use el botón <strong>"Guardar Estudio"</strong> en la barra superior.
                    </div>
                  ) : (
                    savedStudies.map((st) => (
                      <div
                        key={st.id}
                        className="p-4 rounded-xl border border-slate-200 hover:border-teal-400 flex flex-wrap items-center justify-between gap-3 bg-slate-50"
                      >
                        <div>
                          <div className="font-bold text-slate-900 text-sm">{st.studyName}</div>
                          <div className="text-slate-500 mt-0.5">
                            Analito: {st.analyte} • Normativa: <strong>{st.frameworkKey}</strong> • Analista: {st.analystName} ({st.analystCode})
                          </div>
                          <div className="font-mono text-[11px] text-slate-400 mt-0.5">
                            Guardado: {st.updatedAt ? new Date(st.updatedAt).toLocaleString('es-CO') : '-'}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleLoadStudy(st)}
                            className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-bold cursor-pointer"
                          >
                            Cargar
                          </button>
                          <button
                            onClick={() => handleDeleteStudy(st)}
                            className="p-1.5 rounded-lg border border-slate-300 text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </>
              )}

              {modalType === 'audit' && (
                <>
                  {auditLogs.length === 0 ? (
                    <div className="text-center py-8 text-slate-500">Sin eventos registrados en esta sesión.</div>
                  ) : (
                    <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                      {auditLogs.map((log) => (
                        <div key={log.id} className="p-3 bg-white hover:bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <span className="px-2 py-0.5 rounded bg-slate-900 text-teal-300 font-mono font-bold text-[10px] mr-2">
                              {log.action}
                            </span>
                            <span className="font-semibold text-slate-800">{log.details}</span>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              Analista: {log.analystName} ({log.analystCode}) • Marco: {log.framework}
                            </div>
                          </div>
                          <div className="font-mono text-[11px] text-slate-400 shrink-0">
                            {log.timestamp ? new Date(log.timestamp).toLocaleString('es-CO') : ''}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {modalType === 'csv' && (
                <div className="space-y-3">
                  <p className="text-slate-600">
                    Pegue sus datos separados por comas, punto y coma o tabulaciones desde Excel con las columnas:
                    <br />
                    <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-teal-800">
                      Nivel, Concentración, Réplica1, Réplica2, Réplica3
                    </code>
                  </p>
                  <textarea
                    rows={7}
                    value={csvText}
                    onChange={(e) => setCsvText(e.target.value)}
                    placeholder={`50%, 25, 624800, 625900, 625100\n80%, 40, 1001200, 999800, 1000500\n100%, 50, 1250400, 1251900, 1249600\n120%, 60, 1502100, 1500400, 1501800\n150%, 75, 1876500, 1874900, 1877200`}
                    className="w-full p-3 rounded-xl border border-slate-300 font-mono text-xs focus:ring-2 focus:ring-teal-500 outline-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setModalType(null)}
                      className="px-4 py-2 rounded-xl border border-slate-300 font-semibold text-slate-600 cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleImportLinearityCSV}
                      className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-4 h-4" /> Procesar Data Cruda
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
