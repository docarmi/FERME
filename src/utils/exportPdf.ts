import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { GeneratedDairyDossier, SwineBudgetDossier } from '../types/farm';

const fmtNum = (n: number, dec = 0) =>
  n.toLocaleString('fr-CA', { minimumFractionDigits: dec, maximumFractionDigits: dec });

const fmtMoney = (n: number) =>
  n.toLocaleString('fr-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const safeFile = (s: string) => s.replace(/[^a-zA-Z0-9_-]/g, '_');

export function exportPlqPdf(dossier: GeneratedDairyDossier): void {
  const { profile, plq } = dossier;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'letter' });

  // Top 3 header boxes
  doc.setDrawColor(20);
  doc.setLineWidth(0.7);
  doc.rect(28, 28, 195, 48);
  doc.rect(223, 28, 150, 48);
  doc.rect(373, 28, 211, 48);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(profile.name.toUpperCase(), 34, 40);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  const addrParts = profile.address.split(',');
  doc.text(addrParts[0] ?? '', 34, 51);
  doc.text(addrParts.slice(1).join(',').trim(), 34, 62);

  doc.text(`Période : ${plq.periodLabel}`, 229, 40);
  doc.text(`Payé le : ${plq.paidDateLabel}`, 229, 50);
  doc.text(`Payeur : PLQ`, 229, 60);
  doc.setFont('helvetica', 'bold');
  doc.text(`No producteur : ${plq.producerNumber}`, 229, 70);

  doc.text('Message', 379, 40);
  doc.setFont('helvetica', 'normal');
  doc.text(
    doc.splitTextToSize(
      'Le tableau des journées additionnelles est disponible sur l’extranet des producteurs dans la section « Production et quota ». Septembre 2026 : 1 jour additionnel.',
      198
    ),
    379,
    50
  );

  // Left: Calendar deliveries + Composition
  const weeks: string[][] = [];
  const slots: string[] = ['', ''];
  for (let d = 1; d <= 30; d++) {
    const val = plq.dailyDeliveriesLitres[d];
    slots.push(val !== null && val !== undefined ? `${d}\n${fmtNum(val)}` : `${d}`);
  }
  while (slots.length % 7 !== 0) slots.push('');
  for (let i = 0; i < slots.length; i += 7) weeks.push(slots.slice(i, i + 7));

  autoTable(doc, {
    startY: 84,
    margin: { left: 28, right: 360 },
    theme: 'grid',
    head: [['D', 'L', 'M', 'M', 'J', 'V', 'S']],
    body: weeks,
    styles: { fontSize: 6.5, cellPadding: 2, halign: 'right', textColor: [15, 23, 42], lineColor: [50, 50, 50] },
    headStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], halign: 'center', fontStyle: 'bold' },
  });

  const calEndY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 4;

  autoTable(doc, {
    startY: calEndY,
    margin: { left: 28, right: 360 },
    theme: 'grid',
    head: [['Livraisons (L)', 'Intraquota', 'Hors quota', 'Total']],
    body: [
      ['Ce mois', fmtNum(plq.totalLitresMonth), '0', fmtNum(plq.totalLitresMonth)],
      ['12 mois', fmtNum(plq.totalLitres12Months), '0', fmtNum(plq.totalLitres12Months)],
    ],
    styles: { fontSize: 6.5, cellPadding: 2, halign: 'right', lineColor: [50, 50, 50] },
    headStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: 'bold' },
    columnStyles: { 0: { halign: 'left', fontStyle: 'bold' } },
  });

  const livEndY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 4;

  autoTable(doc, {
    startY: livEndY,
    margin: { left: 28, right: 360 },
    theme: 'grid',
    head: [['Composition (kg/hl)', 'Moyenne/mois']],
    body: [
      ['Gras', fmtNum(plq.fatKgHl, 2)],
      ['Protéine', fmtNum(plq.proteinKgHl, 2)],
      ['Lactose+AS', fmtNum(plq.lactoseKgHl, 2)],
      ['Solides non gras', fmtNum(plq.sngKgHl, 2)],
    ],
    styles: { fontSize: 6.5, cellPadding: 2, halign: 'right', lineColor: [50, 50, 50] },
    headStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: 'bold' },
    columnStyles: { 0: { halign: 'left' } },
  });

  const leftBottomY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;

  // Right: Revenus
  autoTable(doc, {
    startY: 84,
    margin: { left: 262, right: 28 },
    theme: 'grid',
    head: [['Revenus', 'Quantité', 'Prix', 'Montant ($)']],
    body: [
      ['Intraquota niveau 1 — Gras', `${fmtNum(plq.fatKgMonth)} kg`, `${plq.fatPricePerKg.toFixed(4)} $/kg`, fmtMoney(plq.fatAmount)],
      ['Intraquota niveau 1 — Protéine', `${fmtNum(plq.proteinNiv1Kg)} kg`, `${plq.proteinNiv1PricePerKg.toFixed(4)} $/kg`, fmtMoney(plq.proteinNiv1Amount)],
      ['Intraquota niveau 1 — Lactose+AS', `${fmtNum(plq.lactoseNiv1Kg)} kg`, `${plq.lactosePricePerKg.toFixed(4)} $/kg`, fmtMoney(plq.lactoseNiv1Amount)],
      ['Intraquota niveau 2 — Protéine', `${fmtNum(plq.proteinNiv2Kg)} kg`, `${plq.proteinNiv2PricePerKg.toFixed(4)} $/kg`, fmtMoney(plq.proteinNiv2Amount)],
      ['Intraquota niveau 2 — Lactose+AS', `${fmtNum(plq.lactoseNiv2Kg)} kg`, `${plq.lactosePricePerKg.toFixed(4)} $/kg`, fmtMoney(plq.lactoseNiv2Amount)],
      ['Excédent SNG & Hors quota', '0 kg', '—', '0,00'],
      ['Primes qualité', `${fmtNum(plq.totalLitresMonth)} L`, `${plq.qualityBonusRatePerHl.toFixed(4)} $/hl`, fmtMoney(plq.qualityBonusAmount)],
      ['MONTANT TOTAL', '', '', fmtMoney(plq.grossTotalMonth)],
    ],
    styles: { fontSize: 6.8, cellPadding: 2.5, halign: 'right', lineColor: [50, 50, 50] },
    headStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: 'bold' },
    columnStyles: { 0: { halign: 'left' } },
  });

  const revEndY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
  const midStartY = Math.max(leftBottomY, revEndY) + 8;

  // Évolution quota & production
  autoTable(doc, {
    startY: midStartY,
    margin: { left: 28, right: 28 },
    theme: 'grid',
    head: [['Évolution production (kg mg) & quota (kg mg/j)', 'Production / Droit', 'Tolérance cumulative']],
    body: [
      [
        `Quota : ${fmtNum(plq.quotaBaseKgMgDay, 2)} + 2,80% = ${fmtNum(plq.quotaEffectiveKgMgDay, 2)}`,
        `Production : ${fmtNum(plq.monthProductionKgMg)} kg`,
        `Tolérance début : ${plq.toleranceUsedStartKg} kg`,
      ],
      [
        `Tolérance (+) : ${fmtNum(plq.tolerancePlusKg)} / (-) : ${fmtNum(plq.toleranceMinusKg)}`,
        `Droit mensuel : ${fmtNum(plq.monthRightToProduceKgMg)} kg (Écart : ${plq.monthVarianceKgMg})`,
        `Tolérance fin : ${plq.toleranceUsedEndKg} kg`,
      ],
    ],
    styles: { fontSize: 6.5, cellPadding: 2.5, lineColor: [50, 50, 50] },
    headStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: 'bold' },
  });

  const quotaEndY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;

  // Deductions & Sommaire du paiement
  autoTable(doc, {
    startY: quotaEndY,
    margin: { left: 28, right: 315 },
    theme: 'grid',
    head: [['Historique qualité', 'BT', 'CS (000)', 'Prod. kg MG']],
    body: plq.qualityHistory12Months.slice(0, 8).map((q) => [q.label, String(q.bt), String(q.cs), fmtNum(q.prodKgMg)]),
    styles: { fontSize: 6.3, cellPadding: 2, halign: 'right', lineColor: [50, 50, 50] },
    headStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: 'bold' },
    columnStyles: { 0: { halign: 'left' } },
  });

  autoTable(doc, {
    startY: quotaEndY,
    margin: { left: 305, right: 28 },
    theme: 'grid',
    head: [['Déductions & Sommaire', 'Ce mois ($)', '12 mois ($)']],
    body: [
      ...plq.deductions.map((d) => [d.label, fmtMoney(d.monthAmount), fmtMoney(d.yearAmount)]),
      ['TPS + TVQ sur déductions taxables', fmtMoney(plq.tpsMonth + plq.tvqMonth), fmtMoney(plq.tps12Months + plq.tvq12Months)],
      ['Total des déductions', fmtMoney(plq.deductionsTotalMonth), fmtMoney(plq.deductionsTotal12Months)],
      ['Total net après déductions', fmtMoney(plq.netTotalMonth), fmtMoney(plq.netTotal12Months)],
      ['Moins : À compte versé', fmtMoney(plq.advancePaymentMonth), '—'],
      ['Plus : Ajustement Lactanet', fmtMoney(plq.lactanetAdjustmentMonth), '—'],
      ['= MONTANT NET PAYÉ', fmtMoney(plq.finalBalancePaidMonth), '—'],
    ],
    styles: { fontSize: 6.5, cellPadding: 2, halign: 'right', lineColor: [50, 50, 50] },
    headStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: 'bold' },
    columnStyles: { 0: { halign: 'left' } },
  });

  doc.save(`Releve_PLQ_${safeFile(profile.name)}.pdf`);
}

