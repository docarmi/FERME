import React, { useState } from 'react';
import { CheckCircle2, Send, Loader2, SlidersHorizontal, Table2 } from 'lucide-react';
import {
  DairyFarmProfile,
  GeneratedDairyDossier,
  QueryLogEntry,
  SwineBudgetDossier,
  SwineFarmProfile,
} from '../types/farm';
import { getFarmFamilyContext } from '../data/farmContexts';

interface QueryAssistantViewProps {
  dairyDossiers: GeneratedDairyDossier[];
  activeDairyDossier: GeneratedDairyDossier;
  swineDossiers: SwineBudgetDossier[];
  queryLogs: QueryLogEntry[];
  onApplyDairyAdjustment: (farmId: string, patch: Partial<DairyFarmProfile>, summary: string, question: string) => void;
  onApplySwineAdjustment: (farmId: string, patch: Partial<SwineFarmProfile>, summary: string, question: string) => void;
  onRecordQueryLog: (question: string, summary: string, targetScope: string, applied: boolean) => void;
}

interface ProposedDairyAdj {
  farmId: string;
  farmName: string;
  rationale: string;
  cowsMilking?: number;
  quotaKgMgPerDay?: number;
  milkPerCowKgYear?: number;
  somaticCellAvg?: number;
  debtRatio?: number;
  forageHectares?: number;
  cornSilageHectares?: number;
  cornGrainHectares?: number;
  applied?: boolean;
}

interface ProposedSwineAdj {
  farmId: string;
  farmName: string;
  rationale: string;
  sowsCount?: number;
  pigsSoldPerSowYear?: number;
  marketHogPricePer100Kg?: number;
  feedPriceIndex?: number;
  cornGrainHectares?: number;
  applied?: boolean;
}

interface AnalyticalReportData {
  title: string;
  columns: string[];
  rows: string[][];
  conclusion: string;
}

const SUGGESTED_PROMPTS = [
  'Compare la rentabilité nette, le revenu de lait et le ratio d’endettement des 16 fermes laitières et de Ferme Maskita.',
  'Croise les enjeux humains (Fiche famille) et la situation financière de la ferme active pour proposer 3 pistes de gestion.',
  'Augmente le quota de Ferme Horizon Plus inc. à 155 kg MG/j avec 118 vaches et vérifie les soldes croisés.',
  'Simule une baisse du prix du porc à 195 $/100 kg sur la Porcherie Saint-Damase.',
];

