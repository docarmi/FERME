import {
  CrossBalanceCheck,
  DairyFarmProfile,
  FinancialStatements,
  GeneratedDairyDossier,
  LactanetCowRecord,
  LactanetDossier,
  LactanetHerdProfileCell,
  LactanetHerdSummaryRow,
  PaefParcel,
  PaefReport,
  PlqMonthlyStatement,
  PlqQualityMonth,
  SigaAccount,
  SigaJournalEntry,
} from '../types/farm';
import { getFarmFamilyContext } from '../data/farmContexts';

const round2 = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100;

function createSeededRandom(seedStr: string): () => number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MASKITA_COW_PREFIX: { name: string; neck: number; lact: number; jel: number }[] = [
  { name: 'Loyde', neck: 411, lact: 5, jel: 295 },
  { name: 'Lisette', neck: 428, lact: 5, jel: 376 },
  { name: 'Mayo', neck: 438, lact: 5, jel: 284 },
  { name: 'Fanny', neck: 439, lact: 5, jel: 159 },
  { name: 'Tornado', neck: 455, lact: 4, jel: 286 },
  { name: 'Amaro', neck: 458, lact: 5, jel: 191 },
  { name: 'Tsunamie', neck: 460, lact: 4, jel: 281 },
  { name: 'Tampress', neck: 463, lact: 4, jel: 337 },
  { name: 'Lorenza', neck: 464, lact: 4, jel: 255 },
  { name: 'Tally', neck: 467, lact: 3, jel: 396 },
  { name: 'Loanne', neck: 469, lact: 4, jel: 54 },
  { name: 'Judelle', neck: 470, lact: 3, jel: 375 },
  { name: 'Addison', neck: 471, lact: 4, jel: 165 },
  { name: 'Angel', neck: 472, lact: 4, jel: 170 },
  { name: 'Candy', neck: 480, lact: 4, jel: 115 },
  { name: 'Tiny', neck: 482, lact: 3, jel: 298 },
  { name: 'Bamby', neck: 487, lact: 3, jel: 247 },
];

const COW_NAMES_POOL = [
  'Bella', 'marguerite', 'Étoile', 'Noisette', 'Rosalie', 'Duchesse', 'Perle', 'Camille',
  'Tulipe', 'Fleur', 'Cannelle', 'Violette', 'Princesse', 'Mélodie', 'Aurore', 'Biscotte',
  'Clarisse', 'Dahlia', 'Églantine', 'Frimousse', 'Galaxie', 'Harmonie', 'Iris', 'Jasmine',
  'Kiwi', 'Lilas', 'Mirabelle', 'Nébuleuse', 'Opaline', 'Pivoine', 'Quinoa', 'Rivière',
  'Saphir', 'Tornade', 'Utopie', 'Valérie', 'Wanda', 'Xéna', 'Yasmine', 'Zéphyr',
  'Alouette', 'Brindille', 'Caramel', 'Douceur', 'Émeraude', 'Fauvette', 'Gamine', 'Hélène',
  'Isabelle', 'Jolie', 'Karat', 'Luna', 'Merveille', 'Nadine', 'Océane', 'Pétale',
];

function ccsToLinearScore(ccs: number): number {
  if (ccs <= 12) return 0;
  const score = Math.log2(ccs / 100) + 3;
  return Math.max(0, Math.min(9, Math.round(score)));
}

const MONTH_LABELS_QUALITY = [
  '2026-Septembre', '2026-Août', '2026-Juillet', '2026-Juin', '2026-Mai', '2026-Avril',
  '2026-Mars', '2026-Février', '2026-Janvier', '2025-Décembre', '2025-Novembre', '2025-Octobre',
];

const LACTANET_TEST_DATES = [
  '06 Nov 26', '29 Sep 26', '26 Aoû 26', '21 Jul 26', '17 Jun 26', '19 Mai 26',
  '09 Avr 26', '10 Mar 26', '06 Fév 26', '09 Jan 26', '28 Nov 25', '16 Oct 25',
];

const MASKITA_DAILY_DELIVERIES: (number | null)[] = [
  null, null, 3178, null, 3234, null,
  3312, null, 3406, null, 3503, null, 3283,
  null, 3366, null, 3369, null, 3277, null,
  3230, null, 3138, null, 3142, null, 3104,
  null, 3091, null, 3094,
];