export function exportLactanetIndividualPdf(dossier: GeneratedDairyDossier): void {
  const { profile, lactanet } = dossier;
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'letter' });

  doc.setFillColor(0, 0, 0);
  doc.rect(28, 24, 160, 18, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('CELLULES SOMATIQUES', 36, 36);

  doc.setTextColor(15, 23, 42);
  doc.rect(188, 24, 260, 18);
  doc.setFont('helvetica', 'normal');
  doc.text('Résultats individuels — RPT50060', 245, 36);

  doc.setFontSize(8.5);
  doc.text(`${profile.name}  ·  ${profile.managerName}`, 28, 56);
  doc.text(`NUMÉRO DU TROUPEAU : ${lactanet.herdNumber}`, 280, 56);
  doc.text(`DATE DU TEST : ${lactanet.testDateLabel}  (${lactanet.serviceType})`, 480, 56);
  doc.text(`Vaches testées : ${lactanet.totalCowsTested}`, 680, 56);

  const months = ['06 Nov', '29 Sep', '26 Aoû', '21 Jul', '17 Jun', '19 Mai', '09 Avr', '10 Mar', '06 Fév', '09 Jan', '28 Nov', '16 Oct'];
  const rows = lactanet.cows.map((c) => [
    `${c.name}\n#${c.neckNumber}`,
    String(c.lactationNumber),
    String(c.daysInMilk),
    c.pctHerdCcs > 0 ? String(c.pctHerdCcs) : '',
    ...c.monthlyTests.map((t) => (t.ccs === null ? t.status ?? 'Tarie' : `${t.ccs}\n${t.linearScore}`)),
    `${c.avgCurrentCcs}\n${c.avgCurrentPl}`,
    `${c.avgPrevCcs}\n${c.avgPrevPl}`,
  ]);

  autoTable(doc, {
    startY: 66,
    margin: { left: 28, right: 28 },
    theme: 'grid',
    head: [['Vache / # cou', 'Lact', 'JEL', '% CCS', ...months, 'Moy Cour', 'Moy Préc']],
    body: rows,
    styles: { fontSize: 6.2, cellPadding: 2, halign: 'right', textColor: [15, 23, 42] },
    headStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: 'bold', halign: 'center' },
    columnStyles: {
      0: { halign: 'left', fontStyle: 'bold', cellWidth: 62 },
      1: { halign: 'center', cellWidth: 24 },
      2: { halign: 'center', cellWidth: 26 },
      3: { halign: 'center', cellWidth: 28 },
    },
  });

  doc.save(`Lactanet_RPT50060_${safeFile(profile.name)}.pdf`);
}

