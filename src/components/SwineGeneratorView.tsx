import React, { useState } from 'react';
import { CheckCircle2, FileDown, FileSpreadsheet, FileUp, Plus } from 'lucide-react';
import { DairyFarmProfile, SwineBudgetDossier, SwineFarmProfile } from '../types/farm';
import { exportSwineWorkbook } from '../utils/exportExcel';
import { exportSwinePdf } from '../utils/exportPdf';
import { DocumentImportBox, DocumentImportResult } from './DocumentImportBox';

interface SwineGeneratorViewProps {
  swineDossiers: SwineBudgetDossier[];
  activeSwineId: string;
  onSelectSwine: (id: string) => void;
  onUpdateSwine: (updated: SwineFarmProfile) => void;
  onCreateSwine: (created: SwineFarmProfile) => void;
}

const fmtCur = (n: number) =>
  n.toLocaleString('fr-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' $';

export const SwineGeneratorView: React.FC<SwineGeneratorViewProps> = ({
  swineDossiers,
  activeSwineId,
  onSelectSwine,
  onUpdateSwine,
  onCreateSwine,
}) => {
  const [subTab, setSubTab] = useState<'alim' | 'stocks' | 'finances'>('alim');
  const [exporting, setExporting] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);

  const active = swineDossiers.find((d) => d.profile.id === activeSwineId) ?? swineDossiers[0];
  const { profile, feedStages, inventories, crops, financials, crossChecks } = active;

  const handleSwineExtracted = (
    result: DocumentImportResult<DairyFarmProfile | SwineFarmProfile>
  ) => {
    const swineProfile = result.profile as SwineFarmProfile;
    onCreateSwine(swineProfile);
    if (result.autoCreate) {
      setShowImportModal(false);
    }
  };

  const handleCreateNewSwine = () => {
    const id = `porc-${Date.now().toString().slice(-4)}`;
    onCreateSwine({
      id,
      ownerId: 'local',
      name: `Nouvelle Porcherie Naisseur-Finisseur (${swineDossiers.length + 1})`,
      region: 'Montérégie',
      sowsCount: 350,
      pigsSoldPerSowYear: 28.0,
      cornGrainHectares: 155,
      soyHectares: 60,
      barleyHectares: 25,
      marketHogPricePer100Kg: 222.0,
      feedPriceIndex: 1.0,
      debtRatio: 0.40,
      interestRate: 0.056,
    });
  };

  return (
    <div className="space-y-5">
      {/* Header & Parameters Bar */}
      <div className="no-print rounded-lg border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-500">Entreprise porcine</label>
              <select
                value={profile.id}
                onChange={(e) => onSelectSwine(e.target.value)}
                className="mt-0.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-900"
              >
                {swineDossiers.map((d) => (
                  <option key={d.profile.id} value={d.profile.id}>
                    {d.profile.name} ({d.profile.region})
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={handleCreateNewSwine}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Nouveau scénario porcin
            </button>
            <button
              type="button"
              onClick={() => setShowImportModal(true)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-[#1E3A5F]/30 bg-blue-50/70 px-3 py-1.5 text-xs font-semibold text-[#1E3A5F] hover:bg-blue-100/70 cursor-pointer"
            >
              <FileUp className="h-3.5 w-3.5" />
              Importer Excel / Word / PDF (IA)
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={exporting}
              onClick={async () => {
                setExporting(true);
                try {
                  await exportSwineWorkbook(active);
                } finally {
                  setExporting(false);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#162d4a]"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              {exporting ? 'Génération...' : 'Excel Budget Porcin (.xlsx)'}
            </button>
            <button
              type="button"
              onClick={() => exportSwinePdf(active)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              <FileDown className="h-3.5 w-3.5" />
              Télécharger PDF
            </button>
          </div>
        </div>

        {showImportModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
              <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
                <h3 className="text-base font-bold text-slate-900">
                  Créer un scénario porcin depuis un document (IA)
                </h3>
                <button
                  type="button"
                  onClick={() => setShowImportModal(false)}
                  className="text-xs font-medium text-slate-500 hover:text-slate-900"
                >
                  Fermer
                </button>
              </div>
              <DocumentImportBox targetType="swine" onExtracted={handleSwineExtracted} />
            </div>
          </div>
        )}

        {/* Parametric Controls */}
        <div className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4 lg:grid-cols-7">
          <label className="block">
            <span className="text-slate-600">Truies</span>
            <input
              type="number"
              min={20}
              max={5000}
              value={profile.sowsCount}
              onChange={(e) => onUpdateSwine({ ...profile, sowsCount: Math.max(20, Number(e.target.value)) })}
              className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono"
            />
          </label>
          <label className="block">
            <span className="text-slate-600">Porcs vendus/truie</span>
            <input
              type="number"
              step="0.2"
              min={15}
              max={38}
              value={profile.pigsSoldPerSowYear}
              onChange={(e) => onUpdateSwine({ ...profile, pigsSoldPerSowYear: Math.max(15, Number(e.target.value)) })}
              className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono"
            />
          </label>
          <label className="block">
            <span className="text-slate-600">Maïs-grain (ha)</span>
            <input
              type="number"
              min={0}
              value={profile.cornGrainHectares}
              onChange={(e) => onUpdateSwine({ ...profile, cornGrainHectares: Math.max(0, Number(e.target.value)) })}
              className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono"
            />
          </label>
          <label className="block">
            <span className="text-slate-600">Soya (ha)</span>
            <input
              type="number"
              min={0}
              value={profile.soyHectares}
              onChange={(e) => onUpdateSwine({ ...profile, soyHectares: Math.max(0, Number(e.target.value)) })}
              className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono"
            />
          </label>
          <label className="block">
            <span className="text-slate-600">Orge (ha)</span>
            <input
              type="number"
              min={0}
              value={profile.barleyHectares}
              onChange={(e) => onUpdateSwine({ ...profile, barleyHectares: Math.max(0, Number(e.target.value)) })}
              className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono"
            />
          </label>
          <label className="block">
            <span className="text-slate-600">Prix ($/100 kg)</span>
            <input
              type="number"
              step="2"
              min={120}
              max={380}
              value={profile.marketHogPricePer100Kg}
              onChange={(e) => onUpdateSwine({ ...profile, marketHogPricePer100Kg: Math.max(120, Number(e.target.value)) })}
              className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono"
            />
          </label>
          <label className="block">
            <span className="text-slate-600">Endettement</span>
            <input
              type="number"
              step="0.02"
              min={0}
              max={0.9}
              value={profile.debtRatio}
              onChange={(e) => onUpdateSwine({ ...profile, debtRatio: Math.max(0, Math.min(0.9, Number(e.target.value))) })}
              className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono"
            />
          </label>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Porcs abattus / an</div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums">{active.totalHogsSoldYear.toLocaleString('fr-CA')} têtes</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Alimentation totale (toutes phases)</div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums">{active.totalFeedTonnes.toLocaleString('fr-CA')} tonnes</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Lisier porcin &amp; cultures</div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums">{active.slurryProducedM3.toLocaleString('fr-CA')} m³ / {active.totalCropHectares} ha</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Bénéfice net budgété</div>
          <div className={`mt-1 font-mono text-xl font-bold tabular-nums ${financials.incomeStatement.netIncome >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
            {fmtCur(financials.incomeStatement.netIncome)}
          </div>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="no-print flex items-center gap-1 border-b border-slate-200">
        {[
          { id: 'alim', label: '1. Alimentation (truies, porcelets, engraissement)' },
          { id: 'stocks', label: '2. Stocks & Superficies en cultures' },
          { id: 'finances', label: '3. Budget, États financiers & Soldes croisés' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id as typeof subTab)}
            className={`border-b-2 px-4 py-2 text-xs font-semibold whitespace-nowrap ${
              subTab === t.id ? 'border-[#1E3A5F] text-[#1E3A5F]' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'alim' && (
        <div className="print-only-full rounded-lg border border-slate-200 bg-white p-5">
          <h3 className="mb-3 text-sm font-bold text-slate-900">
            Plan d’alimentation naisseur-finisseur (quantités et coûts) — {profile.name}
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-50 text-slate-600">
                  <th className="px-3 py-2 text-left">Stade physiologique</th>
                  <th className="px-3 py-2 text-right">Animaux/an</th>
                  <th className="px-3 py-2 text-right">kg / animal</th>
                  <th className="px-3 py-2 text-right">Tonnage total (t)</th>
                  <th className="px-3 py-2 text-right">% Maïs ferme</th>
                  <th className="px-3 py-2 text-right">Coût moyen ($/t)</th>
                  <th className="px-3 py-2 text-right">Coût brut aliments</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {feedStages.map((s) => (
                  <tr key={s.stage}>
                    <td className="px-3 py-2 font-medium text-slate-900">{s.stage}</td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">{s.animalsFedYear.toLocaleString('fr-CA')}</td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">{s.feedKgPerAnimal}</td>
                    <td className="px-3 py-2 text-right font-mono font-semibold tabular-nums">{s.totalTonnes.toFixed(1)}</td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">{s.homeGrownCornPct} %</td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">{fmtCur(s.purchasedCostPerTonne)}</td>
                    <td className="px-3 py-2 text-right font-mono font-semibold tabular-nums">{fmtCur(s.totalFeedCost)}</td>
                  </tr>
                ))}
                <tr className="border-t-2 border-slate-800 bg-slate-50 font-bold">
                  <td colSpan={3} className="px-3 py-2">TOTAL ALIMENTATION BRUTE</td>
                  <td className="px-3 py-2 text-right font-mono tabular-nums">{active.totalFeedTonnes.toFixed(1)} t</td>
                  <td colSpan={2}></td>
                  <td className="px-3 py-2 text-right font-mono tabular-nums">{fmtCur(active.totalFeedCost)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'stocks' && (
        <div className="print-only-full space-y-5">
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h3 className="mb-3 text-sm font-bold text-slate-900">Inventaires de fermeture (animaux et aliments)</h3>
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-50 text-slate-600">
                  <th className="px-3 py-2 text-left">Catégorie</th>
                  <th className="px-3 py-2 text-left">Poste</th>
                  <th className="px-3 py-2 text-right">Quantité</th>
                  <th className="px-3 py-2 text-right">Valeur unitaire</th>
                  <th className="px-3 py-2 text-right">Valeur totale</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inventories.map((i) => (
                  <tr key={i.item}>
                    <td className="px-3 py-2 text-slate-600">{i.category}</td>
                    <td className="px-3 py-2 font-medium text-slate-900">{i.item}</td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">{i.quantity} {i.unit}</td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">{fmtCur(i.unitValue)}</td>
                    <td className="px-3 py-2 text-right font-mono font-semibold tabular-nums">{fmtCur(i.totalValue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h3 className="mb-3 text-sm font-bold text-slate-900">
              Superficies en cultures, autoconsommation et épandage de lisier ({active.slurryProducedM3.toLocaleString('fr-CA')} m³)
            </h3>
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-50 text-slate-600">
                  <th className="px-3 py-2 text-left">Culture</th>
                  <th className="px-3 py-2 text-right">Superficie</th>
                  <th className="px-3 py-2 text-right">Récolte (t)</th>
                  <th className="px-3 py-2 text-right">Autocons. (t)</th>
                  <th className="px-3 py-2 text-right">Vendu (t)</th>
                  <th className="px-3 py-2 text-right">Acheté (t)</th>
                  <th className="px-3 py-2 text-right">Lisier (m³)</th>
                  <th className="px-3 py-2 text-right">Bilan P₂O₅ (kg/ha)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {crops.map((c) => (
                  <tr key={c.crop}>
                    <td className="px-3 py-2 font-medium text-slate-900">{c.crop}</td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">{c.hectares} ha</td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">{c.productionTonne.toFixed(1)}</td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">{c.usedOnFarmTonne.toFixed(1)}</td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">{c.soldTonne.toFixed(1)}</td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">{c.purchasedTonne.toFixed(1)}</td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">{c.slurryAppliedM3.toFixed(0)}</td>
                    <td className={`px-3 py-2 text-right font-mono font-semibold tabular-nums ${c.p2o5BalanceKgHa > 25 ? 'text-amber-700' : 'text-emerald-700'}`}>
                      {c.p2o5BalanceKgHa > 0 ? `+${c.p2o5BalanceKgHa.toFixed(1)}` : c.p2o5BalanceKgHa.toFixed(1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'finances' && (
        <div className="print-only-full grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-lg border border-slate-200 bg-white p-5 lg:col-span-6">
            <h3 className="border-b border-slate-800 pb-2 text-xs font-bold uppercase text-[#1E3A5F]">
              État des résultats budgété — {profile.name}
            </h3>
            <table className="mt-3 w-full text-xs">
              <tbody className="divide-y divide-slate-100">
                {financials.incomeStatement.revenues.map((r) => (
                  <tr key={r.code}>
                    <td className="py-1.5">{r.label}</td>
                    <td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(r.amount)}</td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-bold">
                  <td className="py-1.5">Total des revenus</td>
                  <td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(financials.incomeStatement.totalRevenues)}</td>
                </tr>
                {financials.incomeStatement.expenses.map((e) => (
                  <tr key={e.code}>
                    <td className="py-1.5">{e.label}</td>
                    <td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(e.amount)}</td>
                  </tr>
                ))}
                <tr>
                  <td className="py-1.5">Amortissement</td>
                  <td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(financials.incomeStatement.amortization)}</td>
                </tr>
                <tr className="border-t-2 border-slate-900 bg-slate-100 font-bold">
                  <td className="py-2">BÉNÉFICE NET BUDGÉTÉ</td>
                  <td className="py-2 text-right font-mono tabular-nums">{fmtCur(financials.incomeStatement.netIncome)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="space-y-5 lg:col-span-6">
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <h3 className="border-b border-slate-800 pb-2 text-xs font-bold uppercase text-[#1E3A5F]">
                Bilan porcin &amp; Vérification des soldes croisés
              </h3>
              <table className="mt-3 w-full text-xs">
                <tbody className="divide-y divide-slate-100">
                  <tr><td className="py-1.5">Total de l’actif</td><td className="py-1.5 text-right font-mono font-bold tabular-nums">{fmtCur(financials.balanceSheet.totalAssets)}</td></tr>
                  <tr><td className="py-1.5">Total du passif</td><td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(financials.balanceSheet.totalLiabilities)}</td></tr>
                  <tr><td className="py-1.5">Avoir des propriétaires</td><td className="py-1.5 text-right font-mono tabular-nums">{fmtCur(financials.balanceSheet.ownerEquity)}</td></tr>
                </tbody>
              </table>

              <div className="mt-4 space-y-1.5 border-t border-slate-200 pt-3 text-xs">
                {crossChecks.map((c) => (
                  <div key={c.id} className="flex items-center justify-between">
                    <span className="text-slate-700">{c.title}</span>
                    <span className="inline-flex items-center gap-1 font-mono font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Écart {fmtCur(c.difference)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
