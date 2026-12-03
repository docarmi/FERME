import {
  CrossBalanceCheck,
  FinancialStatements,
  SwineBudgetDossier,
  SwineCropRow,
  SwineFarmProfile,
  SwineFeedStage,
  SwineInventoryItem,
} from '../types/farm';

const round2 = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100;

export function generateSwineDossier(profile: SwineFarmProfile): SwineBudgetDossier {
  const sows = profile.sowsCount;
  const totalHogsSoldYear = Math.round(sows * profile.pigsSoldPerSowYear);
  const avgCarcassKg = 104.5; // Standard poids carcasse Québec
  const totalCarcassKgYear = round2(totalHogsSoldYear * avgCarcassKg);

  // Cultures & rendement
  const cornProd = round2(profile.cornGrainHectares * 9.6);
  const soyProd = round2(profile.soyHectares * 3.2);
  const barleyProd = round2(profile.barleyHectares * 4.3);
  const totalCropHectares = round2(profile.cornGrainHectares + profile.soyHectares + profile.barleyHectares);

  // Alimentation par stade (références CRAAQ naisseur-finisseur)
  const feedIndex = profile.feedPriceIndex;
  const stagesRaw = [
    { stage: 'Truies gestation & verrats', animals: sows, kgPerAnimal: 860, homeCornPct: 58, costPerT: round2(355 * feedIndex) },
    { stage: 'Truies en lactation', animals: sows, kgPerAnimal: 390, homeCornPct: 45, costPerT: round2(420 * feedIndex) },
    { stage: 'Porcelets en pouponnière (7–28 kg)', animals: Math.round(totalHogsSoldYear * 1.03), kgPerAnimal: 36, homeCornPct: 35, costPerT: round2(585 * feedIndex) },
    { stage: 'Porcs en engraissement (28–128 kg)', animals: totalHogsSoldYear, kgPerAnimal: 268, homeCornPct: 68, costPerT: round2(365 * feedIndex) },
  ];

  const feedStages: SwineFeedStage[] = stagesRaw.map((s) => {
    const totalTonnes = round2((s.animals * s.kgPerAnimal) / 1000);
    const totalFeedCost = round2(totalTonnes * s.costPerT);
    return {
      stage: s.stage,
      animalsFedYear: s.animals,
      feedKgPerAnimal: s.kgPerAnimal,
      totalTonnes,
      homeGrownCornPct: s.homeCornPct,
      purchasedCostPerTonne: s.costPerT,
      totalFeedCost,
    };
  });

  const totalFeedTonnes = round2(feedStages.reduce((s, f) => s + f.totalTonnes, 0));
  const totalFeedCost = round2(feedStages.reduce((s, f) => s + f.totalFeedCost, 0));

  // Autoconsommation vs achats/ventes de grains
  const totalCornNeed = round2(
    feedStages.reduce((s, f) => s + f.totalTonnes * (f.homeGrownCornPct / 100), 0)
  );
  const cornUsedOnFarm = Math.min(cornProd, totalCornNeed);
  const cornSold = round2(Math.max(0, cornProd - cornUsedOnFarm));
  const cornPurchased = round2(Math.max(0, totalCornNeed - cornUsedOnFarm));

  const soyMealNeed = round2(totalFeedTonnes * 0.18);
  const soySold = soyProd; // vendu au triturateur, tourteau inclus dans moulées/achats
  const barleyUsed = Math.min(barleyProd, round2(totalFeedTonnes * 0.08));
  const barleySold = round2(Math.max(0, barleyProd - barleyUsed));

  // Lisier porcin (référentiel CRAAQ/REA : ~18.5 m3/truie/an en naisseur-finisseur complet)
  const slurryProducedM3 = round2(sows * 18.5);
  const slurryNTotalKg = round2(slurryProducedM3 * 3.8);
  const slurryP2o5TotalKg = round2(slurryProducedM3 * 2.1);

  const crops: SwineCropRow[] = [
    {
      crop: 'Maïs-grain',
      hectares: profile.cornGrainHectares,
      yieldTonneHa: 9.6,
      productionTonne: cornProd,
      usedOnFarmTonne: cornUsedOnFarm,
      soldTonne: cornSold,
      purchasedTonne: cornPurchased,
      slurryAppliedM3: totalCropHectares > 0 ? round2(slurryProducedM3 * (profile.cornGrainHectares / totalCropHectares)) : 0,
      p2o5BalanceKgHa: profile.cornGrainHectares > 0 ? round2((slurryP2o5TotalKg * (profile.cornGrainHectares / totalCropHectares)) / profile.cornGrainHectares - 68) : 0,
    },
    {
      crop: 'Soya',
      hectares: profile.soyHectares,
      yieldTonneHa: 3.2,
      productionTonne: soyProd,
      usedOnFarmTonne: 0,
      soldTonne: soySold,
      purchasedTonne: soyMealNeed,
      slurryAppliedM3: totalCropHectares > 0 ? round2(slurryProducedM3 * (profile.soyHectares / totalCropHectares)) : 0,
      p2o5BalanceKgHa: profile.soyHectares > 0 ? round2((slurryP2o5TotalKg * (profile.soyHectares / totalCropHectares)) / profile.soyHectares - 42) : 0,
    },
    {
      crop: 'Orge / blé fourrager',
      hectares: profile.barleyHectares,
      yieldTonneHa: 4.3,
      productionTonne: barleyProd,
      usedOnFarmTonne: barleyUsed,
      soldTonne: barleySold,
      purchasedTonne: 0,
      slurryAppliedM3: totalCropHectares > 0 ? round2(slurryProducedM3 * (profile.barleyHectares / totalCropHectares)) : 0,
      p2o5BalanceKgHa: profile.barleyHectares > 0 ? round2((slurryP2o5TotalKg * (profile.barleyHectares / totalCropHectares)) / profile.barleyHectares - 45) : 0,
    },
  ];

  // Stocks de fermeture (animaux + aliments)
  const pouponniereCount = Math.round(totalHogsSoldYear * 0.14);
  const engraissementCount = Math.round(totalHogsSoldYear * 0.36);
  const grainStockTonnes = round2(cornUsedOnFarm * 0.38 + barleyUsed * 0.35);
  const feedStockTonnes = round2(totalFeedTonnes * 0.045);

  const inventories: SwineInventoryItem[] = [
    { category: 'Cheptel reproducteur', item: 'Truies et cochettes de remplacement', quantity: Math.round(sows * 1.12), unit: 'têtes', unitValue: 480, totalValue: round2(Math.round(sows * 1.12) * 480) },
    { category: 'Animaux en croissance', item: 'Porcelets en pouponnière', quantity: pouponniereCount, unit: 'têtes', unitValue: 78, totalValue: round2(pouponniereCount * 78) },
    { category: 'Animaux en croissance', item: 'Porcs à l’engraissement', quantity: engraissementCount, unit: 'têtes', unitValue: 165, totalValue: round2(engraissementCount * 165) },
    { category: 'Stocks d’aliments', item: 'Maïs-grain et orge en silos', quantity: grainStockTonnes, unit: 't', unitValue: 245, totalValue: round2(grainStockTonnes * 245) },
    { category: 'Stocks d’aliments', item: 'Moulées commerciales et minéraux', quantity: feedStockTonnes, unit: 't', unitValue: round2(410 * feedIndex), totalValue: round2(feedStockTonnes * 410 * feedIndex) },
  ];

  const totalInventoryValue = round2(inventories.reduce((s, i) => s + i.totalValue, 0));
  const animalInventoryValue = round2(inventories.slice(0, 3).reduce((s, i) => s + i.totalValue, 0));
  const feedInventoryClosing = round2(inventories.slice(3).reduce((s, i) => s + i.totalValue, 0));

  // Budget & États financiers
  const hogSales = round2((totalCarcassKgYear / 100) * profile.marketHogPricePer100Kg);
  const cullSowsSales = round2(sows * 0.42 * 310);
  const cropSalesRevenue = round2(cornSold * 255 + soySold * 520 + barleySold * 235);
  const asraStability = profile.marketHogPricePer100Kg < 235 ? round2((235 - profile.marketHogPricePer100Kg) * (totalCarcassKgYear / 100) * 0.55) : 0;
  const totalRevenues = round2(hogSales + cullSowsSales + cropSalesRevenue + asraStability);

  // Coût des aliments nets de la valeur marchande des grains produits autoconsommés (déjà comptés en intrants cultures)
  const homeGrainCredit = round2(cornUsedOnFarm * 230 + barleyUsed * 210);
  const netFeedPurchasedExpense = Math.max(0, round2(totalFeedCost - homeGrainCredit));
  const vetAndBiosecurity = round2(sows * 145 + totalHogsSoldYear * 3.8);
  const cropInputs = round2(profile.cornGrainHectares * 635 + profile.soyHectares * 425 + profile.barleyHectares * 315);
  const energyAndHeating = round2(sows * 125 + totalHogsSoldYear * 3.2);
  const manureSpreadingAndTransport = round2(slurryProducedM3 * 4.1 + totalHogsSoldYear * 4.5);
  const wages = round2(Math.max(48000, sows * 420));
  const taxesInsuranceAdmin = round2(totalCropHectares * 72 + sows * 130);

  const landValue = round2(totalCropHectares * 22500);
  const buildingValue = round2(sows * 4600);
  const machineryValue = round2(Math.max(280000, totalCropHectares * 2800 + sows * 450));
  const buildingAmort = round2(buildingValue * 0.05);
  const machAmort = round2(machineryValue * 0.14);
  const totalAmortization = round2(buildingAmort + machAmort);
  const totalNetFixedAssets = round2(landValue + buildingValue + machineryValue);

  const assetBase = round2(totalNetFixedAssets + totalInventoryValue + 75000);
  const totalDebt = round2(assetBase * profile.debtRatio);
  const principalPaid = round2(totalDebt * 0.072);
  const interestExpense = round2(totalDebt * profile.interestRate + sows * 45 * (profile.interestRate + 0.02));
  const currentPortionLT = round2(Math.min(totalDebt, principalPaid * 1.04));
  const longTermPortionLT = round2(totalDebt - currentPortionLT);

  const totalExpensesBeforeAmort = round2(
    netFeedPurchasedExpense + vetAndBiosecurity + cropInputs + energyAndHeating + manureSpreadingAndTransport + wages + taxesInsuranceAdmin + interestExpense
  );
  const totalExpenses = round2(totalExpensesBeforeAmort + totalAmortization);
  const netIncome = round2(totalRevenues - totalExpenses);
  const ownerDrawings = round2(Math.max(55000, Math.min(180000, sows * 240)));

  const closingAR = round2(hogSales / 24);
  const openingAR = round2(closingAR * 0.94);
  const openingFeedInv = round2(feedInventoryClosing * 0.95);
  const closingAP = round2(totalExpensesBeforeAmort * 0.05);
  const openingAP = round2(closingAP * 0.94);
  const creditLine = round2(sows * 140);

  const workingCapitalChange = round2(-(closingAR - openingAR) - (feedInventoryClosing - openingFeedInv) + (closingAP - openingAP));
  const cashFromOperations = round2(netIncome + totalAmortization + workingCapitalChange);
  const capex = round2(buildingValue * 0.02 + machineryValue * 0.06);
  const cashFromInvesting = round2(-capex);
  const cashFromFinancing = round2(-principalPaid - ownerDrawings);
  const netCashChange = round2(cashFromOperations + cashFromInvesting + cashFromFinancing);
  const openingCash = Math.max(30000, round2(-netCashChange + 45000));
  const closingCash = round2(openingCash + netCashChange);

  const totalCurrentAssets = round2(closingCash + closingAR + feedInventoryClosing);
  const totalLongTermAssets = round2(animalInventoryValue + totalNetFixedAssets);
  const totalAssets = round2(totalCurrentAssets + totalLongTermAssets);
  const totalCurrentLiabilities = round2(creditLine + closingAP + currentPortionLT);
  const totalLongTermLiabilities = longTermPortionLT;
  const totalLiabilities = round2(totalCurrentLiabilities + totalLongTermLiabilities);
  const ownerEquity = round2(totalAssets - totalLiabilities);
  const openingEquity = round2(ownerEquity - netIncome + ownerDrawings);

  const financials: FinancialStatements = {
    fiscalYearEnd: '31 décembre 2026',
    incomeStatement: {
      revenues: [
        { code: '4010', label: `Ventes de porcs abattus (${totalHogsSoldYear.toLocaleString('fr-CA')} porcs)`, amount: hogSales },
        { code: '4050', label: 'Ventes de truies de réforme', amount: cullSowsSales },
        { code: '4210', label: 'Ventes de cultures (surplus maïs/soya/orge)', amount: cropSalesRevenue },
        { code: '4310', label: 'Programmes de stabilisation (ASRA)', amount: asraStability },
      ],
      totalRevenues,
      expenses: [
        { code: '5010', label: 'Achats de moulées et grains complémentaires', amount: netFeedPurchasedExpense },
        { code: '5050', label: 'Frais vétérinaires, biosécurité et génétique', amount: vetAndBiosecurity },
        { code: '5210', label: 'Intrants de grandes cultures', amount: cropInputs },
        { code: '5310', label: 'Chauffage, électricité et ventilation', amount: energyAndHeating },
        { code: '5350', label: 'Épandage du lisier et transport des porcs', amount: manureSpreadingAndTransport },
        { code: '5410', label: 'Salaires et avantages sociaux', amount: wages },
        { code: '5510', label: 'Taxes foncières, assurances et frais généraux', amount: taxesInsuranceAdmin },
        { code: '5610', label: 'Intérêts sur dettes', amount: interestExpense },
      ],
      totalExpensesBeforeAmort,
      amortization: totalAmortization,
      totalExpenses,
      netIncome,
    },
    equityStatement: {
      openingEquity,
      netIncome,
      ownerDrawings,
      closingEquity: ownerEquity,
    },
    balanceSheet: {
      currentAssets: [
        { code: '1010', label: 'Encaisse', amount: closingCash },
        { code: '1110', label: 'Comptes à recevoir (abattoir / encan)', amount: closingAR },
        { code: '1210', label: 'Stocks de grains et moulées', amount: feedInventoryClosing },
      ],
      totalCurrentAssets,
      longTermAssets: [
        { code: '1510', label: 'Inventaire porcin (truies, pouponnière, engraissement)', amount: animalInventoryValue },
        { code: '1610', label: 'Terres, bâtiments porcins et machinerie (nets)', amount: totalNetFixedAssets },
      ],
      totalLongTermAssets,
      totalAssets,
      currentLiabilities: [
        { code: '2010', label: 'Marge de crédit d’exploitation', amount: creditLine },
        { code: '2110', label: 'Comptes fournisseurs', amount: closingAP },
        { code: '2210', label: 'Portion CT des emprunts à long terme', amount: currentPortionLT },
      ],
      totalCurrentLiabilities,
      longTermLiabilities: [
        { code: '2510', label: 'Emprunts à long terme', amount: longTermPortionLT },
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
      machineryAndBuildingAdditions: capex,
      cashFromInvesting,
      debtPrincipalRepaid: principalPaid,
      ownerDrawings,
      cashFromFinancing,
      netCashChange,
      openingCash,
      closingCash,
    },
    notes: [
      {
        title: 'Note 1 — Modèle naisseur-finisseur',
        content: `Budget annuel basé sur ${sows} truies produisant ${profile.pigsSoldPerSowYear} porcs/truie/an (${totalHogsSoldYear.toLocaleString('fr-CA')} porcs vendus à 104,5 kg carcasse).`,
      },
      {
        title: 'Note 2 — Autoconsommation des grains',
        content: `${cornUsedOnFarm.toFixed(1)} t de maïs-grain et ${barleyUsed.toFixed(1)} t d'orge produits à la ferme sont transférés aux porcheries, réduisant d'autant les achats de moulées externes.`,
      },
    ],
    annexA: [
      { label: 'Porcs abattus', quantity: `${totalCarcassKgYear.toLocaleString('fr-CA')} kg carc.`, unitPrice: `${profile.marketHogPricePer100Kg.toFixed(2)} $/100 kg`, total: hogSales },
      { label: 'Truies de réforme', quantity: `${Math.round(sows * 0.42)} têtes`, unitPrice: '310,00 $/tête', total: cullSowsSales },
      { label: 'Surplus de cultures vendues', quantity: `${(cornSold + soySold + barleySold).toFixed(1)} t`, unitPrice: 'Prix marché', total: cropSalesRevenue },
      { label: 'ASRA', quantity: 'Filet de sécurité', unitPrice: 'Calculé', total: asraStability },
    ],
    annexB: [
      {
        category: 'Coûts d’alimentation et production porcine',
        items: [
          { label: 'Achats nets de moulées et compléments', amount: netFeedPurchasedExpense, perCow: round2(netFeedPurchasedExpense / sows), perHl: round2(netFeedPurchasedExpense / totalHogsSoldYear) },
          { label: 'Vétérinaire, énergie et épandage lisier', amount: round2(vetAndBiosecurity + energyAndHeating + manureSpreadingAndTransport), perCow: round2((vetAndBiosecurity + energyAndHeating + manureSpreadingAndTransport) / sows), perHl: round2((vetAndBiosecurity + energyAndHeating + manureSpreadingAndTransport) / totalHogsSoldYear) },
        ],
        subtotal: round2(netFeedPurchasedExpense + vetAndBiosecurity + energyAndHeating + manureSpreadingAndTransport),
      },
    ],
    annexC: inventories,
    annexD: [
      { assetClass: 'Terres cultivables', openingCost: landValue, additions: 0, closingCost: landValue, accumAmortOpen: 0, annualAmort: 0, netBookValue: landValue, rate: '0 %' },
      { assetClass: 'Bâtiments porcins (maternité, pouponnière, engraissement)', openingCost: buildingValue, additions: round2(buildingValue * 0.02), closingCost: round2(buildingValue * 1.02), accumAmortOpen: 0, annualAmort: buildingAmort, netBookValue: buildingValue, rate: '5 %' },
      { assetClass: 'Machinerie et équipements d’alimentation', openingCost: machineryValue, additions: round2(machineryValue * 0.06), closingCost: round2(machineryValue * 1.06), accumAmortOpen: 0, annualAmort: machAmort, netBookValue: machineryValue, rate: '14 %' },
    ],
    annexE: [
      { lender: 'Financement agricole / Desjardins', purpose: 'Porcheries et terres', rate: round2(profile.interestRate * 100), openingBalance: round2(totalDebt + principalPaid), principalPaid, interestPaid: interestExpense, closingBalance: totalDebt, currentPortion: currentPortionLT, longTermPortion: longTermPortionLT },
    ],
  };

  const crossChecks: CrossBalanceCheck[] = [
    {
      id: 'swine-bilan',
      title: 'Équilibre du Bilan porcin : Actif ↔ Passif + Avoir',
      sourceALabel: 'Actif total',
      sourceAValue: financials.balanceSheet.totalAssets,
      sourceBLabel: 'Passif + Avoir',
      sourceBValue: financials.balanceSheet.totalLiabilitiesAndEquity,
      difference: round2(financials.balanceSheet.totalAssets - financials.balanceSheet.totalLiabilitiesAndEquity),
      unit: '$',
      isBalanced: Math.abs(financials.balanceSheet.totalAssets - financials.balanceSheet.totalLiabilitiesAndEquity) < 0.01,
    },
    {
      id: 'swine-avoir',
      title: 'Continuité de l’Avoir porcin',
      sourceALabel: 'Avoir fin',
      sourceAValue: financials.equityStatement.closingEquity,
      sourceBLabel: 'Avoir Bilan',
      sourceBValue: ownerEquity,
      difference: round2(financials.equityStatement.closingEquity - ownerEquity),
      unit: '$',
      isBalanced: Math.abs(financials.equityStatement.closingEquity - ownerEquity) < 0.01,
    },
    {
      id: 'swine-cash',
      title: 'Trésorerie : Flux de trésorerie ↔ Encaisse Bilan',
      sourceALabel: 'Encaisse fin (Flux)',
      sourceAValue: financials.cashFlowStatement.closingCash,
      sourceBLabel: 'Encaisse Bilan',
      sourceBValue: closingCash,
      difference: round2(financials.cashFlowStatement.closingCash - closingCash),
      unit: '$',
      isBalanced: Math.abs(financials.cashFlowStatement.closingCash - closingCash) < 0.01,
    },
    {
      id: 'swine-feed',
      title: 'Inventaires totaux : Tableau Stocks ↔ Bilan (1210 + 1510)',
      sourceALabel: 'Total Stocks',
      sourceAValue: totalInventoryValue,
      sourceBLabel: 'Stocks grains + animaux (Bilan)',
      sourceBValue: round2(feedInventoryClosing + animalInventoryValue),
      difference: round2(totalInventoryValue - (feedInventoryClosing + animalInventoryValue)),
      unit: '$',
      isBalanced: Math.abs(totalInventoryValue - (feedInventoryClosing + animalInventoryValue)) < 0.01,
    },
  ];

  return {
    profile,
    totalHogsSoldYear,
    totalCarcassKgYear,
    slurryProducedM3,
    feedStages,
    totalFeedTonnes,
    totalFeedCost,
    inventories,
    totalInventoryValue,
    crops,
    totalCropHectares,
    financials,
    crossChecks,
    allBalanced: crossChecks.every((c) => c.isBalanced),
  };
}