export function exportLactanetSummaryPdf(dossier: GeneratedDairyDossier): void {
  const { profile, lactanet } = dossier;
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'letter' });

  doc.setFillColor(0, 0, 0);
  doc.rect(28, 24, 160, 18, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('CELLULES SOMATIQUES', 36, 36);

  doc.setTextColor(15, 23, 42);
  doc.rect(188, 24, 260, 18);
  doc.setFont('helvetica', 'normal');
  doc.text('Sommaire du troupeau — RPT50140', 240, 36);

  doc.setFontSize(8.5);
  doc.text(`${profile.name} · ${profile.managerName}`, 28, 56);
  doc.text(`Troupeau : ${lactanet.herdNumber}`, 280, 56);
  doc.text(`Date du test : ${lactanet.testDateLabel}`, 450, 56);

  autoTable(doc, {
    startY: 70,
    margin: { left: 28, right: 310 },
    theme: 'grid',
    head: [['Date du test', 'PL moyen', 'CCS (000)', 'Vaches > PL 4', '% > PL 4']],
    body: lactanet.summary12Months.map((r) => [
      r.testDate,
      r.avgPl.toFixed(1),
      String(r.avgCcs),
      String(r.cowsOverPl4),
      `${r.pctOverPl4} %`,
    ]),
    styles: { fontSize: 7.5, cellPadding: 3, halign: 'center', lineColor: [29, 78, 216] },
    headStyles: { fillColor: [29, 78, 216], textColor: [255, 255, 255], fontStyle: 'bold' },
  });

  const m = lactanet.profileMatrix;
  autoTable(doc, {
    startY: 70,
    margin: { left: 500, right: 28 },
    theme: 'grid',
    head: [['Profil (PL / Vaches)', '1re lact', '2e lact', '3e+ lact', 'Total']],
    body: [
      ['Début (<100 JEL)', ...m.early.map((c) => `${c.avgPl.toFixed(1)} (${c.cowCount})`)],
      ['Milieu (100-200)', ...m.mid.map((c) => `${c.avgPl.toFixed(1)} (${c.cowCount})`)],
      ['Fin (>200 JEL)', ...m.late.map((c) => `${c.avgPl.toFixed(1)} (${c.cowCount})`)],
      ['Total troupeau', ...m.total.map((c) => `${c.avgPl.toFixed(1)} (${c.cowCount})`)],
    ],
    styles: { fontSize: 7.5, cellPadding: 4, halign: 'center', lineColor: [29, 78, 216] },
    headStyles: { fillColor: [29, 78, 216], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { halign: 'left', fontStyle: 'bold' } },
  });

  doc.save(`Lactanet_RPT50140_${safeFile(profile.name)}.pdf`);
}

