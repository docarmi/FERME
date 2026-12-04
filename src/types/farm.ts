export interface DairyFarmProfile {
  id: string;
  ownerId: string;
  rank: number; // 0 = Ferme Maskita (référence), 1..17 = fermes étudiantes
  isReference: boolean;
  name: string;
  region: string;
  address: string;
  managerName: string;
  producerNumber: string;
  herdNumber: string;
  cowsMilking: number;
  cowsDry: number;
  heifers: number;
  quotaKgMgPerDay: number;
  milkPerCowKgYear: number;
  fatPercent: number;
  proteinPercent: number;
  lactosePercent: number;
  somaticCellAvg: number; // en 000 CCS/ml (ex. 155)
  forageHectares: number;
  cornSilageHectares: number;
  cornGrainHectares: number;
  soyHectares: number;
  barleyHectares: number;
  barnType: string;
  debtRatio: number; // 0..0.95
  interestRate: number; // ex. 0.056
  quotaValuePerKg: number; // ex. 24000 $/kg MG
  landValuePerHa: number; // ex. 22000 $/ha
  machineryValue: number;
  buildingValue: number;
  ownerDrawings: number;
  notes: string;
}

export interface FarmPerson {
  name: string;
  age: string;
  relation: string;
  role: string;
  intention5Years: string;
}

export interface FarmHistoryItem {
  year: string;
  event: string;
}

export interface FarmRelation {
  parties: string;
  summary: string;
}

export interface FarmFamilyContext {
  farmId: string;
  farmName: string;
  municipalityRegion: string;
  legalFormAndOwners: string;
  dossierBenchmarks: string;
  pdfUrl?: string;
  pdfFileName?: string;
  targetSalaries?: number;
  baselineCows?: number;
  people: FarmPerson[];
  history: FarmHistoryItem[];
  whoDecides: string;
  relations: FarmRelation[];
  stakes: string[];
  strengths: string;
  quotes: { text: string; speaker: string }[];
  pedagogicalDisclaimer: string;
}

export interface SwineFarmProfile {
  id: string;
  ownerId: string;
  name: string;
  region: string;
  sowsCount: number;
  pigsSoldPerSowYear: number;
  cornGrainHectares: number;
  soyHectares: number;
  barleyHectares: number;
  marketHogPricePer100Kg: number; // ex. 218 $/100 kg carcasse
  feedPriceIndex: number; // 1.0 = base CRAAQ
  debtRatio: number;
  interestRate: number;
}

export interface QueryLogEntry {
  id: string;
  ownerId: string;
  question: string;
  summary: string;
  targetScope: string;
  appliedAdjustment: boolean;
  createdAtIso: string;
}

export interface PlqQualityMonth {
  label: string;
  bt: number;
  cs: number;
  antib: string;
  prodKgMg: number;
  quotaKgMg: number;
}

export interface PlqMonthlyStatement {
  periodLabel: string;
  paidDateLabel: string;
  producerNumber: string;
  dailyDeliveriesLitres: (number | null)[]; // 30 jours sur grille calendrier
  totalLitresMonth: number;
  totalLitres12Months: number;
  fatKgHl: number;
  proteinKgHl: number;
  lactoseKgHl: number;
  sngKgHl: number;
  ratioSngPerG: number;
  fatKgMonth: number;
  proteinNiv1Kg: number;
  lactoseNiv1Kg: number;
  proteinNiv2Kg: number;
  lactoseNiv2Kg: number;
  fatPricePerKg: number;
  proteinNiv1PricePerKg: number;
  lactosePricePerKg: number;
  proteinNiv2PricePerKg: number;
  fatAmount: number;
  proteinNiv1Amount: number;
  lactoseNiv1Amount: number;
  proteinNiv2Amount: number;
  lactoseNiv2Amount: number;
  qualityBonusRatePerHl: number;
  qualityBonusAmount: number;
  grossTotalMonth: number;
  grossTotal12Months: number;
  quotaBaseKgMgDay: number;
  quotaEffectiveKgMgDay: number;
  tolerancePlusKg: number;
  toleranceMinusKg: number;
  monthProductionKgMg: number;
  monthRightToProduceKgMg: number;
  monthVarianceKgMg: number;
  toleranceUsedStartKg: number;
  toleranceUsedEndKg: number;
  deductions: {
    label: string;
    rateLabel: string;
    quantityLabel: string;
    monthAmount: number;
    yearAmount: number;
    taxable: boolean;
  }[];
  deductionsSubTotalMonth: number;
  deductionsSubTotal12Months: number;
  tpsMonth: number;
  tvqMonth: number;
  tps12Months: number;
  tvq12Months: number;
  deductionsTotalMonth: number;
  deductionsTotal12Months: number;
  lactanetAdjustmentMonth: number;
  netTotalMonth: number;
  netTotal12Months: number;
  advancePaymentMonth: number;
  finalBalancePaidMonth: number;
  qualityHistory12Months: PlqQualityMonth[];
  estimatedQuotaLitresDay: number;
}