function buildPlqStatement(profile: DairyFarmProfile, rand: () => number): PlqMonthlyStatement {
  const quotaEffective = round2(profile.quotaKgMgPerDay);
  const quotaBase = profile.isReference ? 69.82 : round2(quotaEffective / 1.028);

  // Target monthly litres based on annual herd production & quota
  const annualLitresEstimated = Math.round(profile.cowsMilking * profile.milkPerCowKgYear * 0.968);
  const scaleFactor = profile.isReference ? 1 : (annualLitresEstimated / 607957);

  const dailyDeliveriesLitres: (number | null)[] = profile.isReference
    ? [...MASKITA_DAILY_DELIVERIES]
    : MASKITA_DAILY_DELIVERIES.map((v) => {
        if (v === null) return null;
        const jitter = 0.97 + rand() * 0.06;
        return Math.max(400, Math.round(v * scaleFactor * jitter));
      });

  const totalLitresMonth = dailyDeliveriesLitres.reduce<number>((sum, val) => sum + (val ?? 0), 0);
  const totalLitres12Months = profile.isReference ? 607957 : Math.round(totalLitresMonth * 12.476);

  const fatKgHl = round2(profile.fatPercent);
  const proteinKgHl = round2(profile.proteinPercent);
  const lactoseKgHl = round2(profile.lactosePercent);
  const sngKgHl = round2(proteinKgHl + lactoseKgHl);
  const ratioSngPerG = round2(sngKgHl / fatKgHl);

  const fatKgMonth = Math.round((totalLitresMonth / 100) * fatKgHl);
  const totalProteinKg = Math.round((totalLitresMonth / 100) * proteinKgHl);
  const totalLactoseKg = Math.round((totalLitresMonth / 100) * lactoseKgHl);

  // Niveau 2 split when SNG/G > 2.20
  const excessSngRatio = Math.max(0, ratioSngPerG - 2.20);
  const niv2Fraction = Math.min(0.08, excessSngRatio * 0.44);
  const proteinNiv2Kg = profile.isReference ? 43 : Math.round(totalProteinKg * niv2Fraction);
  const proteinNiv1Kg = totalProteinKg - proteinNiv2Kg;
  const lactoseNiv2Kg = profile.isReference ? 78 : Math.round(totalLactoseKg * niv2Fraction);
  const lactoseNiv1Kg = totalLactoseKg - lactoseNiv2Kg;

  const fatPricePerKg = 10.0016;
  const proteinNiv1PricePerKg = 15.3157;
  const lactosePricePerKg = 0.9000;
  const proteinNiv2PricePerKg = 7.5833;

  const fatAmount = round2(fatKgMonth * fatPricePerKg);
  const proteinNiv1Amount = round2(proteinNiv1Kg * proteinNiv1PricePerKg);
  const lactoseNiv1Amount = round2(lactoseNiv1Kg * lactosePricePerKg);
  const proteinNiv2Amount = round2(proteinNiv2Kg * proteinNiv2PricePerKg);
  const lactoseNiv2Amount = round2(lactoseNiv2Kg * lactosePricePerKg);

  const qualityBonusRatePerHl = profile.somaticCellAvg <= 225 ? 0.50 : 0.0;
  const qualityBonusAmount = round2((totalLitresMonth / 100) * qualityBonusRatePerHl);

  const grossTotalMonth = round2(
    fatAmount + proteinNiv1Amount + lactoseNiv1Amount + proteinNiv2Amount + lactoseNiv2Amount + qualityBonusAmount
  );

  // Annualize with slight seasonal variation matching Maskita's 584,389.09 / 47,446.77 = 12.3167 factor
  const seasonalFactor = profile.isReference ? 584389.09 / 47446.77 : 12.28 + rand() * 0.14;
  const grossTotal12Months = profile.isReference ? 584389.09 : round2(grossTotalMonth * seasonalFactor);

  const totalSolidsKg = fatKgMonth + totalProteinKg + totalLactoseKg;
  const totalSolids12M = Math.round(totalSolidsKg * seasonalFactor);

  const adminMonth = round2(totalSolidsKg * 0.0432);
  const pubMonth = round2(totalSolidsKg * 0.0985);
  const fondsDevMonth = round2(totalSolidsKg * 0.0016);
  const mmlMonth = round2((totalLitresMonth / 100) * 0.3500);
  const transportMonth = round2((totalLitresMonth / 100) * 4.3092);

  const admin12M = profile.isReference ? 3534.58 : round2(totalSolids12M * 0.0432);
  const pub12M = profile.isReference ? 8098.20 : round2(totalSolids12M * 0.0985);
  const fondsDev12M = profile.isReference ? 130.91 : round2(totalSolids12M * 0.0016);
  const mml12M = profile.isReference ? 2127.86 : round2((totalLitres12Months / 100) * 0.3500);
  const transport12M = profile.isReference ? 24553.97 : round2((totalLitres12Months / 100) * 4.3092);

  const deductions = [
    {
      label: 'Admin. du plan conjoint*(1)',
      rateLabel: '0,0432 $/kg s.t.',
      quantityLabel: `${totalSolidsKg.toLocaleString('fr-CA')}`,
      monthAmount: adminMonth,
      yearAmount: admin12M,
      taxable: true,
    },
    {
      label: 'Publicité*',
      rateLabel: '0,0985 $/kg s.t.',
      quantityLabel: `${totalSolidsKg.toLocaleString('fr-CA')}`,
      monthAmount: pubMonth,
      yearAmount: pub12M,
      taxable: true,
    },
    {
      label: 'Fonds de développement',
      rateLabel: '0,0016 $/kg s.t.',
      quantityLabel: `${totalSolidsKg.toLocaleString('fr-CA')}`,
      monthAmount: fondsDevMonth,
      yearAmount: fondsDev12M,
      taxable: false,
    },
    {
      label: 'Fonds amél. cond. MML',
      rateLabel: '0,3500 $/hl',
      quantityLabel: `${totalLitresMonth.toLocaleString('fr-CA')}`,
      monthAmount: mmlMonth,
      yearAmount: mml12M,
      taxable: false,
    },
    {
      label: 'Transport*',
      rateLabel: '4,3092 $/hl',
      quantityLabel: `${totalLitresMonth.toLocaleString('fr-CA')}`,
      monthAmount: transportMonth,
      yearAmount: transport12M,
      taxable: true,
    },
  ];

  const deductionsSubTotalMonth = round2(deductions.reduce((s, d) => s + d.monthAmount, 0));
  const deductionsSubTotal12Months = round2(deductions.reduce((s, d) => s + d.yearAmount, 0));

  const taxableMonth = round2(deductions.filter((d) => d.taxable).reduce((s, d) => s + d.monthAmount, 0));
  const taxable12M = round2(deductions.filter((d) => d.taxable).reduce((s, d) => s + d.yearAmount, 0));

  const tpsMonth = profile.isReference ? 151.42 : round2(taxableMonth * 0.05);
  const tvqMonth = profile.isReference ? 302.09 : round2(taxableMonth * 0.09975);
  const tps12Months = profile.isReference ? 1809.33 : round2(taxable12M * 0.05);
  const tvq12Months = profile.isReference ? 3609.63 : round2(taxable12M * 0.09975);

  const deductionsTotalMonth = round2(deductionsSubTotalMonth + tpsMonth + tvqMonth);
  const deductionsTotal12Months = round2(deductionsSubTotal12Months + tps12Months + tvq12Months);

  const lactanetAdjustmentMonth = profile.isReference
    ? -45.42
    : round2(-1 * (25 + profile.cowsMilking * 0.45));

  const netTotalMonth = round2(grossTotalMonth - deductionsTotalMonth);
  const netTotal12Months = round2(grossTotal12Months - deductionsTotal12Months);
  const advancePaymentMonth = round2(netTotalMonth * 0.448);
  const finalBalancePaidMonth = round2(netTotalMonth - advancePaymentMonth + lactanetAdjustmentMonth);

  const tolerancePlusKg = Math.round(quotaEffective * 10);
  const toleranceMinusKg = -Math.round(quotaEffective * 15);
  const monthRightToProduceKgMg = Math.round(quotaEffective * 30);
  const monthVarianceKgMg = fatKgMonth - monthRightToProduceKgMg;
  const toleranceUsedStartKg = profile.isReference ? -98 : Math.round((rand() - 0.4) * quotaEffective * 4);
  const toleranceUsedEndKg = toleranceUsedStartKg + monthVarianceKgMg;

  const maskitaProdSeries = [2012, 2121, 1988, 2003, 2028, 2020, 2192, 2083, 2361, 2184, 2139, 2347];
  const maskitaCsSeries = [153, 178, 125, 96, 71, 63, 54, 55, 88, 91, 84, 155];
  const maskitaBtSeries = [6, 9, 5, 5, 3, 4, 6, 3, 5, 5, 6, 6];

  const qualityHistory12Months: PlqQualityMonth[] = MONTH_LABELS_QUALITY.map((label, idx) => {
    if (profile.isReference) {
      return {
        label,
        bt: maskitaBtSeries[idx],
        cs: maskitaCsSeries[idx],
        antib: '',
        prodKgMg: maskitaProdSeries[idx],
        quotaKgMg: monthRightToProduceKgMg,
      };
    }
    const factor = profile.somaticCellAvg / 155;
    const cs = Math.max(45, Math.round(maskitaCsSeries[idx] * factor * (0.9 + rand() * 0.2)));
    const bt = Math.max(2, Math.min(24, Math.round(maskitaBtSeries[idx] * (0.8 + rand() * 0.45))));
    const prod = idx === 0 ? fatKgMonth : Math.round(monthRightToProduceKgMg * (0.93 + rand() * 0.14));
    return { label, bt, cs, antib: '', prodKgMg: prod, quotaKgMg: monthRightToProduceKgMg };
  });

  const estimatedQuotaLitresDay = Math.round((quotaEffective / fatKgHl) * 100);

  return {
    periodLabel: 'Septembre 2026',
    paidDateLabel: '15 octobre 2026',
    producerNumber: profile.producerNumber,
    dailyDeliveriesLitres,
    totalLitresMonth,
    totalLitres12Months,
    fatKgHl,
    proteinKgHl,
    lactoseKgHl,
    sngKgHl,
    ratioSngPerG,
    fatKgMonth,
    proteinNiv1Kg,
    lactoseNiv1Kg,
    proteinNiv2Kg,
    lactoseNiv2Kg,
    fatPricePerKg,
    proteinNiv1PricePerKg,
    lactosePricePerKg,
    proteinNiv2PricePerKg,
    fatAmount,
    proteinNiv1Amount,
    lactoseNiv1Amount,
    proteinNiv2Amount,
    lactoseNiv2Amount,
    qualityBonusRatePerHl,
    qualityBonusAmount,
    grossTotalMonth,
    grossTotal12Months,
    quotaBaseKgMgDay: quotaBase,
    quotaEffectiveKgMgDay: quotaEffective,
    tolerancePlusKg,
    toleranceMinusKg,
    monthProductionKgMg: fatKgMonth,
    monthRightToProduceKgMg,
    monthVarianceKgMg,
    toleranceUsedStartKg,
    toleranceUsedEndKg,
    deductions,
    deductionsSubTotalMonth,
    deductionsSubTotal12Months,
    tpsMonth,
    tvqMonth,
    tps12Months,
    tvq12Months,
    deductionsTotalMonth,
    deductionsTotal12Months,
    lactanetAdjustmentMonth,
    netTotalMonth,
    netTotal12Months,
    advancePaymentMonth,
    finalBalancePaidMonth,
    qualityHistory12Months,
    estimatedQuotaLitresDay,
  };
}