export function exportDairyFinancialsPdf(dossier: GeneratedDairyDossier): void {
  const { profile, financials } = dossier;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'letter' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(profile.name.toUpperCase(), 36, 36);
  doc.setFontSize(9.5);
  doc.setTextColor(30, 58, 95);
  doc.text(`ÉTATS FINANCIERS AGRICOLES — Exercice terminé le ${financials.fiscalYearEnd}`, 36, 52);
  doc.setTextColor(15, 23, 42);

  // Page 1: Résultats & Avoir
  autoTable(doc, {
    startY: 66,
    margin: { left: 36, right: 36 },
    theme: 'grid',
    head: [['État des résultats', 'Montant ($)', '$/vache', '$/hl']],
    body: [
      ...financials.incomeStatement.revenues.map((r) => [
        r.label,
        fmtMoney(r.amount),
        fmtMoney(r.perCow ?? 0),
        fmtMoney(r.perHl ?? 0),
      ]),
      ['TOTAL DES REVENUS', fmtMoney(financials.incomeStatement.totalRevenues), '', ''],
      ...financials.incomeStatement.expenses.map((e) => [
        e.label,
        fmtMoney(e.amount),
        fmtMoney(e.perCow ?? 0),
        fmtMoney(e.perHl ?? 0),
      ]),
      ['Amortissement (Annexe D)', fmtMoney(financials.incomeStatement.amortization), '', ''],
      ['BÉNÉFICE NET DE L’EXERCICE', fmtMoney(financials.incomeStatement.netIncome), '', ''],
    ],
    styles: { fontSize: 7.8, cellPadding: 3, halign: 'right' },
    headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { halign: 'left' } },
  });

  const resEndY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 14;
  autoTable(doc, {
    startY: resEndY,
    margin: { left: 36, right: 36 },
    theme: 'grid',
    head: [['État de l’avoir des propriétaires', 'Montant ($)']],
    body: [
      ['Avoir au début de l’exercice', fmtMoney(financials.equityStatement.openingEquity)],
      ['Plus : Bénéfice net', fmtMoney(financials.equityStatement.netIncome)],
      ['Moins : Prélèvements', `-${fmtMoney(financials.equityStatement.ownerDrawings)}`],
      ['AVOIR À LA FIN DE L’EXERCICE', fmtMoney(financials.equityStatement.closingEquity)],
    ],
    styles: { fontSize: 8, cellPadding: 3.5, halign: 'right' },
    headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { halign: 'left' } },
  });

  // Page 2: Bilan & Flux de trésorerie
  doc.addPage();
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`${profile.name.toUpperCase()} — BILAN ET FLUX DE TRÉSORERIE`, 36, 36);

  autoTable(doc, {
    startY: 50,
    margin: { left: 36, right: 36 },
    theme: 'grid',
    head: [['Bilan au 31 décembre 2026', 'Montant ($)']],
    body: [
      ...financials.balanceSheet.currentAssets.map((a) => [a.label, fmtMoney(a.amount)]),
      ['Total actif à court terme', fmtMoney(financials.balanceSheet.totalCurrentAssets)],
      ...financials.balanceSheet.longTermAssets.map((a) => [a.label, fmtMoney(a.amount)]),
      ['TOTAL DE L’ACTIF', fmtMoney(financials.balanceSheet.totalAssets)],
      ...financials.balanceSheet.currentLiabilities.map((l) => [l.label, fmtMoney(l.amount)]),
      ...financials.balanceSheet.longTermLiabilities.map((l) => [l.label, fmtMoney(l.amount)]),
      ['Total du passif', fmtMoney(financials.balanceSheet.totalLiabilities)],
      ['Avoir des propriétaires', fmtMoney(financials.balanceSheet.ownerEquity)],
      ['TOTAL PASSIF ET AVOIR', fmtMoney(financials.balanceSheet.totalLiabilitiesAndEquity)],
    ],
    styles: { fontSize: 8, cellPadding: 3, halign: 'right' },
    headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { halign: 'left' } },
  });

  const bilEndY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 14;
  const cf = financials.cashFlowStatement;
  autoTable(doc, {
    startY: bilEndY,
    margin: { left: 36, right: 36 },
    theme: 'grid',
    head: [['État des flux de trésorerie', 'Montant ($)']],
    body: [
      ['Flux liés aux activités d’exploitation', fmtMoney(cf.cashFromOperations)],
      ['Flux liés aux activités d’investissement', fmtMoney(cf.cashFromInvesting)],
      ['Flux liés aux activités de financement', fmtMoney(cf.cashFromFinancing)],
      ['Variation nette de l’encaisse', fmtMoney(cf.netCashChange)],
      ['Encaisse au début', fmtMoney(cf.openingCash)],
      ['ENCAISSE À LA FIN', fmtMoney(cf.closingCash)],
    ],
    styles: { fontSize: 8, cellPadding: 3, halign: 'right' },
    headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { halign: 'left' } },
  });

  doc.addPage();
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`${profile.name.toUpperCase()} — ANNEXES A À E ET NOTES`, 36, 36);

  autoTable(doc, {
    startY: 50,
    margin: { left: 36, right: 36 },
    theme: 'grid',
    head: [['Annexe A — Revenus agricoles', 'Quantité', 'Prix unitaire', 'Total ($)']],
    body: financials.annexA.map((a) => [a.label, a.quantity, a.unitPrice, fmtMoney(a.total)]),
    styles: { fontSize: 7.5, cellPadding: 2.5, halign: 'right' },
    headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { halign: 'left' } },
  });

  const axAEndY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
  autoTable(doc, {
    startY: axAEndY,
    margin: { left: 36, right: 36 },
    theme: 'grid',
    head: [['Annexe C — Stocks et cheptel', 'Catégorie', 'Qté', 'Valeur unitaire', 'Total ($)']],
    body: financials.annexC.map((c) => [
      c.item,
      c.category,
      `${fmtNum(c.quantity)} ${c.unit}`,
      fmtMoney(c.unitValue),
      fmtMoney(c.totalValue),
    ]),
    styles: { fontSize: 7.5, cellPadding: 2.5, halign: 'right' },
    headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { halign: 'left' }, 1: { halign: 'left' } },
  });

  const axCEndY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
  autoTable(doc, {
    startY: axCEndY,
    margin: { left: 36, right: 36 },
    theme: 'grid',
    head: [['Annexe D — Immobilisations', 'Coût fin', 'Amort. annuel', 'VNC fin', 'Taux']],
    body: financials.annexD.map((d) => [
      d.assetClass,
      fmtMoney(d.closingCost),
      fmtMoney(d.annualAmort),
      fmtMoney(d.netBookValue),
      d.rate,
    ]),
    styles: { fontSize: 7.5, cellPadding: 2.5, halign: 'right' },
    headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { halign: 'left' } },
  });

  const axDEndY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
  autoTable(doc, {
    startY: axDEndY,
    margin: { left: 36, right: 36 },
    theme: 'grid',
    head: [['Annexe E — Emprunts', 'Prêteur', 'Taux', 'Capital payé', 'Solde fin ($)']],
    body: financials.annexE.map((e) => [
      e.purpose,
      e.lender,
      `${(e.rate * 100).toFixed(2)} %`,
      fmtMoney(e.principalPaid),
      fmtMoney(e.closingBalance),
    ]),
    styles: { fontSize: 7.5, cellPadding: 2.5, halign: 'right' },
    headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { halign: 'left' }, 1: { halign: 'left' } },
  });

  const axEEndY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
  autoTable(doc, {
    startY: axEEndY,
    margin: { left: 36, right: 36 },
    theme: 'grid',
    head: [['Notes complémentaires', 'Détails']],
    body: financials.notes.map((n) => [n.title, n.content]),
    styles: { fontSize: 7.5, cellPadding: 3, halign: 'left' },
    headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 140 } },
  });

  doc.save(`Etats_Financiers_${safeFile(profile.name)}.pdf`);
}

