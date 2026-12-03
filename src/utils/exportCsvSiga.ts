import { GeneratedDairyDossier } from '../types/farm';

function downloadCsv(filename: string, rows: (string | number)[][]) {
  const escape = (v: string | number): string => {
    const str = String(v ?? '');
    if (str.includes(';') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent = '\uFEFF' + rows.map((row) => row.map(escape).join(';')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportSigaAccountsCsv(dossier: GeneratedDairyDossier) {
  const safeName = dossier.profile.name.replace(/[^a-zA-Z0-9_-]/g, '_');
  const rows: (string | number)[][] = [
    ['CodeCompte', 'NomCompte', 'Categorie', 'SensNormal', 'CodeTaxe', 'SoldeOuverture', 'DebitAnnuel', 'CreditAnnuel', 'SoldeFermeture'],
    ...dossier.sigaAccounts.map((acc) => [
      acc.code,
      acc.name,
      acc.category,
      acc.normalSide,
      acc.taxCode,
      acc.openingBalance.toFixed(2),
      acc.annualDebit.toFixed(2),
      acc.annualCredit.toFixed(2),
      acc.closingBalance.toFixed(2),
    ]),
  ];
  downloadCsv(`SIGA_PlanComptable_Soldes_${safeName}.csv`, rows);
}

export function exportSigaJournalCsv(dossier: GeneratedDairyDossier) {
  const safeName = dossier.profile.name.replace(/[^a-zA-Z0-9_-]/g, '_');
  const rows: (string | number)[][] = [
    ['ID', 'Date', 'Reference', 'Description', 'CodeCompte', 'NomCompte', 'Debit', 'Credit', 'TPS', 'TVQ', 'Quantite'],
    ...dossier.sigaJournal.map((j) => [
      j.id,
      j.date,
      j.reference,
      j.description,
      j.accountCode,
      j.accountName,
      j.debit.toFixed(2),
      j.credit.toFixed(2),
      j.tps.toFixed(2),
      j.tvq.toFixed(2),
      j.quantity ?? '',
    ]),
  ];
  downloadCsv(`SIGA_JournalTransactions_${safeName}.csv`, rows);
}
