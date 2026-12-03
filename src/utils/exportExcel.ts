import ExcelJS from 'exceljs';
import { GeneratedDairyDossier, SwineBudgetDossier } from '../types/farm';

const CURRENCY_FMT = '#,##0.00\\ "$";(#,##0.00\\ "$");"-"';
const INT_FMT = '#,##0';

function downloadBuffer(buffer: ArrayBuffer, filename: string) {
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function styleHeaderRow(row: ExcelJS.Row) {
  row.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
  row.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF1E3A5F' },
  };
  row.alignment = { vertical: 'middle' };
  row.height = 22;
}

function addTitleBlock(sheet: ExcelJS.Worksheet, farmName: string, reportTitle: string, subtitle: string) {
  sheet.mergeCells('A1:E1');
  sheet.getCell('A1').value = farmName.toUpperCase();
  sheet.getCell('A1').font = { bold: true, size: 13, color: { argb: 'FF0F172A' } };
  sheet.mergeCells('A2:E2');
  sheet.getCell('A2').value = reportTitle;
  sheet.getCell('A2').font = { bold: true, size: 11, color: { argb: 'FF1E3A5F' } };
  sheet.mergeCells('A3:E3');
  sheet.getCell('A3').value = subtitle;
  sheet.getCell('A3').font = { italic: true, size: 9, color: { argb: 'FF475569' } };
}