export function exportPaefPdf(dossier: GeneratedDairyDossier): void {
  const { profile, paef } = dossier;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'letter' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`PAEF — ${profile.name.toUpperCase()}`, 36, 36);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(
    `Cheptel : ${paef.animalUnits} UA · Fumier produit : ${fmtNum(paef.annualManureVolumeM3)} m³/an · Satisfaction P2O5 : ${paef.phosphorusSatisfactionPct} %`,
    36,
    52
  );

  autoTable(doc, {
    startY: 68,
    margin: { left: 36, right: 36 },
    theme: 'grid',
    head: [['Parcelle', 'Culture', 'ha', 'Rend. (t/ha)', 'Fumier (m³/ha)', 'N minéral', 'P2O5 minéral', 'Bilan P2O5']],
    body: paef.parcels.map((p) => [
      p.parcelId,
      p.crop,
      p.hectares.toFixed(1),
      p.yieldPerHaTonne.toFixed(1),
      p.manureAppliedM3Ha.toFixed(1),
      p.mineralNNeededKgHa.toFixed(1),
      p.mineralP2o5NeededKgHa.toFixed(1),
      p.p2o5BalanceKgHa.toFixed(1),
    ]),
    styles: { fontSize: 8, cellPadding: 3, halign: 'right' },
    headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { halign: 'left' }, 1: { halign: 'left' } },
  });

  doc.save(`PAEF_${safeFile(profile.name)}.pdf`);
}

