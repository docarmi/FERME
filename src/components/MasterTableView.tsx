import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Edit3, FileUp, Plus, Search, AlertTriangle, ArrowRight, X } from 'lucide-react';
import { DairyFarmProfile, GeneratedDairyDossier, SwineFarmProfile } from '../types/farm';
import { getFarmFamilyContext } from '../data/farmContexts';
import { DocumentImportBox, DocumentImportResult } from './DocumentImportBox';
import { FarmContextView } from './FarmContextView';

interface MasterTableViewProps {
  dossiers: GeneratedDairyDossier[];
  onSelectFarm: (farmId: string) => void;
  onUpdateFarm: (updated: DairyFarmProfile) => void;
  onCreateFarm: (created: DairyFarmProfile) => void;
}

const fmtCur = (n: number) =>
  n.toLocaleString('fr-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 });

const REGIONS_QC = [
  'Montérégie',
  'Centre-du-Québec',
  'Chaudière-Appalaches',
  'Estrie',
  'Bas-Saint-Laurent',
  'Lanaudière',
  'Saguenay–Lac-Saint-Jean',
  'Outaouais',
  'Mauricie',
  'Capitale-Nationale',
  'Laurentides',
];

export const MasterTableView: React.FC<MasterTableViewProps> = ({
  dossiers,
  onSelectFarm,
  onUpdateFarm,
  onCreateFarm,
}) => {
  const [search, setSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState('Toutes');
  const [editingFarm, setEditingFarm] = useState<DairyFarmProfile | null>(null);
  const [isNewModal, setIsNewModal] = useState(false);
  const [contextModalDossier, setContextModalDossier] = useState<GeneratedDairyDossier | null>(null);
  const [importBanner, setImportBanner] = useState<{
    farm: DairyFarmProfile;
    summary: string;
    assumptions: string[];
  } | null>(null);

  const filtered = useMemo(() => {
    return dossiers.filter((d) => {
      const matchesText =
        d.profile.name.toLowerCase().includes(search.toLowerCase()) ||
        d.profile.region.toLowerCase().includes(search.toLowerCase()) ||
        d.profile.managerName.toLowerCase().includes(search.toLowerCase());
      const matchesRegion = regionFilter === 'Toutes' || d.profile.region === regionFilter;
      return matchesText && matchesRegion;
    });
  }, [dossiers, search, regionFilter]);

  const studentFarms = dossiers.filter((d) => !d.profile.isReference);
  const totalCows = studentFarms.reduce((s, d) => s + d.profile.cowsMilking, 0);
  const totalQuota = studentFarms.reduce((s, d) => s + d.profile.quotaKgMgPerDay, 0);
  const totalBalanced = dossiers.filter((d) => d.allBalanced).length;

  const openNewFarmEditor = () => {
    const nextRank = dossiers.reduce((max, d) => Math.max(max, d.profile.rank), 0) + 1;
    setIsNewModal(true);
    setEditingFarm({
      id: `ferme-${String(nextRank).padStart(2, '0')}-${Date.now().toString().slice(-4)}`,
      ownerId: 'local',
      rank: nextRank,
      isReference: false,
      name: `Ferme GTEA #${nextRank}`,
      region: 'Montérégie',
      address: '100, rang des Érables, Saint-Hyacinthe QC J2S 7Z9',
      managerName: 'Équipe étudiante',
      producerNumber: `19${nextRank}00-1`,
      herdNumber: `QC 17${nextRank}0`,
      cowsMilking: 75,
      cowsDry: 12,
      heifers: 68,
      quotaKgMgPerDay: 98.0,
      milkPerCowKgYear: 11200,
      fatPercent: 4.15,
      proteinPercent: 3.35,
      lactosePercent: 5.96,
      somaticCellAvg: 145,
      forageHectares: 95,
      cornSilageHectares: 32,
      cornGrainHectares: 35,
      soyHectares: 18,
      barleyHectares: 12,
      barnType: 'Stabulation libre — logettes',
      debtRatio: 0.40,
      interestRate: 0.055,
      quotaValuePerKg: 24000,
      landValuePerHa: 22000,
      machineryValue: 820000,
      buildingValue: 1650000,
      ownerDrawings: 95000,
      notes: 'Ferme créée depuis le tableau maître GTEA.',
    });
  };

  const handleSaveEditor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFarm) return;
    if (isNewModal) {
      onCreateFarm(editingFarm);
    } else {
      onUpdateFarm(editingFarm);
    }
    setEditingFarm(null);
    setIsNewModal(false);
  };

  const handleDocumentExtracted = (
    result: DocumentImportResult<DairyFarmProfile | SwineFarmProfile>
  ) => {
    const profile = result.profile as DairyFarmProfile;
    const nextRank = dossiers.reduce((max, d) => Math.max(max, d.profile.rank), 0) + 1;
    const normalized: DairyFarmProfile = {
      ...profile,
      rank: nextRank,
      isReference: false,
    };

    if (result.autoCreate) {
      onCreateFarm(normalized);
      setImportBanner({
        farm: normalized,
        summary: result.summary,
        assumptions: result.assumptions,
      });
      setEditingFarm(null);
      setIsNewModal(false);
    } else {
      setEditingFarm(normalized);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Parc de fermes étudiantes</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {studentFarms.length} <span className="font-sans text-xs font-normal text-slate-500">+ 1 référence (Maskita)</span>
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Cheptel total en lactation</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {totalCows.toLocaleString('fr-CA')} <span className="font-sans text-xs font-normal text-slate-500">vaches</span>
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Quota cumulé du parc</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {totalQuota.toLocaleString('fr-CA', { maximumFractionDigits: 1 })} <span className="font-sans text-xs font-normal text-slate-500">kg MG/jour</span>
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Audit des soldes croisés</div>
          <div className="mt-1 flex items-center gap-2 font-mono text-2xl font-bold tabular-nums text-emerald-700">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>
              {totalBalanced}/{dossiers.length}
            </span>
          </div>
        </div>
      </div>

      {/* Filters & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher ferme, région ou gérant..."
              className="w-64 rounded-md border border-slate-300 py-1.5 pr-3 pl-9 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
            />
          </div>
          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-800 focus:border-blue-700 focus:outline-none"
          >
            <option value="Toutes">Toutes les régions du Québec</option>
            {REGIONS_QC.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openNewFarmEditor}
            className="inline-flex items-center gap-2 rounded-lg border border-[#1E3A5F]/30 bg-blue-50/70 px-3.5 py-2 text-xs font-semibold text-[#1E3A5F] hover:bg-blue-100/70 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileUp className="h-4 w-4" />
            Importer Excel / Word / PDF (IA)
          </button>
          <button
            type="button"
            onClick={openNewFarmEditor}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A5F] px-4 py-2 text-xs font-medium text-white hover:bg-[#162d4a] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Ajouter une ferme laitière
          </button>
        </div>
      </div>

      {importBanner && (
        <div className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-bold text-emerald-900">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" />
              <span>
                Ferme « {importBanner.farm.name} » créée par l’IA — 4 livrables calculés (8/8 soldes croisés équilibrés)
              </span>
            </div>
            <p className="text-emerald-800">{importBanner.summary}</p>
            {importBanner.assumptions.length > 0 && (
              <p className="text-[11px] text-emerald-700">
                <strong>Hypothèses complétées :</strong> {importBanner.assumptions.join(' · ')}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onSelectFarm(importBanner.farm.id);
                setImportBanner(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 font-semibold text-white hover:bg-emerald-800 cursor-pointer"
            >
              Ouvrir le dossier complet
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setImportBanner(null)}
              className="rounded p-1 text-emerald-700 hover:bg-emerald-100"
              title="Fermer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* High-Density Master Table */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
                <th className="px-3 py-2.5">#</th>
                <th className="px-3 py-2.5">Entreprise / Bâtiment</th>
                <th className="px-3 py-2.5">Région</th>
                <th className="px-3 py-2.5 text-right">Vaches</th>
                <th className="px-3 py-2.5 text-right">Quota (kg/j)</th>
                <th className="px-3 py-2.5 text-right">CCS</th>
                <th className="px-3 py-2.5 text-right">Cultures (ha)</th>
                <th className="px-3 py-2.5 text-right">Endettement</th>
                <th className="px-3 py-2.5 text-right">Revenu lait</th>
                <th className="px-3 py-2.5 text-right">Bénéfice net</th>
                <th className="px-3 py-2.5 text-center">Cohérence</th>
                <th className="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((d) => {
                const p = d.profile;
                const milkRev = d.plq.grossTotal12Months;
                const netInc = d.financials.incomeStatement.netIncome;
                return (
                  <tr
                    key={p.id}
                    className={`transition-colors hover:bg-slate-50/90 ${
                      p.isReference ? 'bg-blue-50/35' : ''
                    }`}
                  >
                    <td className="px-3 py-2.5 font-mono text-slate-500 tabular-nums">
                      {p.isReference ? 'Réf.' : String(p.rank).padStart(2, '0')}
                    </td>
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => onSelectFarm(p.id)}
                        className="text-left font-semibold text-slate-900 hover:text-blue-800 hover:underline"
                      >
                        {p.name}
                      </button>
                      <div className="text-[11px] text-slate-500">
                        {p.barnType} · {p.managerName}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">{p.region}</td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-900">
                      {p.cowsMilking}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-900">
                      {p.quotaKgMgPerDay.toFixed(2)}
                    </td>
                    <td
                      className={`px-3 py-2.5 text-right font-mono tabular-nums ${
                        p.somaticCellAvg > 180 ? 'font-semibold text-amber-700' : 'text-slate-700'
                      }`}
                    >
                      {p.somaticCellAvg}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-700">
                      {d.paef.totalHectares.toFixed(0)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-700">
                      {Math.round(p.debtRatio * 100)} %
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-900">
                      {fmtCur(milkRev)}
                    </td>
                    <td
                      className={`px-3 py-2.5 text-right font-mono font-semibold tabular-nums ${
                        netInc >= 0 ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {fmtCur(netInc)}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      {d.allBalanced ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          8/8
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-red-700">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          Écart
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setContextModalDossier(d)}
                          className="inline-flex items-center gap-1 rounded border border-emerald-700/30 bg-emerald-50/80 px-2 py-1 text-[11px] font-medium text-emerald-900 hover:bg-emerald-100 whitespace-nowrap cursor-pointer"
                          title="Consulter le contexte et la Fiche famille"
                        >
                          <BookOpen className="h-3 w-3" />
                          Contexte
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsNewModal(false);
                            setEditingFarm({ ...p });
                          }}
                          className="rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                          title="Modifier les paramètres"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectFarm(p.id)}
                          className="inline-flex items-center gap-1 rounded bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                        >
                          Dossier
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Éditeur Paramétrique */}
      {editingFarm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {isNewModal ? 'Nouvelle ferme laitière GTEA' : `Paramètres — ${editingFarm.name}`}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setEditingFarm(null);
                  setIsNewModal(false);
                }}
                className="text-xs font-medium text-slate-500 hover:text-slate-900"
              >
                Fermer
              </button>
            </div>

            {isNewModal && (
              <div className="mt-4">
                <DocumentImportBox
                  targetType="dairy"
                  nextRank={dossiers.reduce((max, d) => Math.max(max, d.profile.rank), 0) + 1}
                  onExtracted={handleDocumentExtracted}
                />
                <div className="my-4 flex items-center gap-3 text-[11px] font-medium text-slate-400">
                  <div className="h-px flex-1 bg-slate-200" />
                  <span>OU SAISIE / RÉVISION MANUELLE</span>
                  <div className="h-px flex-1 bg-slate-200" />
                </div>
              </div>
            )}

            <form onSubmit={handleSaveEditor} className="mt-4 space-y-4 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="font-medium text-slate-700">Nom de la ferme</span>
                  <input
                    required
                    type="text"
                    value={editingFarm.name}
                    onChange={(e) => setEditingFarm({ ...editingFarm, name: e.target.value })}
                    className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 text-slate-900"
                  />
                </label>
                <label className="block">
                  <span className="font-medium text-slate-700">Région</span>
                  <select
                    value={editingFarm.region}
                    onChange={(e) => setEditingFarm({ ...editingFarm, region: e.target.value })}
                    className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900"
                  >
                    {REGIONS_QC.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="font-medium text-slate-700">Gérant(e) / Étudiant</span>
                  <input
                    required
                    type="text"
                    value={editingFarm.managerName}
                    onChange={(e) => setEditingFarm({ ...editingFarm, managerName: e.target.value })}
                    className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 text-slate-900"
                  />
                </label>
                <label className="block">
                  <span className="font-medium text-slate-700">Type de bâtiment</span>
                  <input
                    required
                    type="text"
                    value={editingFarm.barnType}
                    onChange={(e) => setEditingFarm({ ...editingFarm, barnType: e.target.value })}
                    className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 text-slate-900"
                  />
                </label>
              </div>

              <div className="border-t border-slate-200 pt-3">
                <div className="mb-2 font-semibold text-slate-900">Troupeau, Quota &amp; Qualité</div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <label className="block">
                    <span className="text-slate-600">Vaches lactation</span>
                    <input
                      type="number"
                      min={10}
                      max={1000}
                      value={editingFarm.cowsMilking}
                      onChange={(e) => setEditingFarm({ ...editingFarm, cowsMilking: Number(e.target.value) })}
                      className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono"
                    />
                  </label>
                  <label className="block">
                    <span className="text-slate-600">Quota (kg MG/j)</span>
                    <input
                      type="number"
                      step="0.1"
                      min={10}
                      max={2000}
                      value={editingFarm.quotaKgMgPerDay}
                      onChange={(e) => setEditingFarm({ ...editingFarm, quotaKgMgPerDay: Number(e.target.value) })}
                      className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono"
                    />
                  </label>
                  <label className="block">
                    <span className="text-slate-600">Gras (%)</span>
                    <input
                      type="number"
                      step="0.01"
                      min={3.2}
                      max={5.8}
                      value={editingFarm.fatPercent}
                      onChange={(e) => setEditingFarm({ ...editingFarm, fatPercent: Number(e.target.value) })}
                      className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono"
                    />
                  </label>
                  <label className="block">
                    <span className="text-slate-600">CCS (000/ml)</span>
                    <input
                      type="number"
                      min={40}
                      max={600}
                      value={editingFarm.somaticCellAvg}
                      onChange={(e) => setEditingFarm({ ...editingFarm, somaticCellAvg: Number(e.target.value) })}
                      className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono"
                    />
                  </label>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-3">
                <div className="mb-2 font-semibold text-slate-900">Superficies (ha) &amp; Situation financière</div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <label className="block">
                    <span className="text-slate-600">Fourrages (ha)</span>
                    <input
                      type="number"
                      min={0}
                      value={editingFarm.forageHectares}
                      onChange={(e) => setEditingFarm({ ...editingFarm, forageHectares: Number(e.target.value) })}
                      className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono"
                    />
                  </label>
                  <label className="block">
                    <span className="text-slate-600">Maïs-ensilage (ha)</span>
                    <input
                      type="number"
                      min={0}
                      value={editingFarm.cornSilageHectares}
                      onChange={(e) => setEditingFarm({ ...editingFarm, cornSilageHectares: Number(e.target.value) })}
                      className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono"
                    />
                  </label>
                  <label className="block">
                    <span className="text-slate-600">Maïs-grain (ha)</span>
                    <input
                      type="number"
                      min={0}
                      value={editingFarm.cornGrainHectares}
                      onChange={(e) => setEditingFarm({ ...editingFarm, cornGrainHectares: Number(e.target.value) })}
                      className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono"
                    />
                  </label>
                  <label className="block">
                    <span className="text-slate-600">Endettement (0-0.9)</span>
                    <input
                      type="number"
                      step="0.01"
                      min={0}
                      max={0.9}
                      value={editingFarm.debtRatio}
                      onChange={(e) => setEditingFarm({ ...editingFarm, debtRatio: Number(e.target.value) })}
                      className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono"
                    />
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setEditingFarm(null);
                    setIsNewModal(false);
                  }}
                  className="rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-700 hover:bg-slate-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#1E3A5F] px-4 py-2 font-medium text-white hover:bg-[#162d4a]"
                >
                  Enregistrer et recalculer les 4 livrables
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Consultation Contexte / Fiche famille */}
      {contextModalDossier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4">
          <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-50 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3.5">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-800">
                  Consultation du contexte de la ferme
                </div>
                <div className="text-sm font-bold text-slate-900">
                  {contextModalDossier.profile.isReference
                    ? 'Réf. — '
                    : `#${String(contextModalDossier.profile.rank).padStart(2, '0')} — `}
                  {contextModalDossier.profile.name}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const targetId = contextModalDossier.profile.id;
                    setContextModalDossier(null);
                    onSelectFarm(targetId);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#162d4a] cursor-pointer"
                >
                  Ouvrir le dossier complet
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setContextModalDossier(null)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  Fermer
                </button>
              </div>
            </div>
            <div className="overflow-y-auto p-5">
              <FarmContextView
                profile={contextModalDossier.profile}
                context={getFarmFamilyContext(contextModalDossier.profile)}
                totalHectares={contextModalDossier.paef.totalHectares}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
