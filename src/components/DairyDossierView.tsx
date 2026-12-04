import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Download, FileDown, FileSpreadsheet, AlertTriangle } from 'lucide-react';
import { DairyFarmProfile, GeneratedDairyDossier } from '../types/farm';
import { getFarmFamilyContext } from '../data/farmContexts';
import { FarmContextView } from './FarmContextView';
import { PlqLactanetReports } from './PlqLactanetReports';
import { exportDairyWorkbook } from '../utils/exportExcel';
import { exportSigaAccountsCsv, exportSigaJournalCsv } from '../utils/exportCsvSiga';
import { exportDairyFinancialsPdf, exportPaefPdf } from '../utils/exportPdf';

interface DairyDossierViewProps {
  dossiers: GeneratedDairyDossier[];
  activeDossier: GeneratedDairyDossier;
  onSelectFarm: (farmId: string) => void;
  onUpdateFarm: (updated: DairyFarmProfile) => void;
}

const fmtCur = (n: number) =>
  n.toLocaleString('fr-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' $';

export const DairyDossierView: React.FC<DairyDossierViewProps> = ({
  dossiers,
  activeDossier,
  onSelectFarm,
  onUpdateFarm,
}) => {
  const [deliverableTab, setDeliverableTab] = useState<'plq' | 'finances' | 'siga' | 'paef' | 'audit' | 'context'>('plq');
  const [finSubTab, setFinSubTab] = useState<'res' | 'bil' | 'annexes' | 'notes'>('res');
  const [exportingXlsx, setExportingXlsx] = useState(false);

  const { profile, financials, sigaAccounts, sigaJournal, paef, crossChecks } = activeDossier;
  const familyContext = getFarmFamilyContext(profile);

  const handleDownloadXlsx = async () => {
    setExportingXlsx(true);
    try {
      await exportDairyWorkbook(activeDossier);
    } finally {
      setExportingXlsx(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Farm Selector + Deliverable Exports Header */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label htmlFor="farm-select" className="block text-[11px] font-medium text-slate-500">
              Dossier actif
            </label>
            <select
              id="farm-select"
              value={profile.id}
              onChange={(e) => onSelectFarm(e.target.value)}
              className="mt-0.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 focus:border-blue-700 focus:outline-none"
            >
              {dossiers.map((d) => (
                <option key={d.profile.id} value={d.profile.id}>
                  {d.profile.isReference ? 'Réf. — ' : `#${String(d.profile.rank).padStart(2, '0')} — `}
                  {d.profile.name} ({d.profile.region})
                </option>
              ))}
            </select>
          </div>

          <div className="border-l border-slate-200 pl-3 text-xs text-slate-600">
            <div>
              {profile.cowsMilking} vaches · {profile.quotaKgMgPerDay.toFixed(2)} kg MG/j · {paef.totalHectares} ha
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 font-medium text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>
                {crossChecks.filter((c) => c.isBalanced).length}/{crossChecks.length} soldes croisés équilibrés
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDeliverableTab('context')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              deliverableTab === 'context'
                ? 'border-emerald-800 bg-emerald-800 text-white'
                : 'border-emerald-700/35 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Fiche famille
          </button>
          <button
            type="button"
            disabled={exportingXlsx}
            onClick={handleDownloadXlsx}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#162d4a] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            {exportingXlsx ? 'Génération...' : 'Excel .xlsx (formules)'}
          </button>
          <button
            type="button"
            onClick={() => exportSigaAccountsCsv(activeDossier)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            CSV Plan SIGA
          </button>
          <button
            type="button"
            onClick={() => exportSigaJournalCsv(activeDossier)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            CSV Journal SIGA
          </button>
        </div>
      </div>

      {/* 6 Deliverable Tabs */}
      <div className="no-print flex flex-wrap items-center gap-1 border-b border-slate-200">
        {(
          [
            { id: 'plq', label: '1. Dossier PLQ & Lactanet' },
            { id: 'finances', label: '2. États financiers & Annexes A–E' },
            { id: 'siga', label: '3. Comptabilité SIGA' },
            { id: 'paef', label: '4. PAEF (Fumier & Cultures)' },
            { id: 'audit', label: '5. Paramètres & Soldes croisés' },
            { id: 'context', label: '6. Contexte & Fiche famille' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setDeliverableTab(t.id)}
            className={`border-b-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              deliverableTab === t.id
                ? 'border-[#1E3A5F] text-[#1E3A5F]'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: PLQ & LACTANET */}
      {deliverableTab === 'plq' && <PlqLactanetReports dossier={activeDossier} />}

      {/* TAB 2: ÉTATS FINANCIERS & ANNEXES A-E */}
      {deliverableTab === 'finances' && (
        <div className="space-y-4">
          <div className="no-print flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {[
                { id: 'res', label: 'Résultats & Avoir' },
                { id: 'bil', label: 'Bilan & Flux de trésorerie' },
                { id: 'annexes', label: 'Annexes A à E' },
                { id: 'notes', label: 'Notes complémentaires' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setFinSubTab(s.id as typeof finSubTab)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                    finSubTab === s.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => exportDairyFinancialsPdf(activeDossier)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
            >
              <FileDown className="h-3.5 w-3.5" />
              Télécharger les états financiers (PDF)
            </button>
          </div>

          {finSubTab === 'res' && (
            <div className="print-only-full grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="rounded-lg border border-slate-200 bg-white p-5 lg:col-span-8">
                <div className="border-b border-slate-800 pb-2">
                  <div className="text-sm font-bold uppercase text-slate-900">{profile.name}</div>
                  <div className="text-xs font-semibold text-[#1E3A5F]">
                    ÉTAT DES RÉSULTATS — Exercice terminé le {financials.fiscalYearEnd}
                  </div>
                </div>
                <table className="mt-3 w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-300 text-slate-500">
                      <th className="py-1.5 text-left">Poste</th>
                      <th className="py-1.5 text-right">Montant</th>
                      <th className="py-1.5 text-right">$/vache</th>
                      <th className="py-1.5 text-right">$/hl</th>
                      <th className="py-1.5 text-right">Réf.</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr className="bg-slate-50 font-semibold text-slate-700">
                      <td colSpan={5} className="px-1 py-1">Revenus d’exploitation</td>
                    </tr>
                    {financials.incomeStatement.revenues.map((r) => (
                      <tr key={r.code}>
                        <td className="py-1.5 text-slate-800">{r.label}</td>
                        <td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(r.amount)}</td>
                        <td className="py-1.5 text-right font-mono tabular-nums text-slate-600">{fmtCur(r.perCow ?? 0)}</td>
                        <td className="py-1.5 text-right font-mono tabular-nums text-slate-600">{fmtCur(r.perHl ?? 0)}</td>
                        <td className="py-1.5 text-right text-slate-500">{r.annexRef}</td>
                      </tr>
                    ))}
                    <tr className="border-t border-slate-400 font-bold text-slate-900">
                      <td className="py-2">TOTAL DES REVENUS</td>
                      <td className="py-2 text-right font-mono tabular-nums">{fmtCur(financials.incomeStatement.totalRevenues)}</td>
                      <td colSpan={3}></td>
                    </tr>

                    <tr className="bg-slate-50 font-semibold text-slate-700">
                      <td colSpan={5} className="px-1 py-1">Charges d’exploitation</td>
                    </tr>
                    {financials.incomeStatement.expenses.map((e) => (
                      <tr key={e.code}>
                        <td className="py-1.5 text-slate-800">{e.label}</td>
                        <td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(e.amount)}</td>
                        <td className="py-1.5 text-right font-mono tabular-nums text-slate-600">{fmtCur(e.perCow ?? 0)}</td>
                        <td className="py-1.5 text-right font-mono tabular-nums text-slate-600">{fmtCur(e.perHl ?? 0)}</td>
                        <td className="py-1.5 text-right text-slate-500">{e.annexRef}</td>
                      </tr>
                    ))}
                    <tr className="border-t border-slate-300 font-semibold">
                      <td className="py-1.5">Charges avant amortissement</td>
                      <td className="py-1.5 text-right font-mono tabular-nums">
                        {fmtCur(financials.incomeStatement.totalExpensesBeforeAmort)}
                      </td>
                      <td colSpan={3}></td>
                    </tr>
                    <tr>
                      <td className="py-1.5 text-slate-800">Amortissement des immobilisations</td>
                      <td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(financials.incomeStatement.amortization)}</td>
                      <td colSpan={2}></td>
                      <td className="py-1.5 text-right text-slate-500">Annexe D</td>
                    </tr>
                    <tr className="border-t-2 border-slate-900 bg-slate-50 text-sm font-bold">
                      <td className="py-2.5 text-slate-900">BÉNÉFICE NET DE L’EXERCICE</td>
                      <td
                        className={`py-2.5 text-right font-mono tabular-nums ${
                          financials.incomeStatement.netIncome >= 0 ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {fmtCur(financials.incomeStatement.netIncome)}
                      </td>
                      <td colSpan={3}></td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-5 lg:col-span-4">
                <div className="border-b border-slate-800 pb-2">
                  <div className="text-sm font-bold uppercase text-slate-900">{profile.name}</div>
                  <div className="text-xs font-semibold text-[#1E3A5F]">ÉTAT DE L’AVOIR DES PROPRIÉTAIRES</div>
                </div>
                <table className="mt-4 w-full text-xs">
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-2 text-slate-700">Avoir au début de l’exercice</td>
                      <td className="py-2 text-right font-mono tabular-nums">{fmtCur(financials.equityStatement.openingEquity)}</td>
                    </tr>
                    <tr>
                      <td className="py-2 text-slate-700">Plus : Bénéfice net de l’exercice</td>
                      <td className="py-2 text-right font-mono tabular-nums text-emerald-700">
                        {fmtCur(financials.equityStatement.netIncome)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 text-slate-700">Moins : Prélèvements des propriétaires</td>
                      <td className="py-2 text-right font-mono tabular-nums text-red-700">
                        -{fmtCur(financials.equityStatement.ownerDrawings)}
                      </td>
                    </tr>
                    <tr className="border-t-2 border-slate-900 bg-slate-50 font-bold">
                      <td className="py-2.5">AVOIR À LA FIN DE L’EXERCICE</td>
                      <td className="py-2.5 text-right font-mono tabular-nums">{fmtCur(financials.equityStatement.closingEquity)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {finSubTab === 'bil' && (
            <div className="print-only-full grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="rounded-lg border border-slate-200 bg-white p-5 lg:col-span-7">
                <div className="border-b border-slate-800 pb-2">
                  <div className="text-sm font-bold uppercase text-slate-900">{profile.name}</div>
                  <div className="text-xs font-semibold text-[#1E3A5F]">BILAN — Au {financials.fiscalYearEnd}</div>
                </div>
                <table className="mt-3 w-full text-xs">
                  <tbody className="divide-y divide-slate-100">
                    <tr className="bg-slate-50 font-bold"><td colSpan={3} className="px-1 py-1">ACTIF À COURT TERME</td></tr>
                    {financials.balanceSheet.currentAssets.map((a) => (
                      <tr key={a.code}>
                        <td className="py-1.5">{a.label}</td>
                        <td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(a.amount)}</td>
                        <td className="py-1.5 text-right text-slate-500">{a.annexRef ?? ''}</td>
                      </tr>
                    ))}
                    <tr className="font-semibold"><td className="py-1.5">Total actif à court terme</td><td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(financials.balanceSheet.totalCurrentAssets)}</td><td></td></tr>

                    <tr className="bg-slate-50 font-bold"><td colSpan={3} className="px-1 py-1">ACTIF À LONG TERME</td></tr>
                    {financials.balanceSheet.longTermAssets.map((a) => (
                      <tr key={a.code}>
                        <td className="py-1.5">{a.label}</td>
                        <td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(a.amount)}</td>
                        <td className="py-1.5 text-right text-slate-500">{a.annexRef ?? ''}</td>
                      </tr>
                    ))}
                    <tr className="font-semibold"><td className="py-1.5">Total actif à long terme</td><td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(financials.balanceSheet.totalLongTermAssets)}</td><td></td></tr>
                    <tr className="border-y-2 border-slate-900 bg-slate-100 font-bold">
                      <td className="py-2">TOTAL DE L’ACTIF</td>
                      <td className="py-2 text-right font-mono tabular-nums">{fmtCur(financials.balanceSheet.totalAssets)}</td>
                      <td></td>
                    </tr>

                    <tr className="bg-slate-50 font-bold"><td colSpan={3} className="px-1 py-1">PASSIF À COURT &amp; LONG TERME</td></tr>
                    {financials.balanceSheet.currentLiabilities.map((l) => (
                      <tr key={l.code}>
                        <td className="py-1.5">{l.label}</td>
                        <td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(l.amount)}</td>
                        <td className="py-1.5 text-right text-slate-500">{l.annexRef ?? ''}</td>
                      </tr>
                    ))}
                    {financials.balanceSheet.longTermLiabilities.map((l) => (
                      <tr key={l.code}>
                        <td className="py-1.5">{l.label}</td>
                        <td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(l.amount)}</td>
                        <td className="py-1.5 text-right text-slate-500">{l.annexRef ?? ''}</td>
                      </tr>
                    ))}
                    <tr className="font-semibold"><td className="py-1.5">Total du passif</td><td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(financials.balanceSheet.totalLiabilities)}</td><td></td></tr>
                    <tr><td className="py-1.5 font-semibold">Avoir des propriétaires</td><td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(financials.balanceSheet.ownerEquity)}</td><td className="text-right text-slate-500">Avoir</td></tr>
                    <tr className="border-y-2 border-slate-900 bg-slate-100 font-bold">
                      <td className="py-2">TOTAL PASSIF ET AVOIR</td>
                      <td className="py-2 text-right font-mono tabular-nums">{fmtCur(financials.balanceSheet.totalLiabilitiesAndEquity)}</td>
                      <td></td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-5 lg:col-span-5">
                <div className="border-b border-slate-800 pb-2">
                  <div className="text-sm font-bold uppercase text-slate-900">{profile.name}</div>
                  <div className="text-xs font-semibold text-[#1E3A5F]">FLUX DE TRÉSORERIE</div>
                </div>
                <table className="mt-3 w-full text-xs">
                  <tbody className="divide-y divide-slate-100">
                    <tr><td className="py-1.5">Bénéfice net</td><td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(financials.cashFlowStatement.operatingNetIncome)}</td></tr>
                    <tr><td className="py-1.5">Plus : Amortissement</td><td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(financials.cashFlowStatement.addBackAmortization)}</td></tr>
                    <tr><td className="py-1.5">Variation fonds de roulement</td><td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(financials.cashFlowStatement.workingCapitalChange)}</td></tr>
                    <tr className="bg-slate-50 font-semibold"><td className="py-1.5">Flux liés à l’exploitation</td><td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(financials.cashFlowStatement.cashFromOperations)}</td></tr>
                    <tr><td className="py-1.5">Acquisitions d’immobilisations</td><td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(financials.cashFlowStatement.cashFromInvesting)}</td></tr>
                    <tr><td className="py-1.5">Remboursement capital emprunts</td><td className="py-1.5 text-right font-mono tabular-nums">-{fmtCur(financials.cashFlowStatement.debtPrincipalRepaid)}</td></tr>
                    <tr><td className="py-1.5">Prélèvements des propriétaires</td><td className="py-1.5 text-right font-mono tabular-nums">-{fmtCur(financials.cashFlowStatement.ownerDrawings)}</td></tr>
                    <tr className="bg-slate-50 font-semibold"><td className="py-1.5">Variation nette de l’encaisse</td><td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(financials.cashFlowStatement.netCashChange)}</td></tr>
                    <tr><td className="py-1.5">Encaisse au début</td><td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(financials.cashFlowStatement.openingCash)}</td></tr>
                    <tr className="border-t-2 border-slate-900 bg-slate-100 font-bold"><td className="py-2">Encaisse à la fin</td><td className="py-2 text-right font-mono tabular-nums">{fmtCur(financials.cashFlowStatement.closingCash)}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {finSubTab === 'annexes' && (
            <div className="print-only-full space-y-5">
              {/* Annexe A */}
              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <h4 className="border-b border-slate-800 pb-1 text-xs font-bold uppercase text-[#1E3A5F]">
                  Annexe A — Détail des revenus d’exploitation
                </h4>
                <table className="mt-2 w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-300 text-slate-500">
                      <th className="py-1 text-left">Poste</th>
                      <th className="py-1 text-right">Quantité</th>
                      <th className="py-1 text-right">Prix unitaire</th>
                      <th className="py-1 text-right">Montant</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {financials.annexA.map((a) => (
                      <tr key={a.label}>
                        <td className="py-1.5">{a.label}</td>
                        <td className="py-1.5 text-right font-mono tabular-nums">{a.quantity}</td>
                        <td className="py-1.5 text-right font-mono tabular-nums">{a.unitPrice}</td>
                        <td className="py-1.5 text-right font-mono font-semibold tabular-nums">{fmtCur(a.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Annexe B */}
              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <h4 className="border-b border-slate-800 pb-1 text-xs font-bold uppercase text-[#1E3A5F]">
                  Annexe B — Charges d’exploitation détaillées
                </h4>
                <div className="mt-2 space-y-3 text-xs">
                  {financials.annexB.map((grp) => (
                    <div key={grp.category}>
                      <div className="bg-slate-50 px-2 py-1 font-semibold text-slate-800">{grp.category}</div>
                      <table className="w-full">
                        <tbody className="divide-y divide-slate-100">
                          {grp.items.map((item) => (
                            <tr key={item.label}>
                              <td className="py-1 text-slate-700">{item.label}</td>
                              <td className="py-1 text-right font-mono tabular-nums text-slate-500">{fmtCur(item.perCow)}/vache</td>
                              <td className="py-1 text-right font-mono tabular-nums text-slate-500">{fmtCur(item.perHl)}/hl</td>
                              <td className="w-36 py-1 text-right font-mono tabular-nums">{fmtCur(item.amount)}</td>
                            </tr>
                          ))}
                          <tr className="font-semibold">
                            <td colSpan={3} className="py-1 text-right">Sous-total</td>
                            <td className="py-1 text-right font-mono tabular-nums">{fmtCur(grp.subtotal)}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  ))}
                </div>
              </div>

              {/* Annexe C, D, E */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <div className="rounded-lg border border-slate-200 bg-white p-5">
                  <h4 className="border-b border-slate-800 pb-1 text-xs font-bold uppercase text-[#1E3A5F]">
                    Annexe C — Cheptel &amp; Inventaires végétaux
                  </h4>
                  <table className="mt-2 w-full text-xs">
                    <tbody className="divide-y divide-slate-100">
                      {financials.annexC.map((c) => (
                        <tr key={c.item}>
                          <td className="py-1.5">{c.item}</td>
                          <td className="py-1.5 text-right font-mono tabular-nums">{c.quantity} {c.unit}</td>
                          <td className="py-1.5 text-right font-mono font-semibold tabular-nums">{fmtCur(c.totalValue)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-5">
                  <h4 className="border-b border-slate-800 pb-1 text-xs font-bold uppercase text-[#1E3A5F]">
                    Annexe D — Immobilisations &amp; Amortissement
                  </h4>
                  <table className="mt-2 w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-300 text-slate-500">
                        <th className="py-1 text-left">Catégorie</th>
                        <th className="py-1 text-right">Amort.</th>
                        <th className="py-1 text-right">Valeur nette</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {financials.annexD.map((d) => (
                        <tr key={d.assetClass}>
                          <td className="py-1.5">{d.assetClass} ({d.rate})</td>
                          <td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(d.annualAmort)}</td>
                          <td className="py-1.5 text-right font-mono font-semibold tabular-nums">{fmtCur(d.netBookValue)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <h4 className="border-b border-slate-800 pb-1 text-xs font-bold uppercase text-[#1E3A5F]">
                  Annexe E — Emprunts et service de la dette
                </h4>
                <table className="mt-2 w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-300 text-slate-500">
                      <th className="py-1 text-left">Prêteur / Objet</th>
                      <th className="py-1 text-right">Taux</th>
                      <th className="py-1 text-right">Capital payé</th>
                      <th className="py-1 text-right">Intérêts</th>
                      <th className="py-1 text-right">Solde fin</th>
                      <th className="py-1 text-right">Portion CT</th>
                      <th className="py-1 text-right">Portion LT</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {financials.annexE.map((e) => (
                      <tr key={e.purpose}>
                        <td className="py-1.5">{e.lender} — {e.purpose}</td>
                        <td className="py-1.5 text-right font-mono tabular-nums">{e.rate.toFixed(2)} %</td>
                        <td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(e.principalPaid)}</td>
                        <td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(e.interestPaid)}</td>
                        <td className="py-1.5 text-right font-mono font-semibold tabular-nums">{fmtCur(e.closingBalance)}</td>
                        <td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(e.currentPortion)}</td>
                        <td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(e.longTermPortion)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {finSubTab === 'notes' && (
            <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
              <div className="border-b border-slate-800 pb-2 text-sm font-bold text-[#1E3A5F]">
                NOTES COMPLÉMENTAIRES AUX ÉTATS FINANCIERS — {profile.name}
              </div>
              {financials.notes.map((n) => (
                <div key={n.title} className="space-y-1">
                  <div className="text-xs font-bold text-slate-900">{n.title}</div>
                  <p className="text-xs leading-relaxed text-slate-700">{n.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: COMPTABILITÉ SIGA */}
      {deliverableTab === 'siga' && (
        <div className="space-y-5">
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Plan comptable et balance de vérification SIGA</h3>
                <p className="text-xs text-slate-500">Structure calquée sur la copie de référence Ferme Maskita (.evobak)</p>
              </div>
              <button
                type="button"
                onClick={() => exportSigaAccountsCsv(activeDossier)}
                className="inline-flex items-center gap-1.5 rounded border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" />
                Exporter CSV Plan SIGA
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-300 bg-slate-50 text-slate-600">
                    <th className="px-2 py-2 text-left">Code</th>
                    <th className="px-2 py-2 text-left">Nom du compte SIGA</th>
                    <th className="px-2 py-2 text-left">Catégorie</th>
                    <th className="px-2 py-2 text-left">Taxe</th>
                    <th className="px-2 py-2 text-right">Ouverture</th>
                    <th className="px-2 py-2 text-right">Débit annuel</th>
                    <th className="px-2 py-2 text-right">Crédit annuel</th>
                    <th className="px-2 py-2 text-right">Solde fermeture</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sigaAccounts.map((acc) => (
                    <tr key={acc.code} className="hover:bg-slate-50">
                      <td className="px-2 py-1.5 font-mono font-semibold text-slate-900">{acc.code}</td>
                      <td className="px-2 py-1.5 text-slate-800">{acc.name}</td>
                      <td className="px-2 py-1.5 text-slate-600">{acc.category}</td>
                      <td className="px-2 py-1.5 text-slate-500">{acc.taxCode}</td>
                      <td className="px-2 py-1.5 text-right font-mono tabular-nums">{fmtCur(acc.openingBalance)}</td>
                      <td className="px-2 py-1.5 text-right font-mono tabular-nums">{fmtCur(acc.annualDebit)}</td>
                      <td className="px-2 py-1.5 text-right font-mono tabular-nums">{fmtCur(acc.annualCredit)}</td>
                      <td className="px-2 py-1.5 text-right font-mono font-semibold tabular-nums">{fmtCur(acc.closingBalance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">Journal des écritures à saisir dans SIGA</h3>
              <button
                type="button"
                onClick={() => exportSigaJournalCsv(activeDossier)}
                className="inline-flex items-center gap-1.5 rounded border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" />
                Exporter CSV Journal
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-300 bg-slate-50 text-slate-600">
                    <th className="px-2 py-2 text-left">Date</th>
                    <th className="px-2 py-2 text-left">Réf.</th>
                    <th className="px-2 py-2 text-left">Compte</th>
                    <th className="px-2 py-2 text-left">Description</th>
                    <th className="px-2 py-2 text-right">Débit</th>
                    <th className="px-2 py-2 text-right">Crédit</th>
                    <th className="px-2 py-2 text-right">TPS / TVQ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sigaJournal.map((j) => (
                    <tr key={j.id} className="hover:bg-slate-50">
                      <td className="px-2 py-1.5 font-mono text-slate-600">{j.date}</td>
                      <td className="px-2 py-1.5 font-mono text-slate-700">{j.reference}</td>
                      <td className="px-2 py-1.5 font-mono font-semibold text-slate-900">{j.accountCode}</td>
                      <td className="px-2 py-1.5 text-slate-800">{j.description}</td>
                      <td className="px-2 py-1.5 text-right font-mono tabular-nums">{j.debit > 0 ? fmtCur(j.debit) : '—'}</td>
                      <td className="px-2 py-1.5 text-right font-mono tabular-nums">{j.credit > 0 ? fmtCur(j.credit) : '—'}</td>
                      <td className="px-2 py-1.5 text-right font-mono tabular-nums text-slate-500">
                        {j.tps + j.tvq > 0 ? `${j.tps.toFixed(2)} / ${j.tvq.toFixed(2)}` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: PAEF */}
      {deliverableTab === 'paef' && (
        <div className="print-only-full space-y-4 rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                PLAN AGROENVIRONNEMENTAL DE FERTILISATION (PAEF) — {profile.name}
              </h3>
              <p className="text-xs text-slate-500">
                Unités animales : {paef.animalUnits} UA · Fumier annuel produit : {paef.annualManureVolumeM3.toLocaleString('fr-CA')} m³ · Conformité REA :{' '}
                <strong className={paef.isCompliantRea ? 'text-emerald-700' : 'text-amber-700'}>
                  {paef.isCompliantRea ? 'Conforme' : 'Surplus de P₂O₅ à exporter'} ({paef.phosphorusSatisfactionPct} % des besoins)
                </strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => exportPaefPdf(activeDossier)}
              className="no-print inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              <FileDown className="h-3.5 w-3.5" />
              Télécharger PAEF (PDF)
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div className="rounded border border-slate-200 p-3">
              <div className="text-[11px] text-slate-500">Superficie cultivée</div>
              <div className="font-mono text-lg font-bold tabular-nums">{paef.totalHectares} ha</div>
            </div>
            <div className="rounded border border-slate-200 p-3">
              <div className="text-[11px] text-slate-500">Azote (N) organique disponible</div>
              <div className="font-mono text-lg font-bold tabular-nums">{paef.manureNTotalKg.toLocaleString('fr-CA')} kg</div>
            </div>
            <div className="rounded border border-slate-200 p-3">
              <div className="text-[11px] text-slate-500">Phosphore (P₂O₅) fumier</div>
              <div className="font-mono text-lg font-bold tabular-nums">{paef.manureP2o5TotalKg.toLocaleString('fr-CA')} kg</div>
            </div>
            <div className="rounded border border-slate-200 p-3">
              <div className="text-[11px] text-slate-500">Satisfaction P₂O₅ cultures</div>
              <div className="font-mono text-lg font-bold tabular-nums">{paef.phosphorusSatisfactionPct} %</div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-50 text-slate-600">
                  <th className="px-2 py-2 text-left">Parcelle</th>
                  <th className="px-2 py-2 text-left">Culture</th>
                  <th className="px-2 py-2 text-right">Superficie (ha)</th>
                  <th className="px-2 py-2 text-right">Rend. (t/ha)</th>
                  <th className="px-2 py-2 text-right">Récolte (t)</th>
                  <th className="px-2 py-2 text-right">Fumier (m³/ha)</th>
                  <th className="px-2 py-2 text-right">N minéral (kg/ha)</th>
                  <th className="px-2 py-2 text-right">P₂O₅ minéral (kg/ha)</th>
                  <th className="px-2 py-2 text-right">Bilan P₂O₅</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paef.parcels.map((p) => (
                  <tr key={p.parcelId}>
                    <td className="px-2 py-2 font-mono font-semibold">{p.parcelId}</td>
                    <td className="px-2 py-2">{p.crop}</td>
                    <td className="px-2 py-2 text-right font-mono tabular-nums">{p.hectares.toFixed(1)}</td>
                    <td className="px-2 py-2 text-right font-mono tabular-nums">{p.yieldPerHaTonne.toFixed(1)}</td>
                    <td className="px-2 py-2 text-right font-mono tabular-nums">{p.totalProductionTonne.toFixed(1)}</td>
                    <td className="px-2 py-2 text-right font-mono tabular-nums">{p.manureAppliedM3Ha.toFixed(1)}</td>
                    <td className="px-2 py-2 text-right font-mono tabular-nums">{p.mineralNNeededKgHa.toFixed(1)}</td>
                    <td className="px-2 py-2 text-right font-mono tabular-nums">{p.mineralP2o5NeededKgHa.toFixed(1)}</td>
                    <td className="px-2 py-2 text-right font-mono tabular-nums">{p.p2o5BalanceKgHa.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: PARAMÈTRES & VÉRIFICATION DES SOLDES CROISÉS */}
      {deliverableTab === 'audit' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-lg border border-slate-200 bg-white p-5 lg:col-span-5">
            <h3 className="border-b border-slate-200 pb-2 text-sm font-bold text-slate-900">
              Ajustement rapide des paramètres (recalcul temps réel)
            </h3>
            <div className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-slate-600">Vaches en lactation</span>
                  <input
                    type="number"
                    min={10}
                    max={500}
                    value={profile.cowsMilking}
                    onChange={(e) => onUpdateFarm({ ...profile, cowsMilking: Math.max(10, Number(e.target.value)) })}
                    className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono"
                  />
                </label>
                <label className="block">
                  <span className="text-slate-600">Quota (kg MG/jour)</span>
                  <input
                    type="number"
                    step="0.5"
                    min={10}
                    max={1000}
                    value={profile.quotaKgMgPerDay}
                    onChange={(e) => onUpdateFarm({ ...profile, quotaKgMgPerDay: Math.max(10, Number(e.target.value)) })}
                    className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono"
                  />
                </label>
                <label className="block">
                  <span className="text-slate-600">CCS moyen (000/ml)</span>
                  <input
                    type="number"
                    min={40}
                    max={600}
                    value={profile.somaticCellAvg}
                    onChange={(e) => onUpdateFarm({ ...profile, somaticCellAvg: Math.max(40, Number(e.target.value)) })}
                    className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono"
                  />
                </label>
                <label className="block">
                  <span className="text-slate-600">Ratio d’endettement</span>
                  <input
                    type="number"
                    step="0.02"
                    min={0}
                    max={0.9}
                    value={profile.debtRatio}
                    onChange={(e) => onUpdateFarm({ ...profile, debtRatio: Math.max(0, Math.min(0.9, Number(e.target.value))) })}
                    className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono"
                  />
                </label>
                <label className="block">
                  <span className="text-slate-600">Fourrages (ha)</span>
                  <input
                    type="number"
                    min={0}
                    value={profile.forageHectares}
                    onChange={(e) => onUpdateFarm({ ...profile, forageHectares: Math.max(0, Number(e.target.value)) })}
                    className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono"
                  />
                </label>
                <label className="block">
                  <span className="text-slate-600">Maïs-grain (ha)</span>
                  <input
                    type="number"
                    min={0}
                    value={profile.cornGrainHectares}
                    onChange={(e) => onUpdateFarm({ ...profile, cornGrainHectares: Math.max(0, Number(e.target.value)) })}
                    className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono"
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5 lg:col-span-7">
            <h3 className="border-b border-slate-200 pb-2 text-sm font-bold text-slate-900">
              Vérification automatisée des soldes croisés (8 contrôles)
            </h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-300 text-slate-500">
                    <th className="py-1.5 text-left">Contrôle inter-documents</th>
                    <th className="py-1.5 text-right">Source A</th>
                    <th className="py-1.5 text-right">Source B</th>
                    <th className="py-1.5 text-right">Écart</th>
                    <th className="py-1.5 text-right">État</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {crossChecks.map((c) => (
                    <tr key={c.id}>
                      <td className="py-2 pr-2 font-medium text-slate-800">{c.title}</td>
                      <td className="py-2 text-right font-mono tabular-nums">
                        {c.unit === '$' ? fmtCur(c.sourceAValue) : `${c.sourceAValue} ${c.unit}`}
                      </td>
                      <td className="py-2 text-right font-mono tabular-nums">
                        {c.unit === '$' ? fmtCur(c.sourceBValue) : `${c.sourceBValue} ${c.unit}`}
                      </td>
                      <td className="py-2 text-right font-mono font-bold tabular-nums">
                        {c.unit === '$' ? fmtCur(c.difference) : `${c.difference}`}
                      </td>
                      <td className="py-2 text-right">
                        {c.isBalanced ? (
                          <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Équilibré
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-medium text-red-700">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            Écart
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: CONTEXTE & FICHE FAMILLE */}
      {deliverableTab === 'context' && (
        <FarmContextView
          profile={profile}
          context={familyContext}
          totalHectares={paef.totalHectares}
        />
      )}
    </div>
  );
};