export interface LactanetCowRecord {
  name: string;
  neckNumber: number;
  lactationNumber: number;
  daysInMilk: number;
  pctHerdCcs: number;
  monthlyTests: {
    ccs: number | null; // null = Tarie
    linearScore: number | null;
    status?: 'Tarie' | 'TF';
  }[];
  avgCurrentCcs: number;
  avgCurrentPl: number;
  avgPrevCcs: number;
  avgPrevPl: number;
}

export interface LactanetHerdSummaryRow {
  testDate: string;
  avgPl: number;
  avgCcs: number;
  cowsOverPl4: number;
  pctOverPl4: number;
}

export interface LactanetHerdProfileCell {
  cowCount: number;
  avgPl: number;
}

export interface LactanetDossier {
  herdNumber: string;
  testDateLabel: string;
  serviceType: string;
  totalCowsTested: number;
  cows: LactanetCowRecord[];
  summary12Months: LactanetHerdSummaryRow[];
  quebecAvgCcs: number;
  referenceCcs: number;
  profileMatrix: {
    early: [LactanetHerdProfileCell, LactanetHerdProfileCell, LactanetHerdProfileCell, LactanetHerdProfileCell]; // 1re, 2e, 3e+, Total
    mid: [LactanetHerdProfileCell, LactanetHerdProfileCell, LactanetHerdProfileCell, LactanetHerdProfileCell];
    late: [LactanetHerdProfileCell, LactanetHerdProfileCell, LactanetHerdProfileCell, LactanetHerdProfileCell];
    total: [LactanetHerdProfileCell, LactanetHerdProfileCell, LactanetHerdProfileCell, LactanetHerdProfileCell];
  };
  pctOverPl4ByLactation: {
    lact1: number[];
    lact2: number[];
    lact3Plus: number[];
  };
}

export interface SigaAccount {
  code: string;
  name: string;
  category: 'Actif CT' | 'Actif LT' | 'Passif CT' | 'Passif LT' | 'Avoir' | 'Revenus' | 'Dépenses';
  normalSide: 'Débit' | 'Crédit';
  taxCode: 'Exonéré' | 'TPS/TVQ 100%' | 'Sans taxe';
  openingBalance: number;
  annualDebit: number;
  annualCredit: number;
  closingBalance: number;
}

export interface SigaJournalEntry {
  id: string;
  date: string;
  reference: string;
  description: string;
  accountCode: string;
  accountName: string;
  debit: number;
  credit: number;
  tps: number;
  tvq: number;
  quantity?: string;
}

export interface FinancialLineItem {
  code: string;
  label: string;
  amount: number;
  previousYearAmount?: number;
  perCow?: number;
  perHl?: number;
  annexRef?: string;
  isSubtotal?: boolean;
  isTotal?: boolean;
}

