import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Calendar,
  CheckCircle2,
  FileDown,
  Loader2,
  MessageSquareQuote,
  Scale,
  Users,
} from 'lucide-react';
import { DairyFarmProfile, FarmFamilyContext } from '../types/farm';

interface FarmContextViewProps {
  profile: DairyFarmProfile;
  context: FarmFamilyContext | null;
  totalHectares?: number;
  compact?: boolean;
}

export const FarmContextView: React.FC<FarmContextViewProps> = ({
  profile,
  context,
  totalHectares,
  compact = false,
}) => {
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const handleDownloadOriginalPdf = async () => {
    if (!context?.pdfUrl) return;
    setDownloadingPdf(true);
    try {
      const res = await fetch(context.pdfUrl);
      if (!res.ok) throw new Error('Fichier PDF introuvable.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = context.pdfFileName || `Fiche_famille_${profile.name}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Téléchargement Fiche famille PDF:', err);
    } finally {
      setDownloadingPdf(false);
    }
  };

  if (!context) {
    return (
      <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {profile.name} — {profile.region}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Gérant(e) / Responsable : {profile.managerName} · {profile.address}
            </p>
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
          <div className="font-semibold text-slate-900">Repères techniques et notes du dossier</div>
          <p className="mt-1.5 leading-relaxed">
            {profile.cowsMilking} vaches en lactation ({profile.cowsDry} taries, {profile.heifers} taures), quota de{' '}
            {profile.quotaKgMgPerDay.toFixed(2)} kg MG/jour,{' '}
            {totalHectares ??
              profile.forageHectares +
                profile.cornSilageHectares +
                profile.cornGrainHectares +
                profile.soyHectares +
                profile.barleyHectares}{' '}
            ha cultivés. Bâtiment : {profile.barnType}. Ratio d’endettement : {(profile.debtRatio * 100).toFixed(0)} %.
          </p>
          {profile.notes && <p className="mt-2 text-slate-600">{profile.notes}</p>}
        </div>
        <p className="text-xs text-slate-500">
          Aucune « Fiche famille » prédéfinie n’est rattachée à cette ferme personnalisée. Vous pouvez consulter ses notes d’importation ou modifier ses paramètres dans l’onglet Paramètres &amp; Soldes croisés.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header + PDF Download */}
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
              Fiche famille — Contexte humain &amp; historique
            </div>
            <h2 className="mt-1 text-lg font-bold text-slate-900">
              {context.farmName} — {context.municipalityRegion}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">{context.legalFormAndOwners}</p>
          </div>

          {context.pdfUrl && (
            <button
              type="button"
              disabled={downloadingPdf}
              onClick={handleDownloadOriginalPdf}
              className="no-print inline-flex items-center gap-2 rounded-lg border border-emerald-700/30 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-100 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {downloadingPdf ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <FileDown className="h-3.5 w-3.5" />
              )}
              {downloadingPdf ? 'Téléchargement...' : 'Télécharger Fiche famille (PDF)'}
            </button>
          )}
        </div>

        {/* Benchmarks Callout */}
        <div className="mt-4 rounded-lg border border-emerald-800/20 bg-emerald-50/60 p-4">
          <div className="text-xs font-bold text-emerald-950">Repères tirés du dossier de la ferme</div>
          <p className="mt-1 text-xs leading-relaxed text-slate-800">{context.dossierBenchmarks}</p>
        </div>
      </div>

      {/* People Table */}
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
          <Users className="h-4 w-4 text-emerald-800" />
          <span>Les personnes</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="bg-[#1B5E3A] text-white">
                <th className="px-3 py-2 font-semibold">Personne</th>
                <th className="px-3 py-2 font-semibold">Âge</th>
                <th className="px-3 py-2 font-semibold">Lien</th>
                <th className="px-3 py-2 font-semibold">Rôle et implication</th>
                <th className="px-3 py-2 font-semibold">Intention d’ici 5 ans</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {context.people.map((person, idx) => (
                <tr key={person.name} className={idx % 2 === 1 ? 'bg-emerald-50/35' : 'bg-white'}>
                  <td className="px-3 py-2 font-semibold text-slate-900 align-top whitespace-nowrap">
                    {person.name}
                  </td>
                  <td className="px-3 py-2 font-mono text-slate-700 align-top whitespace-nowrap">
                    {person.age}
                  </td>
                  <td className="px-3 py-2 text-slate-700 align-top">{person.relation}</td>
                  <td className="px-3 py-2 text-slate-700 align-top leading-relaxed">{person.role}</td>
                  <td className="px-3 py-2 text-slate-700 align-top leading-relaxed">{person.intention5Years}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* History + Governance & Human Dynamics */}
      <div className={`grid grid-cols-1 gap-5 ${compact ? '' : 'lg:grid-cols-12'}`}>
        <div className={`rounded-lg border border-slate-200 bg-white p-5 ${compact ? '' : 'lg:col-span-5'}`}>
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
            <Calendar className="h-4 w-4 text-emerald-800" />
            <span>Historique</span>
          </div>
          <ul className="space-y-2 text-xs text-slate-700">
            {context.history.map((h, idx) => (
              <li key={`${h.year}-${idx}`} className="flex gap-2.5 leading-relaxed">
                <span className="shrink-0 font-mono font-bold text-emerald-900">{h.year} :</span>
                <span>{h.event}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className={`space-y-4 rounded-lg border border-slate-200 bg-white p-5 ${compact ? '' : 'lg:col-span-7'}`}>
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
            <Scale className="h-4 w-4" />
            <span>La dynamique humaine</span>
          </div>

          <div>
            <h4 className="text-xs font-bold text-slate-900">Qui décide quoi</h4>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">{context.whoDecides}</p>
          </div>

          {context.relations.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-900">Les relations</h4>
              <ul className="mt-1.5 space-y-1.5 text-xs text-slate-700">
                {context.relations.map((rel) => (
                  <li key={rel.parties} className="leading-relaxed">
                    <strong className="text-slate-900">{rel.parties}.</strong> {rel.summary}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {context.stakes.length > 0 && (
            <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-950">
                <AlertCircle className="h-3.5 w-3.5 text-amber-700" />
                <span>Les enjeux</span>
              </div>
              <div className="mt-1.5 space-y-2 text-xs leading-relaxed text-slate-800">
                {context.stakes.map((s, i) => (
                  <p key={i}>{s}</p>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-950">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
              <span>Ce qui joue en faveur de l’entreprise</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-800">{context.strengths}</p>
          </div>
        </div>
      </div>

      {/* Quotes replacing step A2 interview */}
      {context.quotes.length > 0 && (
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
            <MessageSquareQuote className="h-4 w-4" />
            <span>Paroles recueillies à la ferme</span>
          </div>
          <p className="mt-0.5 text-[11px] italic text-slate-500">
            Ces citations remplacent l’entrevue avec les propriétaires demandée à l’étape A2 du travail de session.
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {context.quotes.map((q, idx) => (
              <blockquote
                key={idx}
                className="rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-slate-800"
              >
                <span>« {q.text} »</span>
                <footer className="mt-1 font-semibold text-emerald-900">— {q.speaker}</footer>
              </blockquote>
            ))}
          </div>
        </div>
      )}

      {/* Pedagogical Disclaimer */}
      <div className="flex items-center gap-2 px-1 text-[11px] italic text-slate-500">
        <BookOpen className="h-3.5 w-3.5 shrink-0" />
        <span>{context.pedagogicalDisclaimer}</span>
      </div>
    </div>
  );
};