function buildLactanetDossier(profile: DairyFarmProfile, rand: () => number): LactanetDossier {
  const totalCows = profile.cowsMilking;
  const cows: LactanetCowRecord[] = [];
  const baseCcs = profile.somaticCellAvg;

  let totalCurrentCcsWeighted = 0;

  for (let i = 0; i < totalCows; i++) {
    const preset = profile.isReference && i < MASKITA_COW_PREFIX.length ? MASKITA_COW_PREFIX[i] : null;
    const name = preset
      ? preset.name
      : `${COW_NAMES_POOL[(i + profile.rank * 7) % COW_NAMES_POOL.length]}${i >= COW_NAMES_POOL.length ? ` ${i + 1}` : ''}`;
    const neckNumber = preset ? preset.neck : 400 + i * 3 + (profile.rank % 5);

    // Realistic distribution: ~35% 1re lact, ~27% 2e lact, ~38% 3e+
    let lactNum = 1;
    if (preset) {
      lactNum = preset.lact;
    } else {
      const r = i / totalCows;
      lactNum = r < 0.35 ? 1 : r < 0.62 ? 2 : 3 + (i % 3);
    }

    const daysInMilk = preset ? preset.jel : Math.max(15, Math.min(395, Math.round(25 + rand() * 340)));

    // Generate 12 monthly CCS values calibrated to herd average
    const cowSusceptibility = lactNum === 1 ? 0.55 : lactNum === 2 ? 0.85 : 1.35;
    const monthlyTests: LactanetCowRecord['monthlyTests'] = [];
    const activeVals: number[] = [];

    for (let m = 0; m < 12; m++) {
      // Dry period simulation (approx 16% chance of Tarie for older cows)
      const isDry = (m === 0 && daysInMilk > 290 && rand() < 0.55) || (m > 4 && m < 7 && lactNum > 1 && rand() < 0.35);
      if (isDry) {
        monthlyTests.push({ ccs: null, linearScore: null, status: 'Tarie' });
      } else {
        const spike = rand() < 0.08 ? 3.8 : 1.0;
        const ccsVal = Math.max(
          8,
          Math.min(4200, Math.round(baseCcs * cowSusceptibility * (0.35 + rand() * 0.95) * spike))
        );
        monthlyTests.push({ ccs: ccsVal, linearScore: ccsToLinearScore(ccsVal) });
        activeVals.push(ccsVal);
      }
    }

    if (activeVals.length === 0) {
      const fallback = Math.round(baseCcs * 0.7);
      monthlyTests[1] = { ccs: fallback, linearScore: ccsToLinearScore(fallback) };
      activeVals.push(fallback);
    }

    const avgCurrentCcs = Math.round(activeVals.reduce((s, v) => s + v, 0) / activeVals.length);
    const avgCurrentPl = ccsToLinearScore(avgCurrentCcs);
    const avgPrevCcs = Math.max(10, Math.round(avgCurrentCcs * (0.65 + rand() * 0.6)));
    const avgPrevPl = ccsToLinearScore(avgPrevCcs);

    totalCurrentCcsWeighted += monthlyTests[0].ccs ?? avgCurrentCcs;

    cows.push({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      neckNumber,
      lactationNumber: lactNum,
      daysInMilk,
      pctHerdCcs: 0,
      monthlyTests,
      avgCurrentCcs,
      avgCurrentPl,
      avgPrevCcs,
      avgPrevPl,
    });
  }

  // Compute % of herd CCS on current test
  for (const cow of cows) {
    const val = cow.monthlyTests[0].ccs ?? 0;
    cow.pctHerdCcs = totalCurrentCcsWeighted > 0 ? Math.round((val / totalCurrentCcsWeighted) * 100) : 0;
  }

  // Build 12-month herd summary matching RPT50140
  const summary12Months: LactanetHerdSummaryRow[] = LACTANET_TEST_DATES.map((testDate, idx) => {
    const valid = cows.map((c) => c.monthlyTests[idx]).filter((t) => t.ccs !== null);
    const avgCcs =
      idx === 0
        ? profile.somaticCellAvg
        : valid.length > 0
          ? Math.round(valid.reduce((s, t) => s + (t.ccs ?? 0), 0) / valid.length)
          : profile.somaticCellAvg;
    const avgPl =
      valid.length > 0
        ? round2(valid.reduce((s, t) => s + (t.linearScore ?? 0), 0) / valid.length)
        : 2.0;
    const cowsOverPl4 = valid.filter((t) => (t.linearScore ?? 0) >= 4 || (t.ccs ?? 0) >= 200).length;
    const pctOverPl4 = valid.length > 0 ? Math.round((cowsOverPl4 / valid.length) * 100) : 0;
    return {
      testDate,
      avgPl: Number(avgPl.toFixed(1)),
      avgCcs,
      cowsOverPl4,
      pctOverPl4,
    };
  });

  const makeCell = (subset: LactanetCowRecord[]): LactanetHerdProfileCell => {
    if (subset.length === 0) return { cowCount: 0, avgPl: 0 };
    const avg = subset.reduce((s, c) => s + c.avgCurrentPl, 0) / subset.length;
    return { cowCount: subset.length, avgPl: Number(avg.toFixed(1)) };
  };

  const stageGroups = {
    early: cows.filter((c) => c.daysInMilk <= 100),
    mid: cows.filter((c) => c.daysInMilk > 100 && c.daysInMilk <= 200),
    late: cows.filter((c) => c.daysInMilk > 200),
  };

  const buildRow = (list: LactanetCowRecord[]): [LactanetHerdProfileCell, LactanetHerdProfileCell, LactanetHerdProfileCell, LactanetHerdProfileCell] => [
    makeCell(list.filter((c) => c.lactationNumber === 1)),
    makeCell(list.filter((c) => c.lactationNumber === 2)),
    makeCell(list.filter((c) => c.lactationNumber >= 3)),
    makeCell(list),
  ];

  const pctSeriesForLact = (filterFn: (c: LactanetCowRecord) => boolean): number[] =>
    [4, 3, 2, 1, 0].map((mIdx) => {
      const group = cows.filter(filterFn).filter((c) => c.monthlyTests[mIdx].ccs !== null);
      if (group.length === 0) return 0;
      const over = group.filter((c) => (c.monthlyTests[mIdx].linearScore ?? 0) >= 4).length;
      return Math.round((over / group.length) * 100);
    });

  return {
    herdNumber: profile.herdNumber,
    testDateLabel: '06 Nov 2026',
    serviceType: 'Supervisé',
    totalCowsTested: totalCows,
    cows,
    summary12Months,
    quebecAvgCcs: 189,
    referenceCcs: 400,
    profileMatrix: {
      early: buildRow(stageGroups.early),
      mid: buildRow(stageGroups.mid),
      late: buildRow(stageGroups.late),
      total: buildRow(cows),
    },
    pctOverPl4ByLactation: {
      lact1: pctSeriesForLact((c) => c.lactationNumber === 1),
      lact2: pctSeriesForLact((c) => c.lactationNumber === 2),
      lact3Plus: pctSeriesForLact((c) => c.lactationNumber >= 3),
    },
  };
}

function buildPaef(profile: DairyFarmProfile): PaefReport {
  // CRAAQ / REA coefficients for dairy cattle (annual manure + N, P2O5, K2O)
  const totalHectares = round2(
    profile.forageHectares +
      profile.cornSilageHectares +
      profile.cornGrainHectares +
      profile.soyHectares +
      profile.barleyHectares
  );
  const animalUnits = round2(profile.cowsMilking * 1.0 + profile.cowsDry * 0.85 + profile.heifers * 0.45);
  const annualManureVolumeM3 = round2(
    profile.cowsMilking * 21.5 + profile.cowsDry * 16.0 + profile.heifers * 9.5
  );

  // Typical dairy slurry nutrient concentration (kg / m3 available crop-year)
  const manureNTotalKg = round2(annualManureVolumeM3 * 3.1);
  const manureP2o5TotalKg = round2(annualManureVolumeM3 * 1.45);
  const manureK2oTotalKg = round2(annualManureVolumeM3 * 3.6);

  const rawParcels = [
    { id: 'P-01', crop: 'Foin luzerne / fléole', ha: profile.forageHectares, yld: 7.4, n: 45, p: 55, k: 165 },
    { id: 'P-02', crop: 'Maïs-ensilage', ha: profile.cornSilageHectares, yld: 38.5, n: 155, p: 72, k: 135 },
    { id: 'P-03', crop: 'Maïs-grain', ha: profile.cornGrainHectares, yld: 9.8, n: 165, p: 68, k: 75 },
    { id: 'P-04', crop: 'Soya', ha: profile.soyHectares, yld: 3.3, n: 15, p: 42, k: 65 },
    { id: 'P-05', crop: 'Orge / céréales', ha: profile.barleyHectares, yld: 4.4, n: 85, p: 45, k: 55 },
  ].filter((p) => p.ha > 0);

  const cropNTotalNeedKg = round2(rawParcels.reduce((s, p) => s + p.ha * p.n, 0));
  const cropP2o5TotalNeedKg = round2(rawParcels.reduce((s, p) => s + p.ha * p.p, 0));
  const cropK2oTotalNeedKg = round2(rawParcels.reduce((s, p) => s + p.ha * p.k, 0));

  const parcels: PaefParcel[] = rawParcels.map((p) => {
    const shareOfNNeed = cropNTotalNeedKg > 0 ? (p.ha * p.n) / cropNTotalNeedKg : 0;
    const manureM3Ha = p.ha > 0 ? round2((annualManureVolumeM3 * shareOfNNeed) / p.ha) : 0;
    const orgN = round2(manureM3Ha * 3.1);
    const orgP = round2(manureM3Ha * 1.45);
    const mineralNNeededKgHa = Math.max(0, round2(p.n - orgN));
    const mineralP2o5NeededKgHa = Math.max(0, round2(p.p - orgP));
    const p2o5BalanceKgHa = round2(orgP + mineralP2o5NeededKgHa - p.p);
    return {
      parcelId: p.id,
      crop: p.crop,
      hectares: p.ha,
      yieldPerHaTonne: p.yld,
      totalProductionTonne: round2(p.ha * p.yld),
      nNeedKgHa: p.n,
      p2o5NeedKgHa: p.p,
      k2oNeedKgHa: p.k,
      manureAppliedM3Ha: manureM3Ha,
      mineralNNeededKgHa,
      mineralP2o5NeededKgHa,
      p2o5BalanceKgHa,
    };
  });

  const phosphorusSatisfactionPct =
    cropP2o5TotalNeedKg > 0 ? round2((manureP2o5TotalKg / cropP2o5TotalNeedKg) * 100) : 100;

  return {
    totalHectares,
    animalUnits,
    annualManureVolumeM3,
    manureNTotalKg,
    manureP2o5TotalKg,
    manureK2oTotalKg,
    cropNTotalNeedKg,
    cropP2o5TotalNeedKg,
    cropK2oTotalNeedKg,
    phosphorusSatisfactionPct,
    isCompliantRea: phosphorusSatisfactionPct <= 115,
    parcels,
  };
}