export async function exportDairyWorkbook(dossier: GeneratedDairyDossier): Promise<void> {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Générateur Ferme GTEA — ITAQ';
  wb.created = new Date();

  const { profile, financials, paef } = dossier;
  const fName = profile.name;

  // 1. Annexe A — Revenus
  const wsA = wb.addWorksheet('Annexe A');
  wsA.columns = [
    { width: 42 },
    { width: 22 },
    { width: 18 },
    { width: 18 },
    { width: 14 },
  ];
  addTitleBlock(wsA, fName, 'ANNEXE A — DÉTAIL DES REVENUS D’EXPLOITATION', `Exercice terminé le ${financials.fiscalYearEnd}`);
  wsA.addRow([]);
  const hdrA = wsA.addRow(['Poste de revenu', 'Quantité', 'Prix unitaire', 'Montant ($)', 'Code SIGA']);
  styleHeaderRow(hdrA);
  const aCodes = ['4010', '4110', '4210', '4310'];
  financials.annexA.forEach((item, idx) => {
    const r = wsA.addRow([item.label, item.quantity, item.unitPrice, item.total, aCodes[idx] ?? '4000']);
    r.getCell(4).numFmt = CURRENCY_FMT;
  });
  const totA = wsA.addRow(['TOTAL DES REVENUS (Annexe A)', '', '', { formula: 'SUM(D6:D9)' }, '']);
  totA.font = { bold: true };
  totA.getCell(4).numFmt = CURRENCY_FMT;

  // 2. Annexe B — Dépenses
  const wsB = wb.addWorksheet('Annexe B');
  wsB.columns = [{ width: 46 }, { width: 18 }, { width: 15 }, { width: 15 }];
  addTitleBlock(wsB, fName, 'ANNEXE B — DÉTAIL DES CHARGES D’EXPLOITATION', `Troupeau : ${profile.cowsMilking} vaches en lactation`);
  wsB.addRow([]);
  const hdrB = wsB.addRow(['Charge d’exploitation', 'Montant ($)', '$/vache', '$/hl']);
  styleHeaderRow(hdrB);
  const subRowsB: number[] = [];
  financials.annexB.forEach((grp) => {
    const gRow = wsB.addRow([grp.category]);
    gRow.font = { bold: true, color: { argb: 'FF1E3A5F' } };
    const startR = wsB.rowCount + 1;
    grp.items.forEach((item) => {
      const r = wsB.addRow([item.label, item.amount, item.perCow, item.perHl]);
      r.getCell(2).numFmt = CURRENCY_FMT;
      r.getCell(3).numFmt = CURRENCY_FMT;
      r.getCell(4).numFmt = CURRENCY_FMT;
    });
    const endR = wsB.rowCount;
    const sub = wsB.addRow([`Sous-total — ${grp.category}`, { formula: `SUM(B${startR}:B${endR})` }, '', '']);
    sub.font = { bold: true };
    sub.getCell(2).numFmt = CURRENCY_FMT;
    subRowsB.push(wsB.rowCount);
  });
  const totalExpFormula = subRowsB.map((r) => `B${r}`).join('+');
  const totB = wsB.addRow(['TOTAL DES CHARGES AVANT AMORTISSEMENT', { formula: totalExpFormula }, '', '']);
  totB.font = { bold: true };
  totB.getCell(2).numFmt = CURRENCY_FMT;
  const totBRowNum = wsB.rowCount;

  // 3. Annexe C — Inventaires
  const wsC = wb.addWorksheet('Annexe C');
  wsC.columns = [{ width: 22 }, { width: 38 }, { width: 14 }, { width: 12 }, { width: 15 }, { width: 18 }];
  addTitleBlock(wsC, fName, 'ANNEXE C — CHEPTEL ET INVENTAIRES VÉGÉTAUX', financials.fiscalYearEnd);
  wsC.addRow([]);
  const hdrC = wsC.addRow(['Catégorie', 'Description', 'Quantité', 'Unité', 'Valeur unit.', 'Valeur totale ($)']);
  styleHeaderRow(hdrC);
  const livestockRows: number[] = [];
  const cropInvRows: number[] = [];
  financials.annexC.forEach((c) => {
    const r = wsC.addRow([c.category, c.item, c.quantity, c.unit, c.unitValue, { formula: `C${wsC.rowCount + 1}*E${wsC.rowCount + 1}` }]);
    r.getCell(3).numFmt = '#,##0.0';
    r.getCell(5).numFmt = CURRENCY_FMT;
    r.getCell(6).numFmt = CURRENCY_FMT;
    if (c.category.includes('Cheptel')) livestockRows.push(wsC.rowCount);
    else cropInvRows.push(wsC.rowCount);
  });
  const subLiv = wsC.addRow(['Sous-total Cheptel laitier', '', '', '', '', { formula: livestockRows.map((r) => `F${r}`).join('+') }]);
  subLiv.font = { bold: true };
  subLiv.getCell(6).numFmt = CURRENCY_FMT;
  const subLivRow = wsC.rowCount;
  const subCrop = wsC.addRow(['Sous-total Stocks végétaux', '', '', '', '', { formula: cropInvRows.map((r) => `F${r}`).join('+') }]);
  subCrop.font = { bold: true };
  subCrop.getCell(6).numFmt = CURRENCY_FMT;
  const subCropRow = wsC.rowCount;

  // 4. Annexe D — Immobilisations
  const wsD = wb.addWorksheet('Annexe D');
  wsD.columns = [{ width: 36 }, { width: 16 }, { width: 14 }, { width: 16 }, { width: 16 }, { width: 16 }, { width: 18 }, { width: 10 }];
  addTitleBlock(wsD, fName, 'ANNEXE D — IMMOBILISATIONS ET AMORTISSEMENT', financials.fiscalYearEnd);
  wsD.addRow([]);
  const hdrD = wsD.addRow(['Catégorie d’actif', 'Coût début', 'Acquisitions', 'Coût fin', 'Amort. cum.', 'Amort. annuel', 'Valeur nette ($)', 'Taux']);
  styleHeaderRow(hdrD);
  financials.annexD.forEach((d) => {
    const rowIdx = wsD.rowCount + 1;
    const r = wsD.addRow([
      d.assetClass,
      d.openingCost,
      d.additions,
      { formula: `B${rowIdx}+C${rowIdx}` },
      d.accumAmortOpen,
      d.annualAmort,
      { formula: `D${rowIdx}-E${rowIdx}-F${rowIdx}` },
      d.rate,
    ]);
    [2, 3, 4, 5, 6, 7].forEach((col) => { r.getCell(col).numFmt = CURRENCY_FMT; });
  });
  const totD = wsD.addRow([
    'TOTAL IMMOBILISATIONS',
    { formula: 'SUM(B6:B8)' },
    { formula: 'SUM(C6:C8)' },
    { formula: 'SUM(D6:D8)' },
    { formula: 'SUM(E6:E8)' },
    { formula: 'SUM(F6:F8)' },
    { formula: 'SUM(G6:G8)' },
    '',
  ]);
  totD.font = { bold: true };
  [2, 3, 4, 5, 6, 7].forEach((col) => { totD.getCell(col).numFmt = CURRENCY_FMT; });
  const totDRow = wsD.rowCount;

  // 5. Annexe E — Emprunts
  const wsE = wb.addWorksheet('Annexe E');
  wsE.columns = [{ width: 32 }, { width: 28 }, { width: 10 }, { width: 16 }, { width: 15 }, { width: 15 }, { width: 16 }, { width: 15 }, { width: 16 }];
  addTitleBlock(wsE, fName, 'ANNEXE E — EMPRUNTS ET SERVICE DE LA DETTE', financials.fiscalYearEnd);
  wsE.addRow([]);
  const hdrE = wsE.addRow(['Prêteur', 'Objet', 'Taux %', 'Solde début', 'Capital payé', 'Intérêts payés', 'Solde fin', 'Portion CT', 'Portion LT']);
  styleHeaderRow(hdrE);
  financials.annexE.forEach((e) => {
    const rowIdx = wsE.rowCount + 1;
    const r = wsE.addRow([
      e.lender,
      e.purpose,
      e.rate,
      e.openingBalance,
      e.principalPaid,
      e.interestPaid,
      { formula: `D${rowIdx}-E${rowIdx}` },
      e.currentPortion,
      { formula: `G${rowIdx}-H${rowIdx}` },
    ]);
    [4, 5, 6, 7, 8, 9].forEach((col) => { r.getCell(col).numFmt = CURRENCY_FMT; });
  });
  const endERow = wsE.rowCount;
  const totE = wsE.addRow([
    'TOTAL EMPRUNTS', '', '',
    { formula: `SUM(D6:D${endERow})` },
    { formula: `SUM(E6:E${endERow})` },
    { formula: `SUM(F6:F${endERow})` },
    { formula: `SUM(G6:G${endERow})` },
    { formula: `SUM(H6:H${endERow})` },
    { formula: `SUM(I6:I${endERow})` },
  ]);
  totE.font = { bold: true };
  [4, 5, 6, 7, 8, 9].forEach((col) => { totE.getCell(col).numFmt = CURRENCY_FMT; });
  const totERow = wsE.rowCount;

  // 6. État des résultats (lié aux Annexes A, B, D)
  const wsRes = wb.addWorksheet('Résultats');
  wsRes.columns = [{ width: 12 }, { width: 46 }, { width: 20 }, { width: 16 }];
  addTitleBlock(wsRes, fName, 'ÉTAT DES RÉSULTATS', `Pour l’exercice terminé le ${financials.fiscalYearEnd}`);
  wsRes.addRow([]);
  const hdrRes = wsRes.addRow(['Code', 'Poste', 'Montant ($)', 'Référence']);
  styleHeaderRow(hdrRes);
  wsRes.addRow(['', 'REVENUS', '', '']).font = { bold: true };
  financials.incomeStatement.revenues.forEach((rev, i) => {
    const r = wsRes.addRow([rev.code, rev.label, { formula: `='Annexe A'!D${6 + i}` }, rev.annexRef ?? '']);
    r.getCell(3).numFmt = CURRENCY_FMT;
  });
  const totRevRow = wsRes.addRow(['', 'TOTAL DES REVENUS', { formula: `=SUM(C7:C${6 + financials.incomeStatement.revenues.length})` }, 'Annexe A']);
  totRevRow.font = { bold: true };
  totRevRow.getCell(3).numFmt = CURRENCY_FMT;
  const totRevIdx = wsRes.rowCount;

  wsRes.addRow(['', 'CHARGES D’EXPLOITATION', '', '']).font = { bold: true };
  const expStartIdx = wsRes.rowCount + 1;
  financials.incomeStatement.expenses.forEach((exp) => {
    const r = wsRes.addRow([exp.code, exp.label, exp.amount, exp.annexRef ?? '']);
    r.getCell(3).numFmt = CURRENCY_FMT;
  });
  const expEndIdx = wsRes.rowCount;
  const subExpRow = wsRes.addRow(['', 'Total des charges avant amortissement', { formula: `=SUM(C${expStartIdx}:C${expEndIdx})` }, 'Annexe B']);
  subExpRow.font = { bold: true };
  subExpRow.getCell(3).numFmt = CURRENCY_FMT;
  const subExpIdx = wsRes.rowCount;

  const amortRow = wsRes.addRow(['5910', 'Amortissement des immobilisations', { formula: `='Annexe D'!F${totDRow}` }, 'Annexe D']);
  amortRow.getCell(3).numFmt = CURRENCY_FMT;
  const amortIdx = wsRes.rowCount;

  const netIncRow = wsRes.addRow(['', 'BÉNÉFICE NET (PERTE NETTE) DE L’EXERCICE', { formula: `=C${totRevIdx}-C${subExpIdx}-C${amortIdx}` }, 'Vers Avoir']);
  netIncRow.font = { bold: true, size: 11, color: { argb: 'FF1E3A5F' } };
  netIncRow.getCell(3).numFmt = CURRENCY_FMT;
  const netIncIdx = wsRes.rowCount;

  wsRes.addRow([]);
  const chkB = wsRes.addRow(['VALID.', 'Contrôle croisé Résultats ↔ Annexe B (écart attendu = 0,00 $)', { formula: `=C${subExpIdx}-'Annexe B'!B${totBRowNum}` }, 'Validation']);
  chkB.getCell(3).numFmt = CURRENCY_FMT;

  // 7. État de l'avoir
  const wsAv = wb.addWorksheet('Avoir');
  wsAv.columns = [{ width: 46 }, { width: 22 }, { width: 18 }];
  addTitleBlock(wsAv, fName, 'ÉTAT DE L’AVOIR DES PROPRIÉTAIRES', `Au ${financials.fiscalYearEnd}`);
  wsAv.addRow([]);
  const hdrAv = wsAv.addRow(['Élément de capitaux propres', 'Montant ($)', 'Lien']);
  styleHeaderRow(hdrAv);
  wsAv.addRow(['Avoir des propriétaires au début de l’exercice', financials.equityStatement.openingEquity, 'Solde ouverture']).getCell(2).numFmt = CURRENCY_FMT;
  wsAv.addRow(['Plus : Bénéfice net de l’exercice', { formula: `='Résultats'!C${netIncIdx}` }, 'Résultats']).getCell(2).numFmt = CURRENCY_FMT;
  wsAv.addRow(['Moins : Prélèvements des propriétaires', financials.equityStatement.ownerDrawings, 'Financement']).getCell(2).numFmt = CURRENCY_FMT;
  const avFinRow = wsAv.addRow(['AVOIR DES PROPRIÉTAIRES À LA FIN', { formula: '=B6+B7-B8' }, 'Vers Bilan']);
  avFinRow.font = { bold: true };
  avFinRow.getCell(2).numFmt = CURRENCY_FMT;

  // 8. Bilan (lié aux Annexes C, D, E et Avoir)
  const wsBil = wb.addWorksheet('Bilan');
  wsBil.columns = [{ width: 12 }, { width: 46 }, { width: 20 }, { width: 16 }];
  addTitleBlock(wsBil, fName, 'BILAN', `Au ${financials.fiscalYearEnd}`);
  wsBil.addRow([]);
  const hdrBil = wsBil.addRow(['Code', 'Poste du bilan', 'Montant ($)', 'Référence']);
  styleHeaderRow(hdrBil);

  wsBil.addRow(['', 'ACTIF À COURT TERME', '', '']).font = { bold: true };
  wsBil.addRow(['1010', 'Encaisse', financials.balanceSheet.currentAssets[0].amount, 'Flux trés.']).getCell(3).numFmt = CURRENCY_FMT;
  wsBil.addRow(['1110', 'Comptes à recevoir (lait PLQ)', financials.balanceSheet.currentAssets[1].amount, 'PLQ']).getCell(3).numFmt = CURRENCY_FMT;
  wsBil.addRow(['1210', 'Inventaires de récoltes et aliments', { formula: `='Annexe C'!F${subCropRow}` }, 'Annexe C']).getCell(3).numFmt = CURRENCY_FMT;
  const totActCt = wsBil.addRow(['', 'Total actif à court terme', { formula: '=SUM(C7:C9)' }, '']);
  totActCt.font = { bold: true };
  totActCt.getCell(3).numFmt = CURRENCY_FMT;

  wsBil.addRow(['', 'ACTIF À LONG TERME', '', '']).font = { bold: true };
  wsBil.addRow(['1510', 'Cheptel laitier', { formula: `='Annexe C'!F${subLivRow}` }, 'Annexe C']).getCell(3).numFmt = CURRENCY_FMT;
  wsBil.addRow(['1610', 'Terres, bâtiments et machinerie (valeur nette)', { formula: `='Annexe D'!G${totDRow}` }, 'Annexe D']).getCell(3).numFmt = CURRENCY_FMT;
  wsBil.addRow(['1710', 'Quota de production laitière', financials.balanceSheet.longTermAssets[2].amount, 'Coût']).getCell(3).numFmt = CURRENCY_FMT;
  const totActLt = wsBil.addRow(['', 'Total actif à long terme', { formula: '=SUM(C12:C14)' }, '']);
  totActLt.font = { bold: true };
  totActLt.getCell(3).numFmt = CURRENCY_FMT;

  const totAct = wsBil.addRow(['', 'TOTAL DE L’ACTIF', { formula: '=C10+C15' }, '']);
  totAct.font = { bold: true, size: 11, color: { argb: 'FF1E3A5F' } };
  totAct.getCell(3).numFmt = CURRENCY_FMT;

  wsBil.addRow(['', 'PASSIF À COURT TERME', '', '']).font = { bold: true };
  wsBil.addRow(['2010', 'Marge de crédit agricole', financials.balanceSheet.currentLiabilities[0].amount, '']).getCell(3).numFmt = CURRENCY_FMT;
  wsBil.addRow(['2110', 'Comptes fournisseurs', financials.balanceSheet.currentLiabilities[1].amount, '']).getCell(3).numFmt = CURRENCY_FMT;
  wsBil.addRow(['2210', 'Portion courante des emprunts à long terme', { formula: `='Annexe E'!H${totERow}` }, 'Annexe E']).getCell(3).numFmt = CURRENCY_FMT;
  const totPasCt = wsBil.addRow(['', 'Total passif à court terme', { formula: '=SUM(C18:C20)' }, '']);
  totPasCt.font = { bold: true };
  totPasCt.getCell(3).numFmt = CURRENCY_FMT;

  wsBil.addRow(['', 'PASSIF À LONG TERME', '', '']).font = { bold: true };
  wsBil.addRow(['2510', 'Emprunts à long terme (nets de la portion CT)', { formula: `='Annexe E'!I${totERow}` }, 'Annexe E']).getCell(3).numFmt = CURRENCY_FMT;
  const totPas = wsBil.addRow(['', 'Total du passif', { formula: '=C21+C23' }, '']);
  totPas.font = { bold: true };
  totPas.getCell(3).numFmt = CURRENCY_FMT;

  const avRowBil = wsBil.addRow(['3010', 'Avoir des propriétaires', { formula: "='Avoir'!B9" }, 'État Avoir']);
  avRowBil.getCell(3).numFmt = CURRENCY_FMT;

  const totPasAv = wsBil.addRow(['', 'TOTAL PASSIF ET AVOIR', { formula: '=C24+C25' }, '']);
  totPasAv.font = { bold: true, size: 11, color: { argb: 'FF1E3A5F' } };
  totPasAv.getCell(3).numFmt = CURRENCY_FMT;

  const chkBil = wsBil.addRow(['VALID.', 'ÉCART D’ÉQUILIBRE (Actif - Passif - Avoir = 0,00 $)', { formula: '=C16-C26' }, 'Contrôle']);
  chkBil.font = { bold: true, color: { argb: 'FF15803D' } };
  chkBil.getCell(3).numFmt = CURRENCY_FMT;

  // 9. Flux de trésorerie
  const wsFlux = wb.addWorksheet('Flux de trésorerie');
  wsFlux.columns = [{ width: 48 }, { width: 20 }];
  addTitleBlock(wsFlux, fName, 'ÉTAT DES FLUX DE TRÉSORERIE', financials.fiscalYearEnd);
  wsFlux.addRow([]);
  const hdrF = wsFlux.addRow(['Activités', 'Montant ($)']);
  styleHeaderRow(hdrF);
  const cf = financials.cashFlowStatement;
  wsFlux.addRow(['Bénéfice net de l’exercice', { formula: `='Résultats'!C${netIncIdx}` }]).getCell(2).numFmt = CURRENCY_FMT;
  wsFlux.addRow(['Plus : Amortissement sans sortie de fonds', { formula: `='Annexe D'!F${totDRow}` }]).getCell(2).numFmt = CURRENCY_FMT;
  wsFlux.addRow(['Variation nette du fonds de roulement hors caisse', cf.workingCapitalChange]).getCell(2).numFmt = CURRENCY_FMT;
  const fOp = wsFlux.addRow(['Flux de trésorerie liés à l’exploitation', { formula: '=SUM(B6:B8)' }]);
  fOp.font = { bold: true }; fOp.getCell(2).numFmt = CURRENCY_FMT;
  wsFlux.addRow(['Acquisitions d’immobilisations', { formula: `=-'Annexe D'!C${totDRow}` }]).getCell(2).numFmt = CURRENCY_FMT;
  wsFlux.addRow(['Remboursement en capital sur emprunts LT', { formula: `=-'Annexe E'!E${totERow}` }]).getCell(2).numFmt = CURRENCY_FMT;
  wsFlux.addRow(['Prélèvements des propriétaires', -cf.ownerDrawings]).getCell(2).numFmt = CURRENCY_FMT;
  const fVar = wsFlux.addRow(['Variation nette de l’encaisse', { formula: '=B9+B10+B11+B12' }]);
  fVar.font = { bold: true }; fVar.getCell(2).numFmt = CURRENCY_FMT;
  wsFlux.addRow(['Encaisse au début de l’exercice', cf.openingCash]).getCell(2).numFmt = CURRENCY_FMT;
  const fEnd = wsFlux.addRow(['ENCAISSE À LA FIN DE L’EXERCICE', { formula: '=B13+B14' }]);
  fEnd.font = { bold: true }; fEnd.getCell(2).numFmt = CURRENCY_FMT;
  const fChk = wsFlux.addRow(['Contrôle Encaisse Flux ↔ Bilan (écart = 0,00 $)', { formula: "=B15-'Bilan'!C7" }]);
  fChk.getCell(2).numFmt = CURRENCY_FMT;

  // 10. PAEF
  const wsPaef = wb.addWorksheet('PAEF');
  wsPaef.columns = [{ width: 12 }, { width: 28 }, { width: 12 }, { width: 14 }, { width: 16 }, { width: 16 }, { width: 16 }];
  addTitleBlock(wsPaef, fName, 'PLAN AGROENVIRONNEMENTAL DE FERTILISATION (PAEF)', `Cheptel : ${paef.animalUnits} UA · Volume fumier : ${paef.annualManureVolumeM3} m³`);
  wsPaef.addRow([]);
  const hdrP = wsPaef.addRow(['Parcelle', 'Culture', 'Superficie (ha)', 'Rend. (t/ha)', 'Fumier (m³/ha)', 'N minéral (kg/ha)', 'Bilan P₂O₅ (kg/ha)']);
  styleHeaderRow(hdrP);
  paef.parcels.forEach((p) => {
    const r = wsPaef.addRow([p.parcelId, p.crop, p.hectares, p.yieldPerHaTonne, p.manureAppliedM3Ha, p.mineralNNeededKgHa, p.p2o5BalanceKgHa]);
    r.getCell(3).numFmt = '#,##0.0';
  });
  const totP = wsPaef.addRow(['TOTAL', '', { formula: `SUM(C6:C${5 + paef.parcels.length})` }, '', '', '', '']);
  totP.font = { bold: true };

  // 11. Budget & Notes
  const wsNotes = wb.addWorksheet('Notes');
  wsNotes.columns = [{ width: 32 }, { width: 80 }];
  addTitleBlock(wsNotes, fName, 'NOTES COMPLÉMENTAIRES AUX ÉTATS FINANCIERS', financials.fiscalYearEnd);
  wsNotes.addRow([]);
  financials.notes.forEach((n) => {
    const r = wsNotes.addRow([n.title, n.content]);
    r.getCell(1).font = { bold: true };
    r.getCell(2).alignment = { wrapText: true };
  });

  // 12. Lactanet & PLQ Sommaire
  const wsLac = wb.addWorksheet('PLQ & Lactanet');
  wsLac.columns = [{ width: 24 }, { width: 16 }, { width: 16 }, { width: 16 }, { width: 16 }];
  addTitleBlock(wsLac, fName, 'SOMMAIRE PLQ & CONTRÔLE LAITIER LACTANET', `No producteur : ${profile.producerNumber} · Troupeau : ${profile.herdNumber}`);
  wsLac.addRow([]);
  const hdrL = wsLac.addRow(['Vache', '# Cou', '# Lactation', 'JEL', 'CCS moyen (000/ml)']);
  styleHeaderRow(hdrL);
  dossier.lactanet.cows.forEach((c) => {
    const r = wsLac.addRow([c.name, c.neckNumber, c.lactationNumber, c.daysInMilk, c.avgCurrentCcs]);
    r.getCell(5).numFmt = INT_FMT;
  });

  const buffer = await wb.xlsx.writeBuffer();
  const safeName = profile.name.replace(/[^a-zA-Z0-9_-]/g, '_');
  downloadBuffer(buffer as ArrayBuffer, `Dossier_GTEA_${safeName}.xlsx`);
}

