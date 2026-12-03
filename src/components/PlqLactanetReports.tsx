import React, { useState } from 'react';
import { FileDown } from 'lucide-react';
import { GeneratedDairyDossier } from '../types/farm';
import { exportPlqPdf, exportLactanetIndividualPdf, exportLactanetSummaryPdf } from '../utils/exportPdf';

interface PlqLactanetReportsProps {
  dossier: GeneratedDairyDossier;
}

const fmtNum = (n: number, dec = 0) =>
  n.toLocaleString('fr-CA', { minimumFractionDigits: dec, maximumFractionDigits: dec });

const fmtMoney = (n: number) =>
  n.toLocaleString('fr-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const PlqLactanetReports: React.FC<PlqLactanetReportsProps> = ({ dossier }) => {
  const [subTab, setSubTab] = useState<'plq' | 'rpt50060' | 'rpt50140'>('plq');
  const [cowPage, setCowPage] = useState(0);
  const cowsPerPage = 17;

  const { profile, plq, lactanet } = dossier;
  const totalPages = Math.max(1, Math.ceil(lactanet.cows.length / cowsPerPage));
  const pagedCows = lactanet.cows.slice(cowPage * cowsPerPage, (cowPage + 1) * cowsPerPage);

  // Calendar grid for Septembre 2026: Sept 1 = Tuesday (D=0, L=1, M=2)
  const calendarWeeks: ({ day: number | null; litres: number | null })[][] = [];
  const slots: ({ day: number | null; litres: number | null })[] = [
    { day: null, litres: null },
    { day: null, litres: null },
  ];
  for (let d = 1; d <= 30; d++) {
    slots.push({ day: d, litres: plq.dailyDeliveriesLitres[d] ?? null });
  }
  while (slots.length % 7 !== 0) slots.push({ day: null, litres: null });
  for (let i = 0; i < slots.length; i += 7) {
    calendarWeeks.push(slots.slice(i, i + 7));
  }

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setSubTab('plq')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
              subTab === 'plq' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Relevé de paie PLQ
          </button>
          <button
            type="button"
            onClick={() => {
              setSubTab('rpt50060');
              setCowPage(0);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
              subTab === 'rpt50060' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Lactanet RPT50060 (Individuel)
          </button>
          <button
            type="button"
            onClick={() => setSubTab('rpt50140')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
              subTab === 'rpt50140' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Lactanet RPT50140 (Sommaire troupeau)
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            if (subTab === 'plq') exportPlqPdf(dossier);
            else if (subTab === 'rpt50060') exportLactanetIndividualPdf(dossier);
            else exportLactanetSummaryPdf(dossier);
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <FileDown className="h-3.5 w-3.5" />
          Télécharger ce rapport (PDF)
        </button>
      </div>

      {/* ============================================================
          1. RELEVÉ DE PAIE PLQ (ALIGNÉ SUR IMAGE 1)
         ============================================================ */}
      {subTab === 'plq' && (
        <div className="print-only-full mx-auto max-w-[960px] rounded border border-slate-300 bg-white p-5 text-[11px] leading-tight text-slate-900 shadow-xs">
          {/* Header 3-box row */}
          <div className="grid grid-cols-12 border border-slate-800">
            <div className="col-span-4 border-r border-slate-800 p-2">
              <div className="font-bold uppercase">{profile.name}</div>
              <div>{profile.address.split(',')[0]}</div>
              <div>{profile.address.split(',').slice(1).join(',').trim()}</div>
            </div>
            <div className="col-span-3 border-r border-slate-800 p-2">
              <div className="grid grid-cols-2 gap-y-0.5">
                <span className="text-slate-600">Période</span>
                <span className="font-medium">{plq.periodLabel}</span>
                <span className="text-slate-600">Payé le</span>
                <span className="font-medium">{plq.paidDateLabel}</span>
                <span className="text-slate-600">Payeur</span>
                <span className="font-medium">PLQ</span>
                <span className="text-slate-600">No producteur</span>
                <span className="font-mono font-semibold">{plq.producerNumber}</span>
              </div>
            </div>
            <div className="col-span-5 p-2">
              <div className="font-semibold">Message</div>
              <p className="mt-0.5 text-[10px] text-slate-700">
                Le tableau des journées additionnelles est disponible sur l’extranet des producteurs dans la section « Production et quota ». Septembre 2026 : 1 jour additionnel.
              </p>
            </div>
          </div>

          {/* Deliveries + Composition (Left) & Revenues (Right) */}
          <div className="mt-2 grid grid-cols-12 gap-2">
            {/* Left col: Deliveries Calendar & Composition */}
            <div className="col-span-5 flex flex-col gap-2">
              <div className="border border-slate-800">
                <div className="border-b border-slate-800 bg-slate-100 py-0.5 text-center font-bold">
                  Livraisons (litres)
                </div>
                <table className="w-full border-collapse text-center font-mono text-[10px] tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-700 bg-slate-50 font-sans font-semibold">
                      {['D', 'L', 'M', 'M', 'J', 'V', 'S'].map((d, idx) => (
                        <th key={idx} className="border-r border-slate-300 py-0.5 last:border-r-0">
                          {d}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {calendarWeeks.map((week, wIdx) => (
                      <tr key={wIdx} className="border-b border-slate-300 last:border-b-0">
                        {week.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className="h-7 w-[14.2%] border-r border-slate-300 px-0.5 py-0.5 align-top last:border-r-0"
                          >
                            {cell.day !== null && (
                              <div className="flex flex-col items-end justify-between">
                                <span className="self-start border border-slate-700 px-0.5 text-[8px] leading-none">
                                  {cell.day}
                                </span>
                                <span className="mt-0.5 text-[9.5px] font-medium">
                                  {cell.litres !== null ? fmtNum(cell.litres) : ''}
                                </span>
                              </div>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="border-t border-slate-800 p-1.5 font-mono text-[10px] tabular-nums">
                  <div className="grid grid-cols-4 font-sans font-semibold">
                    <span></span>
                    <span className="text-right">Intraquota</span>
                    <span className="text-right">Hors quota</span>
                    <span className="text-right">Total</span>
                  </div>
                  <div className="grid grid-cols-4">
                    <span className="font-sans font-semibold">Ce mois</span>
                    <span className="text-right">{fmtNum(plq.totalLitresMonth)}</span>
                    <span className="text-right">0</span>
                    <span className="text-right font-semibold">{fmtNum(plq.totalLitresMonth)}</span>
                  </div>
                  <div className="grid grid-cols-4">
                    <span className="font-sans font-semibold">12 mois</span>
                    <span className="text-right">{fmtNum(plq.totalLitres12Months)}</span>
                    <span className="text-right">0</span>
                    <span className="text-right font-semibold">{fmtNum(plq.totalLitres12Months)}</span>
                  </div>
                </div>
              </div>

              <div className="border border-slate-800">
                <div className="border-b border-slate-800 bg-slate-100 py-0.5 text-center font-bold">
                  Composition (kg/hl)
                </div>
                <div className="p-1.5 font-mono text-[10px] tabular-nums">
                  <div className="grid grid-cols-2 font-sans font-semibold">
                    <span></span>
                    <span className="text-right">Moyenne/mois</span>
                  </div>
                  <div className="grid grid-cols-2">
                    <span className="font-sans">Gras</span>
                    <span className="text-right">{fmtNum(plq.fatKgHl, 2)}</span>
                  </div>
                  <div className="grid grid-cols-2">
                    <span className="font-sans">Protéine</span>
                    <span className="text-right">{fmtNum(plq.proteinKgHl, 2)}</span>
                  </div>
                  <div className="grid grid-cols-2">
                    <span className="font-sans">Lactose+AS</span>
                    <span className="text-right">{fmtNum(plq.lactoseKgHl, 2)}</span>
                  </div>
                  <div className="grid grid-cols-2 border-t border-slate-300 pt-0.5 font-semibold">
                    <span className="font-sans">Solides non gras</span>
                    <span className="text-right">{fmtNum(plq.sngKgHl, 2)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right col: Revenus */}
            <div className="col-span-7 border border-slate-800">
              <div className="border-b border-slate-800 bg-slate-100 py-0.5 text-center font-bold">
                Revenus
              </div>
              <div className="divide-y divide-slate-800 font-mono text-[10px] tabular-nums">
                <div className="p-1.5">
                  <div className="grid grid-cols-4 font-sans font-bold">
                    <span>Intraquota niveau 1</span>
                    <span className="text-right">Quantité</span>
                    <span className="text-right">Prix</span>
                    <span className="text-right">Montant</span>
                  </div>
                  <div className="mt-1 grid grid-cols-4">
                    <span className="font-sans">Gras</span>
                    <span className="text-right">{fmtNum(plq.fatKgMonth)} kg</span>
                    <span className="text-right">{plq.fatPricePerKg.toFixed(4)} $/kg</span>
                    <span className="text-right">{fmtMoney(plq.fatAmount)}</span>
                  </div>
                  <div className="grid grid-cols-4">
                    <span className="font-sans">Protéine</span>
                    <span className="text-right">{fmtNum(plq.proteinNiv1Kg)} kg</span>
                    <span className="text-right">{plq.proteinNiv1PricePerKg.toFixed(4)} $/kg</span>
                    <span className="text-right">{fmtMoney(plq.proteinNiv1Amount)}</span>
                  </div>
                  <div className="grid grid-cols-4">
                    <span className="font-sans">Lactose+AS</span>
                    <span className="text-right">{fmtNum(plq.lactoseNiv1Kg)} kg</span>
                    <span className="text-right">{plq.lactosePricePerKg.toFixed(4)} $/kg</span>
                    <span className="text-right">{fmtMoney(plq.lactoseNiv1Amount)}</span>
                  </div>
                </div>

                <div className="p-1.5">
                  <div className="font-sans font-bold">Intraquota niveau 2</div>
                  <div className="grid grid-cols-4">
                    <span className="font-sans">Protéine</span>
                    <span className="text-right">{fmtNum(plq.proteinNiv2Kg)} kg</span>
                    <span className="text-right">{plq.proteinNiv2PricePerKg.toFixed(4)} $/kg</span>
                    <span className="text-right">{fmtMoney(plq.proteinNiv2Amount)}</span>
                  </div>
                  <div className="grid grid-cols-4">
                    <span className="font-sans">Lactose+AS</span>
                    <span className="text-right">{fmtNum(plq.lactoseNiv2Kg)} kg</span>
                    <span className="text-right">{plq.lactosePricePerKg.toFixed(4)} $/kg</span>
                    <span className="text-right">{fmtMoney(plq.lactoseNiv2Amount)}</span>
                  </div>
                </div>

                <div className="p-1.5 text-slate-600">
                  <div className="font-sans font-bold text-slate-900">Excédent SNG &amp; Hors quota</div>
                  <div className="grid grid-cols-4">
                    <span className="font-sans">Excédent SNG (Prot./Lact.)</span>
                    <span className="text-right">0 kg</span>
                    <span></span>
                    <span className="text-right">0,00</span>
                  </div>
                  <div className="grid grid-cols-4">
                    <span className="font-sans">Hors quota (Gras/Prot./Lact.)</span>
                    <span className="text-right">0 kg</span>
                    <span></span>
                    <span className="text-right">0,00</span>
                  </div>
                </div>

                <div className="grid grid-cols-4 p-1.5">
                  <span className="font-sans font-bold">Primes qualité</span>
                  <span className="text-right">{fmtNum(plq.totalLitresMonth)} litres</span>
                  <span className="text-right">{plq.qualityBonusRatePerHl.toFixed(4)} $/hl</span>
                  <span className="text-right">{fmtMoney(plq.qualityBonusAmount)}</span>
                </div>

                <div className="grid grid-cols-4 bg-slate-50 p-1.5 font-bold">
                  <span className="col-span-3 font-sans">Montant total</span>
                  <span className="text-right">{fmtMoney(plq.grossTotalMonth)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Évolution de la production (kg mg) et du quota */}
          <div className="mt-2 border border-slate-800">
            <div className="border-b border-slate-800 bg-slate-100 py-0.5 text-center font-bold">
              Évolution de la production (kg mg) et du quota (kg mg/jour)
            </div>
            <div className="grid grid-cols-3 gap-4 p-2 font-mono text-[10px] tabular-nums">
              <div className="space-y-0.5">
                <div className="flex justify-between">
                  <span className="font-sans font-semibold">Quota</span>
                  <span>
                    {fmtNum(plq.quotaBaseKgMgDay, 2)} +2,80% <strong>{fmtNum(plq.quotaEffectiveKgMgDay, 2)}</strong>
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-sans">Tolérance (+)</span>
                  <span>{fmtNum(plq.tolerancePlusKg)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-sans">Tolérance (-)</span>
                  <span>{fmtNum(plq.toleranceMinusKg)}</span>
                </div>
              </div>
              <div className="space-y-0.5">
                <div className="flex justify-between">
                  <span className="font-sans">Production</span>
                  <span>{fmtNum(plq.monthProductionKgMg)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-sans">Droit de produire mensuel</span>
                  <span>{fmtNum(plq.monthRightToProduceKgMg)}</span>
                </div>
                <div className="flex justify-between font-semibold">
                  <span className="font-sans">Écart mensuel</span>
                  <span>
                    {plq.monthVarianceKgMg} ({plq.monthVarianceKgMg < 0 ? 'Sous-production' : 'Surproduction'})
                  </span>
                </div>
              </div>
              <div className="space-y-0.5">
                <div className="flex justify-between">
                  <span className="font-sans">Tolérance utilisée début</span>
                  <span>{plq.toleranceUsedStartKg}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-sans">S’ajoute au cumulatif</span>
                  <span>{plq.monthVarianceKgMg}</span>
                </div>
                <div className="flex justify-between font-semibold">
                  <span className="font-sans">Tolérance utilisée fin</span>
                  <span>{plq.toleranceUsedEndKg}</span>
                </div>
              </div>
            </div>
          </div>

          {/* SNG, Quality History, Estimation (Left) & Deductions, Adjustments, Payment Summary (Right) */}
          <div className="mt-2 grid grid-cols-12 gap-2">
            <div className="col-span-5 flex flex-col gap-2">
              <div className="border border-slate-800">
                <div className="border-b border-slate-800 bg-slate-100 py-0.5 text-center font-bold">
                  Solides non gras (SNG)
                </div>
                <div className="p-1.5 font-mono text-[10px] tabular-nums">
                  <div className="grid grid-cols-5 font-sans font-semibold">
                    <span>Prod. intraquota</span>
                    <span className="text-right">SNG/G</span>
                    <span className="text-right">Gras</span>
                    <span className="text-right">Prot.</span>
                    <span className="text-right">SNG kg</span>
                  </div>
                  <div className="grid grid-cols-5">
                    <span className="font-sans">Ce mois</span>
                    <span className="text-right">{plq.ratioSngPerG.toFixed(2)}</span>
                    <span className="text-right">{fmtNum(plq.fatKgMonth)}</span>
                    <span className="text-right">{fmtNum(plq.proteinNiv1Kg + plq.proteinNiv2Kg)}</span>
                    <span className="text-right">
                      {fmtNum(plq.proteinNiv1Kg + plq.proteinNiv2Kg + plq.lactoseNiv1Kg + plq.lactoseNiv2Kg)}
                    </span>
                  </div>
                  <div className="mt-1 grid grid-cols-5 text-slate-600">
                    <span className="col-span-3 font-sans">Ratio mensuel marché</span>
                    <span className="text-right">2,20</span>
                    <span className="text-right"></span>
                  </div>
                  <div className="grid grid-cols-5 font-semibold">
                    <span className="col-span-2 font-sans">SNG intra niv. 2</span>
                    <span className="text-right">{Math.max(0, plq.ratioSngPerG - 2.2).toFixed(2)}</span>
                    <span className="text-right">{plq.proteinNiv2Kg}</span>
                    <span className="text-right">{plq.proteinNiv2Kg + plq.lactoseNiv2Kg}</span>
                  </div>
                </div>
              </div>

              <div className="border border-slate-800 p-1.5 text-center">
                <div className="border-b border-slate-300 pb-0.5 font-bold">Pénalités qualité mensuelles</div>
                <div className="py-1.5 text-slate-700">
                  {profile.somaticCellAvg <= 400 ? 'Aucune pénalité' : 'Alerte dépassement seuil CCS (> 400 000)'}
                </div>
              </div>

              <div className="border border-slate-800">
                <div className="border-b border-slate-800 bg-slate-100 py-0.5 text-center font-bold">
                  Historique de qualité
                </div>
                <table className="w-full font-mono text-[9.5px] tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-400 font-sans">
                      <th className="px-1.5 py-0.5 text-left">Mois</th>
                      <th className="px-1 text-right">BT (000/ml)</th>
                      <th className="px-1 text-right">CS (000/ml)</th>
                      <th className="px-1 text-center">Antib.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {plq.qualityHistory12Months.map((q) => (
                      <tr key={q.label} className="border-b border-slate-100">
                        <td className="px-1.5 py-0.2 font-sans">{q.label}</td>
                        <td className="px-1 text-right">{q.bt}</td>
                        <td className="px-1 text-right">{q.cs}</td>
                        <td className="px-1 text-center">{q.antib}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border border-slate-800 p-1.5">
                <div className="border-b border-slate-300 pb-0.5 text-center font-bold">
                  Estimation du quota en litres / jour
                </div>
                <div className="mt-1 flex justify-between font-mono text-[10px] tabular-nums">
                  <span className="font-sans">Estimation du quota*</span>
                  <span className="font-bold">{fmtNum(plq.estimatedQuotaLitresDay)} litres / jour</span>
                </div>
              </div>
            </div>

            <div className="col-span-7 flex flex-col gap-2">
              <div className="border border-slate-800">
                <div className="border-b border-slate-800 bg-slate-100 py-0.5 text-center font-bold">
                  Déductions
                </div>
                <table className="w-full font-mono text-[9.5px] tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-400 font-sans">
                      <th className="px-1.5 py-0.5 text-left">Poste</th>
                      <th className="px-1 text-right">Taux</th>
                      <th className="px-1 text-right">Quantité</th>
                      <th className="px-1 text-right">Ce mois</th>
                      <th className="px-1.5 text-right">12 mois</th>
                    </tr>
                  </thead>
                  <tbody>
                    {plq.deductions.map((d) => (
                      <tr key={d.label} className="border-b border-slate-100">
                        <td className="px-1.5 py-0.5 font-sans">{d.label}</td>
                        <td className="px-1 text-right">{d.rateLabel}</td>
                        <td className="px-1 text-right">{d.quantityLabel}</td>
                        <td className="px-1 text-right">{fmtMoney(d.monthAmount)}</td>
                        <td className="px-1.5 text-right">{fmtMoney(d.yearAmount)}</td>
                      </tr>
                    ))}
                    <tr className="border-t border-slate-400 font-semibold">
                      <td colSpan={3} className="px-1.5 py-0.5 text-right font-sans">Sous-total</td>
                      <td className="px-1 text-right">{fmtMoney(plq.deductionsSubTotalMonth)}</td>
                      <td className="px-1.5 text-right">{fmtMoney(plq.deductionsSubTotal12Months)}</td>
                    </tr>
                    <tr>
                      <td colSpan={3} className="px-1.5 py-0.5 text-right font-sans">TPS - 822301172</td>
                      <td className="px-1 text-right">{fmtMoney(plq.tpsMonth)}</td>
                      <td className="px-1.5 text-right">{fmtMoney(plq.tps12Months)}</td>
                    </tr>
                    <tr>
                      <td colSpan={3} className="px-1.5 py-0.5 text-right font-sans">TVQ - 1220905221</td>
                      <td className="px-1 text-right">{fmtMoney(plq.tvqMonth)}</td>
                      <td className="px-1.5 text-right">{fmtMoney(plq.tvq12Months)}</td>
                    </tr>
                    <tr className="border-t border-slate-800 bg-slate-50 font-bold">
                      <td colSpan={3} className="px-1.5 py-0.5 text-right font-sans">Total</td>
                      <td className="px-1 text-right">{fmtMoney(plq.deductionsTotalMonth)}</td>
                      <td className="px-1.5 text-right">{fmtMoney(plq.deductionsTotal12Months)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="border border-slate-800 p-1.5">
                <div className="border-b border-slate-300 pb-0.5 text-center font-bold">Ajustements</div>
                <div className="mt-1 flex justify-between font-mono text-[10px] tabular-nums">
                  <span className="font-sans">Lactanet - Analyse UréLab / Profilab</span>
                  <span>{fmtMoney(plq.lactanetAdjustmentMonth)}</span>
                </div>
              </div>

              <div className="border border-slate-800">
                <div className="border-b border-slate-800 bg-slate-100 py-0.5 text-center font-bold">
                  Sommaire du paiement
                </div>
                <table className="w-full font-mono text-[10px] tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-400 font-sans">
                      <th className="px-1.5 py-0.5 text-left"></th>
                      <th className="px-1 text-right">Ce mois ($)</th>
                      <th className="px-1 text-right">$/hl</th>
                      <th className="px-1 text-right">12 mois ($)</th>
                      <th className="px-1.5 text-right">$/hl</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-1.5 py-0.5 font-sans">Total intraquota 1 et 2</td>
                      <td className="px-1 text-right">{fmtMoney(plq.grossTotalMonth - plq.qualityBonusAmount)}</td>
                      <td className="px-1 text-right">
                        {fmtMoney(((plq.grossTotalMonth - plq.qualityBonusAmount) / plq.totalLitresMonth) * 100)}
                      </td>
                      <td className="px-1 text-right">{fmtMoney(plq.grossTotal12Months - plq.qualityBonusAmount * 12)}</td>
                      <td className="px-1.5 text-right">
                        {fmtMoney(((plq.grossTotal12Months - plq.qualityBonusAmount * 12) / plq.totalLitres12Months) * 100)}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-1.5 py-0.5 font-sans">Primes qualité</td>
                      <td className="px-1 text-right">{fmtMoney(plq.qualityBonusAmount)}</td>
                      <td className="px-1 text-right">{fmtMoney(plq.qualityBonusRatePerHl)}</td>
                      <td className="px-1 text-right">{fmtMoney(plq.qualityBonusAmount * 12)}</td>
                      <td className="px-1.5 text-right">{fmtMoney(plq.qualityBonusRatePerHl)}</td>
                    </tr>
                    <tr className="border-t border-slate-400 font-semibold">
                      <td className="px-1.5 py-0.5 font-sans">Montant total</td>
                      <td className="px-1 text-right">{fmtMoney(plq.grossTotalMonth)}</td>
                      <td className="px-1 text-right">{fmtMoney((plq.grossTotalMonth / plq.totalLitresMonth) * 100)}</td>
                      <td className="px-1 text-right">{fmtMoney(plq.grossTotal12Months)}</td>
                      <td className="px-1.5 text-right">{fmtMoney((plq.grossTotal12Months / plq.totalLitres12Months) * 100)}</td>
                    </tr>
                    <tr>
                      <td className="px-1.5 py-0.5 font-sans">- Déductions</td>
                      <td className="px-1 text-right">{fmtMoney(plq.deductionsTotalMonth)}</td>
                      <td className="px-1 text-right">{fmtMoney((plq.deductionsTotalMonth / plq.totalLitresMonth) * 100)}</td>
                      <td className="px-1 text-right">{fmtMoney(plq.deductionsTotal12Months)}</td>
                      <td className="px-1.5 text-right">{fmtMoney((plq.deductionsTotal12Months / plq.totalLitres12Months) * 100)}</td>
                    </tr>
                    <tr className="border-t border-slate-300 font-semibold">
                      <td className="px-1.5 py-0.5 font-sans">Total net</td>
                      <td className="px-1 text-right">{fmtMoney(plq.netTotalMonth)}</td>
                      <td className="px-1 text-right">{fmtMoney((plq.netTotalMonth / plq.totalLitresMonth) * 100)}</td>
                      <td className="px-1 text-right">{fmtMoney(plq.netTotal12Months)}</td>
                      <td className="px-1.5 text-right">{fmtMoney((plq.netTotal12Months / plq.totalLitres12Months) * 100)}</td>
                    </tr>
                    <tr>
                      <td className="px-1.5 py-0.5 font-sans">- À compte</td>
                      <td className="px-1 text-right">{fmtMoney(plq.advancePaymentMonth)}</td>
                      <td colSpan={3}></td>
                    </tr>
                    <tr>
                      <td className="px-1.5 py-0.5 font-sans">+ Ajustements</td>
                      <td className="px-1 text-right">{fmtMoney(plq.lactanetAdjustmentMonth)}</td>
                      <td colSpan={3}></td>
                    </tr>
                    <tr className="border-t-2 border-slate-800 bg-slate-100 font-bold">
                      <td className="px-1.5 py-1 font-sans">= MONTANT NET</td>
                      <td className="px-1 py-1 text-right">{fmtMoney(plq.finalBalancePaidMonth)}</td>
                      <td colSpan={3}></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Bottom chart: Évolution de la production par rapport au quota */}
          <div className="mt-2 border border-slate-800">
            <div className="border-b border-slate-800 bg-slate-100 py-0.5 text-center font-bold">
              Évolution de la production par rapport au quota (kg mg)
            </div>
            <div className="p-2">
              <svg viewBox="0 0 820 110" className="h-24 w-full">
                {/* Tolerance bounds */}
                <line x1="40" y1="15" x2="800" y2="15" stroke="#475569" strokeDasharray="5 3" strokeWidth="1" />
                <line x1="40" y1="55" x2="800" y2="55" stroke="#94a3b8" strokeWidth="1" />
                <line x1="40" y1="95" x2="800" y2="95" stroke="#475569" strokeDasharray="5 3" strokeWidth="1" />
                <text x="4" y="18" fontSize="8" fill="#334155">+{plq.tolerancePlusKg}</text>
                <text x="18" y="58" fontSize="8" fill="#334155">0</text>
                <text x="4" y="98" fontSize="8" fill="#334155">{plq.toleranceMinusKg}</text>
                {(() => {
                  const series = [...plq.qualityHistory12Months].reverse();
                  let cum = plq.toleranceUsedStartKg;
                  const maxAbs = Math.max(Math.abs(plq.toleranceMinusKg), plq.tolerancePlusKg, 500);
                  const pts = series.map((m, idx) => {
                    cum = Math.max(-maxAbs * 0.9, Math.min(maxAbs * 0.9, cum + (m.prodKgMg - m.quotaKgMg) * 0.35));
                    const x = 55 + idx * 66;
                    const y = 55 - (cum / maxAbs) * 40;
                    return `${x},${y.toFixed(1)}`;
                  });
                  return <polyline fill="none" stroke="#0f172a" strokeWidth="1.6" points={pts.join(' ')} />;
                })()}
              </svg>
              <div className="grid grid-cols-12 border-t border-slate-700 pt-1 text-center font-mono text-[9px] tabular-nums">
                {[...plq.qualityHistory12Months].reverse().map((m) => (
                  <div key={m.label} className="border-r border-slate-300 last:border-r-0">
                    <div className="font-sans text-[8px] text-slate-600">{m.label.split('-')[1]?.slice(0, 4)}</div>
                    <div className="font-semibold">{fmtNum(m.prodKgMg)}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          2. LACTANET RPT50060 — RÉSULTATS INDIVIDUELS (ALIGNÉ IMAGE 2)
         ============================================================ */}
      {subTab === 'rpt50060' && (
        <div className="print-only-full mx-auto max-w-[1060px] rounded border border-slate-300 bg-white p-5 text-[11px] text-slate-900 shadow-xs">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex max-w-xl border border-slate-900 text-xs">
                <div className="bg-black px-3 py-1 font-bold tracking-wide text-white">
                  CELLULES SOMATIQUES
                </div>
                <div className="flex-1 px-4 py-1 text-center font-medium">
                  Résultats individuels
                </div>
              </div>
              <div className="mt-3 grid grid-cols-12 gap-4 text-[11px]">
                <div className="col-span-4">
                  <div className="text-[9px] uppercase text-slate-500">NOM</div>
                  <div className="font-medium">{profile.name}</div>
                  <div>{profile.managerName}</div>
                </div>
                <div className="col-span-3">
                  <div className="text-[9px] uppercase text-slate-500">NUMÉRO du TROUPEAU</div>
                  <div className="font-mono font-semibold">{lactanet.herdNumber}</div>
                </div>
                <div className="col-span-2">
                  <div className="text-[9px] uppercase text-slate-500">PAGE</div>
                  <div className="font-mono">
                    {cowPage + 1} de {totalPages}
                  </div>
                </div>
                <div className="col-span-3">
                  <div className="text-[9px] uppercase text-slate-500">DATE du TEST</div>
                  <div className="font-mono font-medium">{lactanet.testDateLabel}</div>
                  <div className="mt-1 text-[9px] uppercase text-slate-500">SERVICE</div>
                  <div>{lactanet.serviceType}</div>
                </div>
              </div>
            </div>
            {/* Lactanet droplet arc mark */}
            <div className="flex flex-col items-end pl-4">
              <svg width="72" height="44" viewBox="0 0 72 44" aria-label="Lactanet">
                <circle cx="24" cy="14" r="3" fill="#0ea5a4" />
                <circle cx="33" cy="10" r="3.2" fill="#0284c7" />
                <circle cx="43" cy="11" r="3.4" fill="#1d4ed8" />
                <circle cx="52" cy="16" r="3.8" fill="#1e3a8a" />
                <circle cx="56" cy="24" r="4.2" fill="#1e3a8a" />
                <circle cx="52" cy="33" r="4.6" fill="#334155" />
                <text x="6" y="30" fontSize="11" fontWeight="700" fill="#1e3a8a">Lactanet</text>
              </svg>
            </div>
          </div>

          <div className="no-print mt-3 flex items-center justify-between border-y border-slate-200 bg-slate-50 px-3 py-1.5 text-xs">
            <span>
              Total troupeau en contrôle : <strong className="font-mono">{lactanet.totalCowsTested}</strong> vaches
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={cowPage === 0}
                onClick={() => setCowPage((p) => Math.max(0, p - 1))}
                className="rounded border border-slate-300 bg-white px-2 py-0.5 disabled:opacity-40"
              >
                Précédent
              </button>
              <span className="font-mono">
                Page {cowPage + 1}/{totalPages}
              </span>
              <button
                type="button"
                disabled={cowPage >= totalPages - 1}
                onClick={() => setCowPage((p) => Math.min(totalPages - 1, p + 1))}
                className="rounded border border-slate-300 bg-white px-2 py-0.5 disabled:opacity-40"
              >
                Suivant
              </button>
            </div>
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse font-mono text-[10px] tabular-nums">
              <thead>
                <tr className="border-y-2 border-slate-900 font-sans text-[9.5px]">
                  <th className="py-1 text-left">Nom de la vache / # cou</th>
                  <th className="px-1 py-1 text-center"># lact</th>
                  <th className="px-1 py-1 text-center">JEL</th>
                  <th className="px-1 py-1 text-center">% CCS</th>
                  {['06 Nov', '29 Sep', '26 Aoû', '21 Jul', '17 Jun', '19 Mai', '09 Avr', '10 Mar', '06 Fév', '09 Jan', '28 Nov', '16 Oct'].map(
                    (d) => (
                      <th key={d} className="px-1 py-1 text-right">
                        {d}
                      </th>
                    )
                  )}
                  <th className="border-l border-slate-400 px-1.5 py-1 text-right">Cour</th>
                  <th className="px-1.5 py-1 text-right">Préc</th>
                </tr>
              </thead>
              <tbody>
                {pagedCows.map((cow) => (
                  <tr key={cow.neckNumber} className="border-b border-slate-200 hover:bg-slate-50">
                    <td className="py-1 font-sans">
                      <div className="flex items-baseline justify-between gap-2 pr-2">
                        <span className="font-semibold text-slate-900">{cow.name}</span>
                        <span className="font-mono text-[9.5px] text-slate-600">{cow.neckNumber}</span>
                      </div>
                    </td>
                    <td className="px-1 text-center">{cow.lactationNumber}</td>
                    <td className="px-1 text-center">{cow.daysInMilk}</td>
                    <td className="px-1 text-center">{cow.pctHerdCcs > 0 ? cow.pctHerdCcs : ''}</td>
                    {cow.monthlyTests.map((t, idx) => (
                      <td key={idx} className="px-1 py-0.5 text-right leading-tight">
                        {t.ccs === null ? (
                          <span className="font-sans text-[9.5px] text-slate-500">{t.status ?? 'Tarie'}</span>
                        ) : (
                          <div>
                            <div className={t.ccs >= 200 ? 'font-bold text-slate-950' : ''}>{t.ccs}</div>
                            <div className="text-[9px] text-slate-600">{t.linearScore}</div>
                          </div>
                        )}
                      </td>
                    ))}
                    <td className="border-l border-slate-400 px-1.5 text-right leading-tight">
                      <div className="font-semibold">{cow.avgCurrentCcs}</div>
                      <div className="text-[9px] text-slate-600">{cow.avgCurrentPl}</div>
                    </td>
                    <td className="px-1.5 text-right leading-tight">
                      <div>{cow.avgPrevCcs}</div>
                      <div className="text-[9px] text-slate-600">{cow.avgPrevPl}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-2 flex items-center justify-between border-t border-slate-800 pt-1 text-[9px] text-slate-600">
            <span>RPT50060 v2.1</span>
            <span>MC = Mauvaise Condition, PAL = Pas assez de lait, TF = Trop Fraîche, Tarie</span>
            <span>{lactanet.totalCowsTested}</span>
          </div>
        </div>
      )}

      {/* ============================================================
          3. LACTANET RPT50140 — SOMMAIRE DU TROUPEAU (ALIGNÉ IMAGE 3)
         ============================================================ */}
      {subTab === 'rpt50140' && (
        <div className="print-only-full mx-auto max-w-[1060px] rounded border border-slate-300 bg-white p-5 text-[11px] text-slate-900 shadow-xs">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex max-w-xl border border-slate-900 text-xs">
                <div className="bg-black px-3 py-1 font-bold tracking-wide text-white">
                  CELLULES SOMATIQUES
                </div>
                <div className="flex-1 px-4 py-1 text-center font-medium">
                  Sommaire du troupeau
                </div>
              </div>
              <div className="mt-3 grid grid-cols-12 gap-4 text-[11px]">
                <div className="col-span-4">
                  <div className="text-[9px] uppercase text-slate-500">NOM</div>
                  <div className="font-medium">{profile.name}</div>
                  <div>{profile.managerName}</div>
                </div>
                <div className="col-span-3">
                  <div className="text-[9px] uppercase text-slate-500">NUMÉRO du TROUPEAU</div>
                  <div className="font-mono font-semibold">{lactanet.herdNumber}</div>
                </div>
                <div className="col-span-2">
                  <div className="text-[9px] uppercase text-slate-500">PAGE</div>
                  <div className="font-mono">1 de 1</div>
                </div>
                <div className="col-span-3">
                  <div className="text-[9px] uppercase text-slate-500">DATE du TEST</div>
                  <div className="font-mono font-medium">{lactanet.testDateLabel}</div>
                  <div className="mt-1 text-[9px] uppercase text-slate-500">SERVICE</div>
                  <div>{lactanet.serviceType}</div>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end pl-4">
              <svg width="72" height="44" viewBox="0 0 72 44" aria-label="Lactanet">
                <circle cx="24" cy="14" r="3" fill="#0ea5a4" />
                <circle cx="33" cy="10" r="3.2" fill="#0284c7" />
                <circle cx="43" cy="11" r="3.4" fill="#1d4ed8" />
                <circle cx="52" cy="16" r="3.8" fill="#1e3a8a" />
                <circle cx="56" cy="24" r="4.2" fill="#1e3a8a" />
                <circle cx="52" cy="33" r="4.6" fill="#334155" />
                <text x="6" y="30" fontSize="11" fontWeight="700" fill="#1e3a8a">Lactanet</text>
              </svg>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-12 gap-4">
            {/* Left: Sommaire du troupeau blue boxed table + horizontal CCS bars */}
            <div className="col-span-8">
              <div className="mb-1 text-xs font-bold">SOMMAIRE DU TROUPEAU</div>
              <div className="border-2 border-blue-700">
                <div className="grid grid-cols-12 border-b-2 border-blue-700 text-center text-[9.5px] font-semibold">
                  <div className="col-span-2 border-r border-blue-700 py-2">Date du test</div>
                  <div className="col-span-1 border-r border-blue-700 py-2">PL moyen</div>
                  <div className="col-span-1 border-r border-blue-700 py-2">CCS 000</div>
                  <div className="col-span-2 border-r border-blue-700">
                    <div className="border-b border-blue-700 py-0.5">&gt; PL 4 ou 200 000</div>
                    <div className="grid grid-cols-2">
                      <span className="border-r border-blue-700 py-0.5">Vaches</span>
                      <span className="py-0.5">%</span>
                    </div>
                  </div>
                  <div className="col-span-6 px-2 py-1 text-left">
                    <div className="flex justify-between text-[8.5px]">
                      <span>PL Moyen du troupeau (trait noir)</span>
                      <span>CCS moyen 000 (barres)</span>
                    </div>
                    <div className="mt-1 flex justify-between font-mono text-[8px] text-slate-600">
                      <span>0</span><span>100</span><span>200</span><span>300</span><span>400</span><span>500</span>
                    </div>
                  </div>
                </div>

                <div className="relative">
                  {lactanet.summary12Months.map((row, idx) => (
                    <div
                      key={row.testDate}
                      className={`grid grid-cols-12 items-center border-b border-blue-100 font-mono text-[10px] tabular-nums last:border-b-0 ${
                        idx === 0 ? 'font-bold' : ''
                      }`}
                    >
                      <div className="col-span-2 border-r border-blue-700 px-1.5 py-0.5 font-sans">{row.testDate}</div>
                      <div className="col-span-1 border-r border-blue-700 px-1 py-0.5 text-center">{row.avgPl.toFixed(1)}</div>
                      <div className="col-span-1 border-r border-blue-700 px-1 py-0.5 text-center">{row.avgCcs}</div>
                      <div className="col-span-1 border-r border-blue-700 px-1 py-0.5 text-center">{row.cowsOverPl4}</div>
                      <div className="col-span-1 border-r border-blue-700 px-1 py-0.5 text-center">{row.pctOverPl4}</div>
                      <div className="col-span-6 relative px-2 py-0.5">
                        <div
                          className="h-3 bg-sky-300/80"
                          style={{ width: `${Math.min(100, (row.avgCcs / 500) * 100)}%` }}
                        />
                        {/* Quebec avg line (189) */}
                        <div
                          className="pointer-events-none absolute top-0 bottom-0 border-l-2 border-slate-900"
                          style={{ left: `${(lactanet.quebecAvgCcs / 500) * 100}%` }}
                        />
                        {/* Reference 400 line */}
                        <div
                          className="pointer-events-none absolute top-0 bottom-0 border-l border-slate-500"
                          style={{ left: `${(lactanet.referenceCcs / 500) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-1 flex justify-end gap-6 text-[9.5px] text-slate-700">
                <span><strong>|</strong> Québec CCS moyen ({lactanet.quebecAvgCcs})</span>
                <span>| CCS de référence ({lactanet.referenceCcs})</span>
              </div>
            </div>

            {/* Right: Profil du troupeau 4x4 blue grid */}
            <div className="col-span-4">
              <div className="mb-1 text-xs font-bold">PROFIL DU TROUPEAU</div>
              <div className="grid grid-cols-5 text-center text-[9.5px] font-semibold text-slate-700">
                <div className="text-left">JEL</div>
                <div>1re</div>
                <div>2e</div>
                <div>3e +</div>
                <div>Total</div>
              </div>
              <div className="border-2 border-blue-700 font-mono tabular-nums">
                {(
                  [
                    { label: 'Début (<100)', row: lactanet.profileMatrix.early, isTotal: false },
                    { label: 'Milieu (100-200)', row: lactanet.profileMatrix.mid, isTotal: false },
                    { label: 'Fin (>200)', row: lactanet.profileMatrix.late, isTotal: false },
                    { label: 'Total', row: lactanet.profileMatrix.total, isTotal: true },
                  ] as const
                ).map((stage) => (
                  <div key={stage.label} className="grid grid-cols-5 border-b border-blue-700 last:border-b-0">
                    <div className="flex items-center border-r border-blue-700 bg-slate-50 px-1 py-2 font-sans text-[8.5px] font-medium">
                      {stage.label}
                    </div>
                    {stage.row.map((cell, cIdx) => {
                      const highlight = stage.isTotal && cIdx === 3;
                      return (
                        <div
                          key={cIdx}
                          className={`flex flex-col justify-between border-r border-blue-700 p-1.5 last:border-r-0 ${
                            highlight ? 'bg-blue-700 text-white' : ''
                          }`}
                        >
                          <span className="text-left text-[11px] font-bold">{cell.avgPl.toFixed(1)}</span>
                          <span className="text-right text-[10px]">{cell.cowCount}</span>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
              <div className="mt-1 flex justify-between text-[9px] text-slate-600">
                <span>Haut-gauche : Pointage linéaire</span>
                <span>Bas-droite : Vaches</span>
              </div>
            </div>
          </div>

          {/* Bottom bar charts: % > PL 4 ou 200 000 */}
          <div className="mt-5">
            <div className="mb-2 text-xs font-bold">
              POURCENTAGE DU GROUPE &gt; PL 4 OU 200 000 (5 DERNIERS TESTS)
            </div>
            <div className="grid grid-cols-3 gap-4 border-t border-slate-300 pt-3">
              {[
                { title: '1re lactation', values: lactanet.pctOverPl4ByLactation.lact1 },
                { title: '2e lactation', values: lactanet.pctOverPl4ByLactation.lact2 },
                { title: '3e lactation et +', values: lactanet.pctOverPl4ByLactation.lact3Plus },
              ].map((grp) => (
                <div key={grp.title} className="border border-slate-200 p-2">
                  <div className="mb-2 text-center text-[10px] font-bold">{grp.title}</div>
                  <div className="flex h-24 items-end justify-around gap-2 border-b border-slate-400 px-2">
                    {grp.values.map((pct, i) => (
                      <div key={i} className="flex flex-1 flex-col items-center">
                        <span className="mb-0.5 font-mono text-[8.5px]">{pct}%</span>
                        <div
                          className="w-full max-w-[20px] bg-slate-800"
                          style={{ height: `${Math.max(2, Math.min(72, pct * 0.9))}px` }}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="mt-1 flex justify-around font-sans text-[8.5px] text-slate-600">
                    <span>Jul</span><span>Aoû</span><span>Sep</span><span>Oct</span><span>Nov</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 flex justify-between border-t border-slate-800 pt-1 text-[9px] text-slate-600">
            <span>RPT50140 v2.2</span>
            <span>Le CCS maximum rapporté est de 9999 (000/ml).</span>
          </div>
        </div>
      )}
    </div>
  );
};