export const QueryAssistantView: React.FC<QueryAssistantViewProps> = ({
  dairyDossiers,
  activeDairyDossier,
  swineDossiers,
  queryLogs,
  onApplyDairyAdjustment,
  onApplySwineAdjustment,
  onRecordQueryLog,
}) => {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [answerText, setAnswerText] = useState<string | null>(null);
  const [report, setReport] = useState<AnalyticalReportData | null>(null);
  const [dairyAdjs, setDairyAdjs] = useState<ProposedDairyAdj[]>([]);
  const [swineAdjs, setSwineAdjs] = useState<ProposedSwineAdj[]>([]);
  const [lastAsked, setLastAsked] = useState('');

  const submitQuery = async (promptText: string) => {
    const q = promptText.trim();
    if (!q || loading) return;

    setLoading(true);
    setErrorMsg(null);
    setReport(null);
    setDairyAdjs([]);
    setSwineAdjs([]);
    setLastAsked(q);

    try {
      const dairySummary = dairyDossiers.map((d) => ({
        id: d.profile.id,
        rank: d.profile.rank,
        name: d.profile.name,
        region: d.profile.region,
        cowsMilking: d.profile.cowsMilking,
        quotaKgMgPerDay: d.profile.quotaKgMgPerDay,
        somaticCellAvg: d.profile.somaticCellAvg,
        debtRatio: d.profile.debtRatio,
        totalHa: d.paef.totalHectares,
        phosphorusSatisfactionPct: d.paef.phosphorusSatisfactionPct,
        milkRevenue12M: d.plq.grossTotal12Months,
        netIncome: d.financials.incomeStatement.netIncome,
        totalAssets: d.financials.balanceSheet.totalAssets,
        allBalanced: d.allBalanced,
      }));

      const swineSummary = swineDossiers.map((s) => ({
        id: s.profile.id,
        name: s.profile.name,
        sowsCount: s.profile.sowsCount,
        pigsSoldPerSowYear: s.profile.pigsSoldPerSowYear,
        marketHogPricePer100Kg: s.profile.marketHogPricePer100Kg,
        totalHogsSoldYear: s.totalHogsSoldYear,
        totalFeedTonnes: s.totalFeedTonnes,
        netIncome: s.financials.incomeStatement.netIncome,
      }));

      const activeFamilyContext = getFarmFamilyContext(activeDairyDossier.profile);

      const res = await fetch('/api/farms/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          activeFarmId: activeDairyDossier.profile.id,
          dairySummary,
          activeDairyDetail: {
            profile: activeDairyDossier.profile,
            plqSummary: {
              totalLitres12Months: activeDairyDossier.plq.totalLitres12Months,
              grossTotal12Months: activeDairyDossier.plq.grossTotal12Months,
              netTotal12Months: activeDairyDossier.plq.netTotal12Months,
            },
            paef: {
              totalHectares: activeDairyDossier.paef.totalHectares,
              phosphorusSatisfactionPct: activeDairyDossier.paef.phosphorusSatisfactionPct,
            },
          },
          activeFamilyContext,
          swineSummary,
        }),
      });

      const rawText = await res.text();
      let data: Record<string, unknown> = {};
      try {
        data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
      } catch {
        throw new Error(
          rawText.toLowerCase().includes('timeout')
            ? 'Le délai de réponse du serveur a été dépassé. Veuillez réessayer.'
            : rawText.slice(0, 200) || `Erreur serveur HTTP ${res.status}`
        );
      }

      if (!res.ok) {
        throw new Error(String(data.error || 'Erreur lors de la requête serveur.'));
      }

      setAnswerText(typeof data.answer === 'string' ? data.answer : 'Analyse complétée.');
      if (data.analyticalReport) setReport(data.analyticalReport as AnalyticalReportData);
      if (Array.isArray(data.dairyAdjustments)) setDairyAdjs(data.dairyAdjustments as ProposedDairyAdj[]);
      if (Array.isArray(data.swineAdjustments)) setSwineAdjs(data.swineAdjustments as ProposedSwineAdj[]);

      onRecordQueryLog(
        q,
        String(data.answer ?? '').slice(0, 400),
        activeDairyDossier.profile.name,
        false
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erreur réseau.');
    } finally {
      setLoading(false);
    }
  };

  const applyDairy = (idx: number) => {
    const adj = dairyAdjs[idx];
    if (!adj || adj.applied) return;
    const patch: Partial<DairyFarmProfile> = {};
    if (adj.cowsMilking !== undefined) patch.cowsMilking = adj.cowsMilking;
    if (adj.quotaKgMgPerDay !== undefined) patch.quotaKgMgPerDay = adj.quotaKgMgPerDay;
    if (adj.milkPerCowKgYear !== undefined) patch.milkPerCowKgYear = adj.milkPerCowKgYear;
    if (adj.somaticCellAvg !== undefined) patch.somaticCellAvg = adj.somaticCellAvg;
    if (adj.debtRatio !== undefined) patch.debtRatio = adj.debtRatio;
    if (adj.forageHectares !== undefined) patch.forageHectares = adj.forageHectares;
    if (adj.cornSilageHectares !== undefined) patch.cornSilageHectares = adj.cornSilageHectares;
    if (adj.cornGrainHectares !== undefined) patch.cornGrainHectares = adj.cornGrainHectares;

    onApplyDairyAdjustment(adj.farmId, patch, adj.rationale, lastAsked);
    setDairyAdjs((prev) => prev.map((item, i) => (i === idx ? { ...item, applied: true } : item)));
  };

  const applySwine = (idx: number) => {
    const adj = swineAdjs[idx];
    if (!adj || adj.applied) return;
    const patch: Partial<SwineFarmProfile> = {};
    if (adj.sowsCount !== undefined) patch.sowsCount = adj.sowsCount;
    if (adj.pigsSoldPerSowYear !== undefined) patch.pigsSoldPerSowYear = adj.pigsSoldPerSowYear;
    if (adj.marketHogPricePer100Kg !== undefined) patch.marketHogPricePer100Kg = adj.marketHogPricePer100Kg;
    if (adj.feedPriceIndex !== undefined) patch.feedPriceIndex = adj.feedPriceIndex;
    if (adj.cornGrainHectares !== undefined) patch.cornGrainHectares = adj.cornGrainHectares;

    onApplySwineAdjustment(adj.farmId, patch, adj.rationale, lastAsked);
    setSwineAdjs((prev) => prev.map((item, i) => (i === idx ? { ...item, applied: true } : item)));
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Query Composer & Results */}
      <div className="space-y-5 lg:col-span-8">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-base font-bold text-slate-900">
            Re-questionnement des fermes, rapports sur mesure &amp; ajustements automatisés
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Interrogez les 16 fermes laitières (données comptables + Fiche famille), la ferme de référence Maskita ou le module porcin pour extraire des rapports comparatifs ou déclencher des ajustements.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitQuery(question);
            }}
            className="mt-4 flex gap-2"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ex. : Augmente le quota de la Ferme #4 de 15 % ou compare les fermes de la Montérégie..."
              className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A5F] px-4 py-2 text-xs font-medium text-white hover:bg-[#162d4a] disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Interroger
            </button>
          </form>

          <div className="mt-3 flex flex-wrap gap-2">
            {SUGGESTED_PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  setQuestion(p);
                  submitQuery(p);
                }}
                className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-left text-[11px] text-slate-700 hover:border-slate-300 hover:bg-slate-100"
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-xs text-red-800">
            {errorMsg}
          </div>
        )}

        {/* Proposed Adjustments */}
        {dairyAdjs.map((adj, idx) => (
          <div key={`${adj.farmId}-${idx}`} className="rounded-lg border border-blue-200 bg-blue-50/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#1E3A5F]">
                <SlidersHorizontal className="h-4 w-4" />
                Ajustement proposé : {adj.farmName}
              </div>
              <button
                type="button"
                disabled={adj.applied}
                onClick={() => applyDairy(idx)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap ${
                  adj.applied
                    ? 'bg-emerald-700 text-white'
                    : 'bg-[#1E3A5F] text-white hover:bg-[#162d4a]'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {adj.applied ? 'Appliqué et soldes croisés équilibrés' : 'Appliquer et recalculer les 4 livrables'}
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-700">{adj.rationale}</p>
            <div className="mt-2 flex flex-wrap gap-3 font-mono text-[11px] text-slate-800">
              {adj.cowsMilking !== undefined && <span>Vaches → {adj.cowsMilking}</span>}
              {adj.quotaKgMgPerDay !== undefined && <span>Quota → {adj.quotaKgMgPerDay} kg MG/j</span>}
              {adj.milkPerCowKgYear !== undefined && <span>Rendement → {adj.milkPerCowKgYear} kg/vache</span>}
              {adj.somaticCellAvg !== undefined && <span>CCS → {adj.somaticCellAvg}</span>}
              {adj.debtRatio !== undefined && <span>Endettement → {Math.round(adj.debtRatio * 100)} %</span>}
            </div>
          </div>
        ))}

        {swineAdjs.map((adj, idx) => (
          <div key={`${adj.farmId}-${idx}`} className="rounded-lg border border-blue-200 bg-blue-50/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#1E3A5F]">
                <SlidersHorizontal className="h-4 w-4" />
                Ajustement porcin proposé : {adj.farmName}
              </div>
              <button
                type="button"
                disabled={adj.applied}
                onClick={() => applySwine(idx)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap ${
                  adj.applied ? 'bg-emerald-700 text-white' : 'bg-[#1E3A5F] text-white hover:bg-[#162d4a]'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {adj.applied ? 'Appliqué et budget recalculé' : 'Appliquer sur le module porcin'}
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-700">{adj.rationale}</p>
          </div>
        ))}

        {/* Structured Analytical Report Table */}
        {report && (
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
              <Table2 className="h-4 w-4 text-[#1E3A5F]" />
              {report.title}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-300 bg-slate-50 text-slate-600">
                    {report.columns.map((col, i) => (
                      <th key={i} className="px-2.5 py-2 text-left font-semibold">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {report.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-2.5 py-1.5 font-mono tabular-nums text-slate-800">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 border-t border-slate-100 pt-2 text-xs text-slate-700">{report.conclusion}</p>
          </div>
        )}

        {/* Text Answer */}
        {answerText && (
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
              Synthèse de l’analyse
            </div>
            <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
              {answerText}
            </div>
          </div>
        )}
      </div>

      {/* Right: Recent Query & Adjustment Log */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 lg:col-span-4">
        <h3 className="border-b border-slate-200 pb-2 text-xs font-bold uppercase text-slate-700">
          Historique des requêtes et ajustements
        </h3>
        {queryLogs.length === 0 ? (
          <p className="mt-4 text-xs text-slate-500">
            Aucune requête enregistrée dans cette session. Posez une question à gauche pour générer un rapport ou ajuster une ferme.
          </p>
        ) : (
          <div className="mt-3 space-y-3">
            {queryLogs.map((log) => (
              <div key={log.id} className="border-b border-slate-100 pb-2.5 last:border-b-0">
                <div className="text-xs font-semibold text-slate-900">{log.question}</div>
                <div className="mt-1 text-[11px] text-slate-600">{log.summary}</div>
                <div className="mt-1 text-[10px] text-slate-400">
                  {log.targetScope} · {log.appliedAdjustment ? 'Ajustement appliqué' : 'Rapport consulté'}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