export function exportSwinePdf(dossier: SwineBudgetDossier): void {
  const { profile, feedStages, crops, financials } = dossier;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'letter' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`BUDGET PORCIN NAISSEUR-FINISSEUR — ${profile.name.toUpperCase()}`, 36, 36);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(
    `${profile.sowsCount} truies · ${fmtNum(dossier.totalHogsSoldYear)} porcs vendus/an · Lisier : ${fmtNum(dossier.slurryProducedM3)} m³`,
    36,
    52
  );

  autoTable(doc, {
    startY: 66,
    margin: { left: 36, right: 36 },
    theme: 'grid',
    head: [['Alimentation par stade', 'Animaux', 'Total (t)', '% Maïs ferme', 'Coût ($)']],
    body: feedStages.map((s) => [
      s.stage,
      fmtNum(s.animalsFedYear),
      s.totalTonnes.toFixed(1),
      `${s.homeGrownCornPct} %`,
      fmtMoney(s.totalFeedCost),
    ]),
    styles: { fontSize: 8, cellPadding: 3, halign: 'right' },
    headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { halign: 'left' } },
  });

  const y1 = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 12;
  autoTable(doc, {
    startY: y1,
    margin: { left: 36, right: 36 },
    theme: 'grid',
    head: [['Culture', 'ha', 'Récolte (t)', 'Autocons. (t)', 'Vendu (t)', 'Lisier (m³)']],
    body: crops.map((c) => [
      c.crop,
      String(c.hectares),
      c.productionTonne.toFixed(1),
      c.usedOnFarmTonne.toFixed(1),
      c.soldTonne.toFixed(1),
      c.slurryAppliedM3.toFixed(0),
    ]),
    styles: { fontSize: 8, cellPadding: 3, halign: 'right' },
    headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { halign: 'left' } },
  });

  const y2 = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 12;
  autoTable(doc, {
    startY: y2,
    margin: { left: 36, right: 36 },
    theme: 'grid',
    head: [['Sommaire financier budgété', 'Montant ($)']],
    body: [
      ['Total des revenus', fmtMoney(financials.incomeStatement.totalRevenues)],
      ['Total des charges (avec amortissement)', fmtMoney(financials.incomeStatement.totalExpenses)],
      ['BÉNÉFICE NET BUDGÉTÉ', fmtMoney(financials.incomeStatement.netIncome)],
      ['Total de l’actif au Bilan', fmtMoney(financials.balanceSheet.totalAssets)],
      ['Avoir des propriétaires', fmtMoney(financials.balanceSheet.ownerEquity)],
    ],
    styles: { fontSize: 8, cellPadding: 3, halign: 'right' },
    headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { halign: 'left' } },
  });

  doc.save(`Budget_Porcin_${safeFile(profile.name)}.pdf`);
}