export async function exportSwineWorkbook(dossier: SwineBudgetDossier): Promise<void> {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Générateur Ferme GTEA — ITAQ';
  const { profile, feedStages, inventories, crops, financials } = dossier;

  const wsAlim = wb.addWorksheet('Alimentation');
  wsAlim.columns = [{ width: 36 }, { width: 16 }, { width: 16 }, { width: 16 }, { width: 16 }, { width: 18 }];
  addTitleBlock(wsAlim, profile.name, 'BUDGET D’ALIMENTATION PORCINE NAISSEUR-FINISSEUR', `${profile.sowsCount} truies · ${dossier.totalHogsSoldYear} porcs vendus/an`);
  wsAlim.addRow([]);
  const h1 = wsAlim.addRow(['Stade physiologique', 'Animaux/an', 'kg/animal', 'Total (t)', '% Maïs ferme', 'Coût total ($)']);
  styleHeaderRow(h1);
  feedStages.forEach((s) => {
    const rowIdx = wsAlim.rowCount + 1;
    const r = wsAlim.addRow([s.stage, s.animalsFedYear, s.feedKgPerAnimal, { formula: `B${rowIdx}*C${rowIdx}/1000` }, s.homeGrownCornPct, s.totalFeedCost]);
    r.getCell(4).numFmt = '#,##0.0';
    r.getCell(6).numFmt = CURRENCY_FMT;
  });
  const totAlim = wsAlim.addRow(['TOTAL ALIMENTATION', '', '', { formula: `SUM(D6:D${5 + feedStages.length})` }, '', { formula: `SUM(F6:F${5 + feedStages.length})` }]);
  totAlim.font = { bold: true };
  totAlim.getCell(6).numFmt = CURRENCY_FMT;

  const wsStk = wb.addWorksheet('Stocks & Cultures');
  wsStk.columns = [{ width: 24 }, { width: 36 }, { width: 14 }, { width: 12 }, { width: 16 }, { width: 18 }];
  addTitleBlock(wsStk, profile.name, 'STOCKS D’INVENTAIRE ET SUPERFICIES EN CULTURES', `Lisier produit : ${dossier.slurryProducedM3} m³/an`);
  wsStk.addRow([]);
  const h2 = wsStk.addRow(['Catégorie', 'Poste d’inventaire', 'Quantité', 'Unité', 'Valeur unit.', 'Valeur totale ($)']);
  styleHeaderRow(h2);
  inventories.forEach((inv) => {
    const rowIdx = wsStk.rowCount + 1;
    const r = wsStk.addRow([inv.category, inv.item, inv.quantity, inv.unit, inv.unitValue, { formula: `C${rowIdx}*E${rowIdx}` }]);
    r.getCell(5).numFmt = CURRENCY_FMT;
    r.getCell(6).numFmt = CURRENCY_FMT;
  });
  wsStk.addRow([]);
  const h3 = wsStk.addRow(['Culture', 'Superficie (ha)', 'Production (t)', 'Autocons. (t)', 'Vendue (t)', 'Bilan P₂O₅ (kg/ha)']);
  styleHeaderRow(h3);
  crops.forEach((c) => {
    wsStk.addRow([c.crop, c.hectares, c.productionTonne, c.usedOnFarmTonne, c.soldTonne, c.p2o5BalanceKgHa]);
  });

  const wsFin = wb.addWorksheet('États financiers');
  wsFin.columns = [{ width: 12 }, { width: 46 }, { width: 20 }];
  addTitleBlock(wsFin, profile.name, 'ÉTAT DES RÉSULTATS & BILAN PORCIN', financials.fiscalYearEnd);
  wsFin.addRow([]);
  const h4 = wsFin.addRow(['Code', 'Poste', 'Montant ($)']);
  styleHeaderRow(h4);
  financials.incomeStatement.revenues.forEach((r) => {
    wsFin.addRow([r.code, r.label, r.amount]).getCell(3).numFmt = CURRENCY_FMT;
  });
  wsFin.addRow(['', 'TOTAL REVENUS', { formula: `=SUM(C6:C${5 + financials.incomeStatement.revenues.length})` }]).getCell(3).numFmt = CURRENCY_FMT;
  financials.incomeStatement.expenses.forEach((e) => {
    wsFin.addRow([e.code, e.label, e.amount]).getCell(3).numFmt = CURRENCY_FMT;
  });
  wsFin.addRow(['5910', 'Amortissement', financials.incomeStatement.amortization]).getCell(3).numFmt = CURRENCY_FMT;
  wsFin.addRow(['', 'BÉNÉFICE NET', financials.incomeStatement.netIncome]).getCell(3).numFmt = CURRENCY_FMT;

  const buffer = await wb.xlsx.writeBuffer();
  const safeName = profile.name.replace(/[^a-zA-Z0-9_-]/g, '_');
  downloadBuffer(buffer as ArrayBuffer, `Budget_Porcin_GTEA_${safeName}.xlsx`);
}