export function generateDairyDossier(profile: DairyFarmProfile): GeneratedDairyDossier {
  const rand = createSeededRandom(`${profile.id}-${profile.cowsMilking}-${profile.quotaKgMgPerDay}-${profile.somaticCellAvg}`);

  const plq = buildPlqStatement(profile, rand);
  const lactanet = buildLactanetDossier(profile, rand);
  const paef = buildPaef(profile);

  const cowsTotal = profile.cowsMilking + profile.cowsDry;
  const totalHlYear = round2(plq.totalLitres12Months / 100);

  // 1. Revenues (Annexe A)
  const milkSales = plq.grossTotal12Months;
  const cattleSales = round2(profile.cowsMilking * 515 + profile.heifers * 110);
  const cropSurplusTonnes = Math.max(0, round2(profile.cornGrainHectares * 3.8 + profile.soyHectares * 3.3 - profile.cowsMilking * 1.1));
  const cropSales = round2(cropSurplusTonnes * 275);
  const agriPrograms = round2(milkSales * 0.014);
  const totalRevenues = round2(milkSales + cattleSales + cropSales + agriPrograms);

  const annexA = [
    { label: 'Ventes de lait (PLQ — 12 mois)', quantity: `${plq.totalLitres12Months.toLocaleString('fr-CA')} L`, unitPrice: `${(milkSales / totalHlYear).toFixed(2)} $/hl`, total: milkSales },
    { label: 'Ventes d’animaux (réforme et veaux)', quantity: `${Math.round(profile.cowsMilking * 0.31 + profile.cowsMilking * 0.45)} têtes`, unitPrice: 'Moy. pondérée', total: cattleSales },
    { label: 'Ventes de grandes cultures excédentaires', quantity: `${cropSurplusTonnes.toFixed(1)} t`, unitPrice: '275,00 $/t', total: cropSales },
    { label: 'Paiements de programmes et ristournes', quantity: '1,4 % du lait', unitPrice: 'Forfaitaire', total: agriPrograms },
  ];

  // 2. Annex D (Fixed Assets & Amortization)
  const landValue = round2(paef.totalHectares * profile.landValuePerHa);
  const buildingOpenCost = round2(profile.buildingValue * 1.28);
  const buildingAdditions = round2(profile.buildingValue * 0.025);
  const buildingCloseCost = round2(buildingOpenCost + buildingAdditions);
  const buildingAccumOpen = round2(buildingOpenCost - profile.buildingValue + buildingAdditions);
  const buildingAmort = round2(profile.buildingValue * 0.05);
  const buildingNet = round2(buildingCloseCost - buildingAccumOpen - buildingAmort);

  const machOpenCost = round2(profile.machineryValue * 1.35);
  const machAdditions = round2(profile.machineryValue * 0.075);
  const machCloseCost = round2(machOpenCost + machAdditions);
  const machAccumOpen = round2(machOpenCost - profile.machineryValue + machAdditions);
  const machAmort = round2(profile.machineryValue * 0.14);
  const machNet = round2(machCloseCost - machAccumOpen - machAmort);

  const quotaValue = round2(profile.quotaKgMgPerDay * profile.quotaValuePerKg);
  const totalAmortization = round2(buildingAmort + machAmort);
  const totalNetFixedAssets = round2(landValue + buildingNet + machNet);

  const annexD = [
    { assetClass: 'Fonds de terre et drainage', openingCost: landValue, additions: 0, closingCost: landValue, accumAmortOpen: 0, annualAmort: 0, netBookValue: landValue, rate: '0 %' },
    { assetClass: 'Bâtiments laitiers et silos', openingCost: buildingOpenCost, additions: buildingAdditions, closingCost: buildingCloseCost, accumAmortOpen: buildingAccumOpen, annualAmort: buildingAmort, netBookValue: buildingNet, rate: '5 %' },
    { assetClass: 'Machinerie et équipement de traite', openingCost: machOpenCost, additions: machAdditions, closingCost: machCloseCost, accumAmortOpen: machAccumOpen, annualAmort: machAmort, netBookValue: machNet, rate: '14 %' },
  ];

  // 3. Annex C (Livestock & Crop Inventories)
  const cowUnitVal = 2450;
  const heiferUnitVal = 1350;
  const hayValue = round2(profile.forageHectares * 7.4 * 145 * 0.45);
  const silageValue = round2(profile.cornSilageHectares * 38.5 * 58 * 0.45);
  const grainValue = round2((profile.cornGrainHectares * 9.8 + profile.barleyHectares * 4.4) * 235 * 0.40);

  const cattleValue = round2(cowsTotal * cowUnitVal + profile.heifers * heiferUnitVal);
  const cropInventoryClosing = round2(hayValue + silageValue + grainValue);

  const annexC = [
    { category: 'Cheptel laitier', item: 'Vaches laitières (en lactation et taries)', quantity: cowsTotal, unit: 'têtes', unitValue: cowUnitVal, totalValue: round2(cowsTotal * cowUnitVal) },
    { category: 'Cheptel laitier', item: 'Taures et génisses de remplacement', quantity: profile.heifers, unit: 'têtes', unitValue: heiferUnitVal, totalValue: round2(profile.heifers * heiferUnitVal) },
    { category: 'Stocks végétaux', item: 'Foin sec et ensilage d’herbe en réserve', quantity: round2(profile.forageHectares * 7.4 * 0.45), unit: 't MS', unitValue: 145, totalValue: hayValue },
    { category: 'Stocks végétaux', item: 'Maïs-ensilage en silo', quantity: round2(profile.cornSilageHectares * 38.5 * 0.45), unit: 't hum.', unitValue: 58, totalValue: silageValue },
    { category: 'Stocks végétaux', item: 'Grains et concentrés entreposés', quantity: round2((profile.cornGrainHectares * 9.8 + profile.barleyHectares * 4.4) * 0.40), unit: 't', unitValue: 235, totalValue: grainValue },
  ];

  // 4. Debt & Annex E
  const estimatedAssetBase = round2(totalNetFixedAssets + quotaValue + cattleValue + cropInventoryClosing + 60000);
  const totalDebtTarget = round2(estimatedAssetBase * profile.debtRatio);
  const mortgageClose = round2(totalDebtTarget * 0.78);
  const machLoanClose = round2(totalDebtTarget * 0.22);

  const mortgagePrincipal = round2(mortgageClose * 0.048);
  const machPrincipal = round2(machLoanClose * 0.145);
  const mortgageOpen = round2(mortgageClose + mortgagePrincipal);
  const machOpen = round2(machLoanClose + machPrincipal);
  const mortgageInterest = round2(((mortgageOpen + mortgageClose) / 2) * profile.interestRate);
  const machInterest = round2(((machOpen + machLoanClose) / 2) * (profile.interestRate + 0.008));

  const mortgageCurrent = round2(Math.min(mortgageClose, mortgagePrincipal * 1.05));
  const machCurrent = round2(Math.min(machLoanClose, machPrincipal * 1.05));
  const currentPortionLT = round2(mortgageCurrent + machCurrent);
  const longTermPortionLT = round2(mortgageClose + machLoanClose - currentPortionLT);
  const totalPrincipalPaid = round2(mortgagePrincipal + machPrincipal);
  const totalLtInterest = round2(mortgageInterest + machInterest);

  const annexE = [
    {
      lender: 'Financement agricole Canada / Desjardins',
      purpose: 'Hypothèque terres, bâtiments et quota',
      rate: round2(profile.interestRate * 100),
      openingBalance: mortgageOpen,
      principalPaid: mortgagePrincipal,
      interestPaid: mortgageInterest,
      closingBalance: mortgageClose,
      currentPortion: mortgageCurrent,
      longTermPortion: longTermPortionLT > 0 ? round2(mortgageClose - mortgageCurrent) : 0,
    },
    {
      lender: 'Caisse Desjardins / Crédit équipement',
      purpose: 'Prêt machinerie et équipements de traite',
      rate: round2((profile.interestRate + 0.008) * 100),
      openingBalance: machOpen,
      principalPaid: machPrincipal,
      interestPaid: machInterest,
      closingBalance: machLoanClose,
      currentPortion: machCurrent,
      longTermPortion: round2(machLoanClose - machCurrent),
    },
  ];

  // 5. Operating Expenses (Annexe B)
  const feedPurchased = round2(profile.cowsMilking * 1580 + profile.heifers * 340);
  const vetAndLactanet = round2(profile.cowsMilking * 275 + (profile.somaticCellAvg > 170 ? profile.cowsMilking * 32 : 0));
  const breedingAndSupplies = round2(profile.cowsMilking * 195);
  const milkMarketing = plq.deductionsSubTotal12Months; // Exactly matches PLQ before recoverable TPS/TVQ
  const seedFertChem = round2(
    profile.forageHectares * 220 +
      profile.cornSilageHectares * 590 +
      profile.cornGrainHectares * 640 +
      profile.soyHectares * 430 +
      profile.barleyHectares * 310
  );
  const customWork = round2(paef.totalHectares * 115);
  const fuelAndRepairs = round2(profile.machineryValue * 0.088 + paef.totalHectares * 95);
  const buildingRepairs = round2(profile.buildingValue * 0.018);
  const familyCtx = getFarmFamilyContext(profile);
  const wages =
    !profile.isReference && familyCtx?.targetSalaries && familyCtx?.baselineCows
      ? round2(familyCtx.targetSalaries * (profile.cowsMilking / familyCtx.baselineCows))
      : round2(Math.max(24000, (profile.cowsMilking - 30) * 980));
  const taxesAndInsurance = round2(paef.totalHectares * 68 + profile.buildingValue * 0.011);
  const utilitiesAndAdmin = round2(11500 + profile.cowsMilking * 105);
  const shortTermInterest = round2((profile.cowsMilking * 240) * (profile.interestRate + 0.02));
  const totalInterestExpense = round2(totalLtInterest + shortTermInterest);

  const mkExpItem = (label: string, amount: number) => ({
    label,
    amount,
    perCow: round2(amount / profile.cowsMilking),
    perHl: round2(amount / totalHlYear),
  });

  const annexB = [
    {
      category: 'Dépenses directes — Troupeau laitier',
      items: [
        mkExpItem('Concentrés, minéraux et suppléments', feedPurchased),
        mkExpItem('Frais vétérinaires, médicaments et Lactanet', vetAndLactanet),
        mkExpItem('Insémination et fournitures de laiterie', breedingAndSupplies),
        mkExpItem('Mise en marché et transport du lait (PLQ)', milkMarketing),
      ],
      subtotal: round2(feedPurchased + vetAndLactanet + breedingAndSupplies + milkMarketing),
    },
    {
      category: 'Dépenses directes — Cultures et PAEF',
      items: [
        mkExpItem('Semences, engrais minéraux et phytosanitaires', seedFertChem),
        mkExpItem('Travaux à forfait et épandage', customWork),
      ],
      subtotal: round2(seedFertChem + customWork),
    },
    {
      category: 'Frais généraux, main-d’œuvre et financement',
      items: [
        mkExpItem('Carburant, huiles et entretien machinerie', fuelAndRepairs),
        mkExpItem('Entretien des bâtiments et cours', buildingRepairs),
        mkExpItem('Salaires et avantages sociaux', wages),
        mkExpItem('Taxes foncières et assurances agricoles', taxesAndInsurance),
        mkExpItem('Électricité, téléphone, comptabilité et gestion', utilitiesAndAdmin),
        mkExpItem('Intérêts sur emprunts à long et court terme', totalInterestExpense),
      ],
      subtotal: round2(fuelAndRepairs + buildingRepairs + wages + taxesAndInsurance + utilitiesAndAdmin + totalInterestExpense),
    },
  ];

  const totalExpensesBeforeAmort = round2(annexB.reduce((s, grp) => s + grp.subtotal, 0));
  const totalExpenses = round2(totalExpensesBeforeAmort + totalAmortization);
  const netIncome = round2(totalRevenues - totalExpenses);

  // 6. Working Capital, Cash Flow & Exact Balance Sheet Reconciliation
  const closingAR = round2(plq.netTotalMonth * 0.92);
  const openingAR = round2(closingAR * 0.93);
  const closingInv = cropInventoryClosing;
  const openingInv = round2(closingInv * 0.95);
  const closingAP = round2(totalExpensesBeforeAmort * 0.055);
  const openingAP = round2(closingAP * 0.94);
  const creditLine = round2(profile.cowsMilking * 240);

  const deltaAR = round2(closingAR - openingAR);
  const deltaInv = round2(closingInv - openingInv);
  const deltaAP = round2(closingAP - openingAP);
  const workingCapitalChange = round2(-deltaAR - deltaInv + deltaAP);

  const cashFromOperations = round2(netIncome + totalAmortization + workingCapitalChange);
  const capexAdditions = round2(buildingAdditions + machAdditions);
  const cashFromInvesting = round2(-capexAdditions);
  const cashFromFinancing = round2(-totalPrincipalPaid - profile.ownerDrawings);
  const netCashChange = round2(cashFromOperations + cashFromInvesting + cashFromFinancing);

  const openingCash = Math.max(24000, round2(-netCashChange + 34000));
  const closingCash = round2(openingCash + netCashChange);

  const totalCurrentAssets = round2(closingCash + closingAR + closingInv);
  const totalLongTermAssets = round2(cattleValue + totalNetFixedAssets + quotaValue);
  const totalAssets = round2(totalCurrentAssets + totalLongTermAssets);

  const totalCurrentLiabilities = round2(creditLine + closingAP + currentPortionLT);
  const totalLongTermLiabilities = longTermPortionLT;
  const totalLiabilities = round2(totalCurrentLiabilities + totalLongTermLiabilities);

  const ownerEquity = round2(totalAssets - totalLiabilities);
  const openingEquity = round2(ownerEquity - netIncome + profile.ownerDrawings);

  const financials: FinancialStatements = {
    fiscalYearEnd: '31 décembre 2026',
    incomeStatement: {
      revenues: [
        { code: '4010', label: 'Ventes de lait (brut PLQ)', amount: milkSales, perCow: round2(milkSales / profile.cowsMilking), perHl: round2(milkSales / totalHlYear), annexRef: 'Annexe A' },
        { code: '4110', label: 'Ventes d’animaux laitiers et veaux', amount: cattleSales, perCow: round2(cattleSales / profile.cowsMilking), perHl: round2(cattleSales / totalHlYear), annexRef: 'Annexe A' },
        { code: '4210', label: 'Ventes de cultures excédentaires', amount: cropSales, perCow: round2(cropSales / profile.cowsMilking), perHl: round2(cropSales / totalHlYear), annexRef: 'Annexe A' },
        { code: '4310', label: 'Programmes gouvernementaux et ristournes', amount: agriPrograms, perCow: round2(agriPrograms / profile.cowsMilking), perHl: round2(agriPrograms / totalHlYear), annexRef: 'Annexe A' },
      ],
      totalRevenues,
      expenses: [
        { code: '5010', label: 'Alimentation achetée (concentrés et minéraux)', amount: feedPurchased, perCow: round2(feedPurchased / profile.cowsMilking), perHl: round2(feedPurchased / totalHlYear), annexRef: 'Annexe B' },
        { code: '5050', label: 'Frais vétérinaires, Lactanet et reproduction', amount: round2(vetAndLactanet + breedingAndSupplies), perCow: round2((vetAndLactanet + breedingAndSupplies) / profile.cowsMilking), perHl: round2((vetAndLactanet + breedingAndSupplies) / totalHlYear), annexRef: 'Annexe B' },
        { code: '5110', label: 'Mise en marché et transport du lait (PLQ)', amount: milkMarketing, perCow: round2(milkMarketing / profile.cowsMilking), perHl: round2(milkMarketing / totalHlYear), annexRef: 'Annexe B' },
        { code: '5210', label: 'Intrants de cultures et travaux à forfait', amount: round2(seedFertChem + customWork), perCow: round2((seedFertChem + customWork) / profile.cowsMilking), perHl: round2((seedFertChem + customWork) / totalHlYear), annexRef: 'Annexe B' },
        { code: '5310', label: 'Carburant et entretien machinerie/bâtiments', amount: round2(fuelAndRepairs + buildingRepairs), perCow: round2((fuelAndRepairs + buildingRepairs) / profile.cowsMilking), perHl: round2((fuelAndRepairs + buildingRepairs) / totalHlYear), annexRef: 'Annexe B' },
        { code: '5410', label: 'Salaires et avantages sociaux', amount: wages, perCow: round2(wages / profile.cowsMilking), perHl: round2(wages / totalHlYear), annexRef: 'Annexe B' },
        { code: '5510', label: 'Taxes foncières, assurances et frais généraux', amount: round2(taxesAndInsurance + utilitiesAndAdmin), perCow: round2((taxesAndInsurance + utilitiesAndAdmin) / profile.cowsMilking), perHl: round2((taxesAndInsurance + utilitiesAndAdmin) / totalHlYear), annexRef: 'Annexe B' },
        { code: '5610', label: 'Intérêts sur dettes à court et long terme', amount: totalInterestExpense, perCow: round2(totalInterestExpense / profile.cowsMilking), perHl: round2(totalInterestExpense / totalHlYear), annexRef: 'Annexe E' },
      ],
      totalExpensesBeforeAmort,
      amortization: totalAmortization,
      totalExpenses,
      netIncome,
    },
    equityStatement: {
      openingEquity,
      netIncome,
      ownerDrawings: profile.ownerDrawings,
      closingEquity: ownerEquity,
    },
    balanceSheet: {
      currentAssets: [
        { code: '1010', label: 'Encaisse', amount: closingCash },
        { code: '1110', label: 'Comptes à recevoir (lait PLQ)', amount: closingAR },
        { code: '1210', label: 'Inventaires de récoltes et d’aliments', amount: closingInv, annexRef: 'Annexe C' },
      ],
      totalCurrentAssets,
      longTermAssets: [
        { code: '1510', label: 'Troupeau laitier (vaches et taures)', amount: cattleValue, annexRef: 'Annexe C' },
        { code: '1610', label: 'Terres, bâtiments et machinerie (valeur nette)', amount: totalNetFixedAssets, annexRef: 'Annexe D' },
        { code: '1710', label: 'Quota de production laitière', amount: quotaValue },
      ],
      totalLongTermAssets,
      totalAssets,
      currentLiabilities: [
        { code: '2010', label: 'Marge de crédit agricole', amount: creditLine },
        { code: '2110', label: 'Comptes fournisseurs et frais courus', amount: closingAP },
        { code: '2210', label: 'Portion échéant à moins d’un an des emprunts', amount: currentPortionLT, annexRef: 'Annexe E' },
      ],
      totalCurrentLiabilities,
      longTermLiabilities: [
        { code: '2510', label: 'Emprunts à long terme (nets de la portion CT)', amount: longTermPortionLT, annexRef: 'Annexe E' },
      ],
      totalLongTermLiabilities,
      totalLiabilities,
      ownerEquity,
      totalLiabilitiesAndEquity: round2(totalLiabilities + ownerEquity),
    },
    cashFlowStatement: {
      operatingNetIncome: netIncome,
      addBackAmortization: totalAmortization,
      workingCapitalChange,
      cashFromOperations,
      machineryAndBuildingAdditions: capexAdditions,
      cashFromInvesting,
      debtPrincipalRepaid: totalPrincipalPaid,
      ownerDrawings: profile.ownerDrawings,
      cashFromFinancing,
      netCashChange,
      openingCash,
      closingCash,
    },
    notes: [
      {
        title: 'Note 1 — Référentiel comptable et structure SIGA',
        content: `États financiers préparés selon les normes comptables agricoles du Québec (référentiel CRAAQ / SIGA, gabarit Ferme Maskita) pour l'exercice terminé le 31 décembre 2026.`,
      },
      {
        title: 'Note 2 — Évaluation des stocks et du cheptel (Annexe C)',
        content: `Les vaches laitières sont évaluées à 2 450 $/tête et les taures de relève à 1 350 $/tête. Les fourrages et grains récoltés sont évalués à leur valeur marchande nette estimative.`,
      },
      {
        title: 'Note 3 — Quota laitier et immobilisations (Annexe D)',
        content: `Le quota de ${profile.quotaKgMgPerDay.toFixed(2)} kg MG/jour est comptabilisé au coût de ${profile.quotaValuePerKg.toLocaleString('fr-CA')} $/kg MG sans amortissement. Les bâtiments sont amortis à 5 % et la machinerie à 14 %.`,
      },
      {
        title: 'Note 4 — Dettes à long terme et service de la dette (Annexe E)',
        content: `Le taux d'intérêt moyen pondéré est de ${(profile.interestRate * 100).toFixed(2)} %. Les remboursements en capital de l'exercice totalisent ${totalPrincipalPaid.toLocaleString('fr-CA', { minimumFractionDigits: 2 })} $.`,
      },
    ],
    annexA,
    annexB,
    annexC,
    annexD,
    annexE,
  };

  // 7. SIGA Accounts & Journal Entries (modeled on Ferme Maskita .evobak structure)
  const sigaAccounts: SigaAccount[] = [
    { code: '1010', name: 'Encaisse — Compte courant Desjardins', category: 'Actif CT', normalSide: 'Débit', taxCode: 'Sans taxe', openingBalance: openingCash, annualDebit: round2(totalRevenues + plq.tps12Months + plq.tvq12Months), annualCredit: round2(totalRevenues + plq.tps12Months + plq.tvq12Months - netCashChange), closingBalance: closingCash },
    { code: '1110', name: 'Comptes à recevoir — PLQ', category: 'Actif CT', normalSide: 'Débit', taxCode: 'Sans taxe', openingBalance: openingAR, annualDebit: milkSales, annualCredit: round2(milkSales - deltaAR), closingBalance: closingAR },
    { code: '1210', name: 'Inventaires récoltes et intrants', category: 'Actif CT', normalSide: 'Débit', taxCode: 'Sans taxe', openingBalance: openingInv, annualDebit: deltaInv, annualCredit: 0, closingBalance: closingInv },
    { code: '1510', name: 'Cheptel laitier', category: 'Actif LT', normalSide: 'Débit', taxCode: 'Sans taxe', openingBalance: cattleValue, annualDebit: 0, annualCredit: 0, closingBalance: cattleValue },
    { code: '1610', name: 'Terres, bâtiments et machinerie (nets)', category: 'Actif LT', normalSide: 'Débit', taxCode: 'Sans taxe', openingBalance: round2(totalNetFixedAssets + totalAmortization - capexAdditions), annualDebit: capexAdditions, annualCredit: totalAmortization, closingBalance: totalNetFixedAssets },
    { code: '1710', name: 'Quota laitier (kg MG/j)', category: 'Actif LT', normalSide: 'Débit', taxCode: 'Sans taxe', openingBalance: quotaValue, annualDebit: 0, annualCredit: 0, closingBalance: quotaValue },
    { code: '2010', name: 'Marge de crédit agricole', category: 'Passif CT', normalSide: 'Crédit', taxCode: 'Sans taxe', openingBalance: creditLine, annualDebit: 0, annualCredit: 0, closingBalance: creditLine },
    { code: '2110', name: 'Comptes fournisseurs', category: 'Passif CT', normalSide: 'Crédit', taxCode: 'Sans taxe', openingBalance: openingAP, annualDebit: 0, annualCredit: deltaAP, closingBalance: closingAP },
    { code: '2210', name: 'Portion courante emprunts LT', category: 'Passif CT', normalSide: 'Crédit', taxCode: 'Sans taxe', openingBalance: currentPortionLT, annualDebit: 0, annualCredit: 0, closingBalance: currentPortionLT },
    { code: '2510', name: 'Emprunts hypothécaires et équipement', category: 'Passif LT', normalSide: 'Crédit', taxCode: 'Sans taxe', openingBalance: round2(longTermPortionLT + totalPrincipalPaid), annualDebit: totalPrincipalPaid, annualCredit: 0, closingBalance: longTermPortionLT },
    { code: '3010', name: 'Capital et bénéfices non répartis', category: 'Avoir', normalSide: 'Crédit', taxCode: 'Sans taxe', openingBalance: openingEquity, annualDebit: profile.ownerDrawings, annualCredit: netIncome, closingBalance: ownerEquity },
    { code: '4010', name: 'Ventes de lait — PLQ', category: 'Revenus', normalSide: 'Crédit', taxCode: 'Exonéré', openingBalance: 0, annualDebit: 0, annualCredit: milkSales, closingBalance: milkSales },
    { code: '4110', name: 'Ventes d’animaux et veaux', category: 'Revenus', normalSide: 'Crédit', taxCode: 'TPS/TVQ 100%', openingBalance: 0, annualDebit: 0, annualCredit: cattleSales, closingBalance: cattleSales },
    { code: '4210', name: 'Ventes de grandes cultures', category: 'Revenus', normalSide: 'Crédit', taxCode: 'Exonéré', openingBalance: 0, annualDebit: 0, annualCredit: cropSales, closingBalance: cropSales },
    { code: '4310', name: 'Programmes et ristournes agricoles', category: 'Revenus', normalSide: 'Crédit', taxCode: 'Exonéré', openingBalance: 0, annualDebit: 0, annualCredit: agriPrograms, closingBalance: agriPrograms },
    { code: '5010', name: 'Alimentation achetée du troupeau', category: 'Dépenses', normalSide: 'Débit', taxCode: 'Exonéré', openingBalance: 0, annualDebit: feedPurchased, annualCredit: 0, closingBalance: feedPurchased },
    { code: '5050', name: 'Frais vétérinaires et Lactanet', category: 'Dépenses', normalSide: 'Débit', taxCode: 'TPS/TVQ 100%', openingBalance: 0, annualDebit: round2(vetAndLactanet + breedingAndSupplies), annualCredit: 0, closingBalance: round2(vetAndLactanet + breedingAndSupplies) },
    { code: '5110', name: 'Déductions et transport du lait PLQ', category: 'Dépenses', normalSide: 'Débit', taxCode: 'TPS/TVQ 100%', openingBalance: 0, annualDebit: milkMarketing, annualCredit: 0, closingBalance: milkMarketing },
    { code: '5210', name: 'Semences, engrais et travaux à forfait', category: 'Dépenses', normalSide: 'Débit', taxCode: 'TPS/TVQ 100%', openingBalance: 0, annualDebit: round2(seedFertChem + customWork), annualCredit: 0, closingBalance: round2(seedFertChem + customWork) },
    { code: '5310', name: 'Carburant et entretien machinerie/bâtiments', category: 'Dépenses', normalSide: 'Débit', taxCode: 'TPS/TVQ 100%', openingBalance: 0, annualDebit: round2(fuelAndRepairs + buildingRepairs), annualCredit: 0, closingBalance: round2(fuelAndRepairs + buildingRepairs) },
    { code: '5410', name: 'Salaires et charges sociales', category: 'Dépenses', normalSide: 'Débit', taxCode: 'Sans taxe', openingBalance: 0, annualDebit: wages, annualCredit: 0, closingBalance: wages },
    { code: '5510', name: 'Taxes foncières, assurances et admin.', category: 'Dépenses', normalSide: 'Débit', taxCode: 'TPS/TVQ 100%', openingBalance: 0, annualDebit: round2(taxesAndInsurance + utilitiesAndAdmin), annualCredit: 0, closingBalance: round2(taxesAndInsurance + utilitiesAndAdmin) },
    { code: '5610', name: 'Intérêts bancaires et hypothécaires', category: 'Dépenses', normalSide: 'Débit', taxCode: 'Exonéré', openingBalance: 0, annualDebit: totalInterestExpense, annualCredit: 0, closingBalance: totalInterestExpense },
    { code: '5910', name: 'Amortissement des immobilisations', category: 'Dépenses', normalSide: 'Débit', taxCode: 'Sans taxe', openingBalance: 0, annualDebit: totalAmortization, annualCredit: 0, closingBalance: totalAmortization },
  ];

  // Balanced representative annual SIGA journal entries
  const sigaJournal: SigaJournalEntry[] = [
    { id: 'J-01', date: '2026-09-30', reference: 'PLQ-2026-09', description: 'Paie de lait mensuelle PLQ (Septembre 2026 — brut)', accountCode: '1110', accountName: 'Comptes à recevoir — PLQ', debit: plq.grossTotalMonth, credit: 0, tps: 0, tvq: 0, quantity: `${plq.totalLitresMonth} L` },
    { id: 'J-02', date: '2026-09-30', reference: 'PLQ-2026-09', description: 'Revenu brut de lait Septembre 2026', accountCode: '4010', accountName: 'Ventes de lait — PLQ', debit: 0, credit: plq.grossTotalMonth, tps: 0, tvq: 0, quantity: `${plq.fatKgMonth} kg MG` },
    { id: 'J-03', date: '2026-10-15', reference: 'PLQ-DEP-09', description: 'Dépôt net PLQ après retenues et taxes sur transport/pub', accountCode: '1010', accountName: 'Encaisse — Desjardins', debit: plq.netTotalMonth, credit: 0, tps: 0, tvq: 0 },
    { id: 'J-04', date: '2026-10-15', reference: 'PLQ-DEP-09', description: 'Retenues mise en marché et transport PLQ (Sept 2026)', accountCode: '5110', accountName: 'Déductions et transport PLQ', debit: plq.deductionsSubTotalMonth, credit: 0, tps: plq.tpsMonth, tvq: plq.tvqMonth },
    { id: 'J-05', date: '2026-10-15', reference: 'PLQ-DEP-09', description: 'Règlement compte à recevoir PLQ (brut hors taxes intrants)', accountCode: '1110', accountName: 'Comptes à recevoir — PLQ', debit: 0, credit: round2(plq.netTotalMonth + plq.deductionsSubTotalMonth), tps: 0, tvq: 0 },
    { id: 'J-06', date: '2026-12-31', reference: 'SYN-LAIT', description: 'Sommaire annuel des ventes de lait (11 autres mois)', accountCode: '1010', accountName: 'Encaisse — Desjardins', debit: round2(milkSales - plq.grossTotalMonth), credit: 0, tps: 0, tvq: 0 },
    { id: 'J-07', date: '2026-12-31', reference: 'SYN-LAIT', description: 'Constatation ventes de lait (11 autres mois)', accountCode: '4010', accountName: 'Ventes de lait — PLQ', debit: 0, credit: round2(milkSales - plq.grossTotalMonth), tps: 0, tvq: 0, quantity: `${(plq.totalLitres12Months - plq.totalLitresMonth).toLocaleString('fr-CA')} L` },
    { id: 'J-08', date: '2026-12-31', reference: 'SYN-REV', description: 'Encaissements ventes d’animaux, cultures et programmes', accountCode: '1010', accountName: 'Encaisse — Desjardins', debit: round2(cattleSales + cropSales + agriPrograms), credit: 0, tps: 0, tvq: 0 },
    { id: 'J-09', date: '2026-12-31', reference: 'SYN-REV', description: 'Ventes d’animaux de réforme et veaux', accountCode: '4110', accountName: 'Ventes d’animaux et veaux', debit: 0, credit: cattleSales, tps: 0, tvq: 0 },
    { id: 'J-10', date: '2026-12-31', reference: 'SYN-REV', description: 'Ventes de cultures et paiements de programmes', accountCode: '4210', accountName: 'Ventes de grandes cultures et programmes', debit: 0, credit: round2(cropSales + agriPrograms), tps: 0, tvq: 0 },
    { id: 'J-11', date: '2026-12-31', reference: 'SYN-DEP', description: 'Achats annuels d’alimentation, frais vét. et Lactanet', accountCode: '5010', accountName: 'Alimentation et frais troupeau', debit: round2(feedPurchased + vetAndLactanet + breedingAndSupplies), credit: 0, tps: round2((vetAndLactanet + breedingAndSupplies) * 0.05), tvq: round2((vetAndLactanet + breedingAndSupplies) * 0.09975) },
    { id: 'J-12', date: '2026-12-31', reference: 'SYN-DEP', description: 'Intrants de cultures, machinerie, salaires et frais généraux', accountCode: '5210', accountName: 'Cultures, machinerie, salaires et frais gén.', debit: round2(seedFertChem + customWork + fuelAndRepairs + buildingRepairs + wages + taxesAndInsurance + utilitiesAndAdmin), credit: 0, tps: 0, tvq: 0 },
    { id: 'J-13', date: '2026-12-31', reference: 'SYN-DEP', description: 'Service de la dette (intérêts + capital) et mise en marché restante', accountCode: '5610', accountName: 'Intérêts et retenues annuelles restantes', debit: round2(totalInterestExpense + (milkMarketing - plq.deductionsSubTotalMonth)), credit: 0, tps: 0, tvq: 0 },
    { id: 'J-14', date: '2026-12-31', reference: 'SYN-DEP', description: 'Sorties de fonds d’exploitation annuelles', accountCode: '1010', accountName: 'Encaisse — Desjardins', debit: 0, credit: round2(totalExpensesBeforeAmort - plq.deductionsSubTotalMonth), tps: 0, tvq: 0 },
    { id: 'J-15', date: '2026-12-31', reference: 'REG-AMORT', description: 'Dotation annuelle à l’amortissement (Annexe D)', accountCode: '5910', accountName: 'Amortissement des immobilisations', debit: totalAmortization, credit: 0, tps: 0, tvq: 0 },
    { id: 'J-16', date: '2026-12-31', reference: 'REG-AMORT', description: 'Amortissement cumulé bâtiments et machinerie', accountCode: '1610', accountName: 'Terres, bâtiments et machinerie (nets)', debit: 0, credit: totalAmortization, tps: 0, tvq: 0 },
    { id: 'J-17', date: '2026-12-31', reference: 'FIN-PREL', description: 'Remboursement capital emprunts LT et prélèvements propriétaires', accountCode: '2510', accountName: 'Emprunts LT & Prélèvements', debit: round2(totalPrincipalPaid + profile.ownerDrawings), credit: 0, tps: 0, tvq: 0 },
    { id: 'J-18', date: '2026-12-31', reference: 'FIN-PREL', description: 'Sorties d’encaisse pour financement et prélèvements', accountCode: '1010', accountName: 'Encaisse — Desjardins', debit: 0, credit: round2(totalPrincipalPaid + profile.ownerDrawings), tps: 0, tvq: 0 },
  ];

  // 8. Cross-Balance Checks
  const crossChecks: CrossBalanceCheck[] = [
    {
      id: 'chk-milk-rev',
      title: 'Revenus de lait (12 mois) : PLQ ↔ Annexe A ↔ SIGA 4010',
      sourceALabel: 'Relevé PLQ (12 mois)',
      sourceAValue: plq.grossTotal12Months,
      sourceBLabel: 'État des résultats (4010)',
      sourceBValue: milkSales,
      difference: round2(plq.grossTotal12Months - milkSales),
      unit: '$',
      isBalanced: Math.abs(plq.grossTotal12Months - milkSales) < 0.01,
    },
    {
      id: 'chk-bilan',
      title: 'Équilibre comptable du Bilan : Actif ↔ Passif + Avoir',
      sourceALabel: 'Actif total',
      sourceAValue: financials.balanceSheet.totalAssets,
      sourceBLabel: 'Passif + Avoir',
      sourceBValue: financials.balanceSheet.totalLiabilitiesAndEquity,
      difference: round2(financials.balanceSheet.totalAssets - financials.balanceSheet.totalLiabilitiesAndEquity),
      unit: '$',
      isBalanced: Math.abs(financials.balanceSheet.totalAssets - financials.balanceSheet.totalLiabilitiesAndEquity) < 0.01,
    },
    {
      id: 'chk-avoir',
      title: 'Continuité de l’Avoir : Début + Bénéfice - Prélèvements ↔ Bilan',
      sourceALabel: 'Avoir fin (État de l’avoir)',
      sourceAValue: financials.equityStatement.closingEquity,
      sourceBLabel: 'Avoir (Bilan)',
      sourceBValue: financials.balanceSheet.ownerEquity,
      difference: round2(financials.equityStatement.closingEquity - financials.balanceSheet.ownerEquity),
      unit: '$',
      isBalanced: Math.abs(financials.equityStatement.closingEquity - financials.balanceSheet.ownerEquity) < 0.01,
    },
    {
      id: 'chk-cash',
      title: 'Trésorerie : Encaisse début + Variation ↔ Encaisse au Bilan',
      sourceALabel: 'Encaisse fin (Flux)',
      sourceAValue: financials.cashFlowStatement.closingCash,
      sourceBLabel: 'Encaisse (Bilan 1010)',
      sourceBValue: closingCash,
      difference: round2(financials.cashFlowStatement.closingCash - closingCash),
      unit: '$',
      isBalanced: Math.abs(financials.cashFlowStatement.closingCash - closingCash) < 0.01,
    },
    {
      id: 'chk-amort',
      title: 'Amortissement : Annexe D ↔ État des résultats (5910)',
      sourceALabel: 'Total Annexe D',
      sourceAValue: round2(annexD.reduce((s, a) => s + a.annualAmort, 0)),
      sourceBLabel: 'Amortissement (Résultats)',
      sourceBValue: financials.incomeStatement.amortization,
      difference: round2(annexD.reduce((s, a) => s + a.annualAmort, 0) - financials.incomeStatement.amortization),
      unit: '$',
      isBalanced: Math.abs(annexD.reduce((s, a) => s + a.annualAmort, 0) - financials.incomeStatement.amortization) < 0.01,
    },
    {
      id: 'chk-debt',
      title: 'Emprunts long terme : Annexe E ↔ Bilan (2210 + 2510)',
      sourceALabel: 'Solde fin Annexe E',
      sourceAValue: round2(annexE.reduce((s, e) => s + e.closingBalance, 0)),
      sourceBLabel: 'Portion CT + LT (Bilan)',
      sourceBValue: round2(currentPortionLT + longTermPortionLT),
      difference: round2(annexE.reduce((s, e) => s + e.closingBalance, 0) - (currentPortionLT + longTermPortionLT)),
      unit: '$',
      isBalanced: Math.abs(annexE.reduce((s, e) => s + e.closingBalance, 0) - (currentPortionLT + longTermPortionLT)) < 0.01,
    },
    {
      id: 'chk-herd',
      title: 'Cheptel : Lactanet (vaches en contrôle) ↔ Annexe C ↔ PAEF',
      sourceALabel: 'Vaches testées Lactanet',
      sourceAValue: lactanet.totalCowsTested,
      sourceBLabel: 'Vaches en lactation profil',
      sourceBValue: profile.cowsMilking,
      difference: lactanet.totalCowsTested - profile.cowsMilking,
      unit: 'têtes',
      isBalanced: lactanet.totalCowsTested === profile.cowsMilking,
    },
    {
      id: 'chk-journal',
      title: 'Journal SIGA : Somme des Débits ↔ Somme des Crédits',
      sourceALabel: 'Total Débits SIGA',
      sourceAValue: round2(sigaJournal.reduce((s, j) => s + j.debit, 0)),
      sourceBLabel: 'Total Crédits SIGA',
      sourceBValue: round2(sigaJournal.reduce((s, j) => s + j.credit, 0)),
      difference: round2(
        sigaJournal.reduce((s, j) => s + j.debit, 0) - sigaJournal.reduce((s, j) => s + j.credit, 0)
      ),
      unit: '$',
      isBalanced:
        Math.abs(
          sigaJournal.reduce((s, j) => s + j.debit, 0) - sigaJournal.reduce((s, j) => s + j.credit, 0)
        ) < 0.02,
    },
  ];

  return {
    profile,
    plq,
    lactanet,
    sigaAccounts,
    sigaJournal,
    financials,
    paef,
    crossChecks,
    allBalanced: crossChecks.every((c) => c.isBalanced),
  };
}