export interface FinancialStatements {
  fiscalYearEnd: string;
  incomeStatement: {
    revenues: FinancialLineItem[];
    totalRevenues: number;
    expenses: FinancialLineItem[];
    totalExpensesBeforeAmort: number;
    amortization: number;
    totalExpenses: number;
    netIncome: number;
  };
  equityStatement: {
    openingEquity: number;
    netIncome: number;
    ownerDrawings: number;
    closingEquity: number;
  };
  balanceSheet: {
    currentAssets: FinancialLineItem[];
    totalCurrentAssets: number;
    longTermAssets: FinancialLineItem[];
    totalLongTermAssets: number;
    totalAssets: number;
    currentLiabilities: FinancialLineItem[];
    totalCurrentLiabilities: number;
    longTermLiabilities: FinancialLineItem[];
    totalLongTermLiabilities: number;
    totalLiabilities: number;
    ownerEquity: number;
    totalLiabilitiesAndEquity: number;
  };
  cashFlowStatement: {
    operatingNetIncome: number;
    addBackAmortization: number;
    workingCapitalChange: number;
    cashFromOperations: number;
    machineryAndBuildingAdditions: number;
    cashFromInvesting: number;
    debtPrincipalRepaid: number;
    ownerDrawings: number;
    cashFromFinancing: number;
    netCashChange: number;
    openingCash: number;
    closingCash: number;
  };
  notes: { title: string; content: string }[];
  annexA: { label: string; quantity: string; unitPrice: string; total: number }[];
  annexB: { category: string; items: { label: string; amount: number; perCow: number; perHl: number }[]; subtotal: number }[];
  annexC: { category: string; item: string; quantity: number; unit: string; unitValue: number; totalValue: number }[];
  annexD: { assetClass: string; openingCost: number; additions: number; closingCost: number; accumAmortOpen: number; annualAmort: number; netBookValue: number; rate: string }[];
  annexE: { lender: string; purpose: string; rate: number; openingBalance: number; principalPaid: number; interestPaid: number; closingBalance: number; currentPortion: number; longTermPortion: number }[];
}

export interface PaefParcel {
  parcelId: string;
  crop: string;
  hectares: number;
  yieldPerHaTonne: number;
  totalProductionTonne: number;
  nNeedKgHa: number;
  p2o5NeedKgHa: number;
  k2oNeedKgHa: number;
  manureAppliedM3Ha: number;
  mineralNNeededKgHa: number;
  mineralP2o5NeededKgHa: number;
  p2o5BalanceKgHa: number;
}

export interface PaefReport {
  totalHectares: number;
  animalUnits: number;
  annualManureVolumeM3: number;
  manureNTotalKg: number;
  manureP2o5TotalKg: number;
  manureK2oTotalKg: number;
  cropNTotalNeedKg: number;
  cropP2o5TotalNeedKg: number;
  cropK2oTotalNeedKg: number;
  phosphorusSatisfactionPct: number;
  isCompliantRea: boolean;
  parcels: PaefParcel[];
}

export interface CrossBalanceCheck {
  id: string;
  title: string;
  sourceALabel: string;
  sourceAValue: number;
  sourceBLabel: string;
  sourceBValue: number;
  difference: number;
  unit: '$' | 'têtes' | 'litres' | 'kg';
  isBalanced: boolean;
}

export interface GeneratedDairyDossier {
  profile: DairyFarmProfile;
  plq: PlqMonthlyStatement;
  lactanet: LactanetDossier;
  sigaAccounts: SigaAccount[];
  sigaJournal: SigaJournalEntry[];
  financials: FinancialStatements;
  paef: PaefReport;
  crossChecks: CrossBalanceCheck[];
  allBalanced: boolean;
}

export interface SwineFeedStage {
  stage: string;
  animalsFedYear: number;
  feedKgPerAnimal: number;
  totalTonnes: number;
  homeGrownCornPct: number;
  purchasedCostPerTonne: number;
  totalFeedCost: number;
}

export interface SwineInventoryItem {
  category: string;
  item: string;
  quantity: number;
  unit: string;
  unitValue: number;
  totalValue: number;
}

export interface SwineCropRow {
  crop: string;
  hectares: number;
  yieldTonneHa: number;
  productionTonne: number;
  usedOnFarmTonne: number;
  soldTonne: number;
  purchasedTonne: number;
  slurryAppliedM3: number;
  p2o5BalanceKgHa: number;
}

export interface SwineBudgetDossier {
  profile: SwineFarmProfile;
  totalHogsSoldYear: number;
  totalCarcassKgYear: number;
  slurryProducedM3: number;
  feedStages: SwineFeedStage[];
  totalFeedTonnes: number;
  totalFeedCost: number;
  inventories: SwineInventoryItem[];
  totalInventoryValue: number;
  crops: SwineCropRow[];
  totalCropHectares: number;
  financials: FinancialStatements;
  crossChecks: CrossBalanceCheck[];
  allBalanced: boolean;
}
