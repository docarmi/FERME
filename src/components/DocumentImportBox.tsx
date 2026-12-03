import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  FileUp,
  Loader2,
  Sparkles,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import { DairyFarmProfile, SwineFarmProfile } from '../types/farm';

export interface DocumentImportResult<T> {
  profile: T;
  summary: string;
  detectedFields: string[];
  assumptions: string[];
  parsedSources: string[];
  autoCreate: boolean;
}

interface DocumentImportBoxProps {
  targetType: 'dairy' | 'swine';
  nextRank?: number;
  onExtracted: (
    result: DocumentImportResult<DairyFarmProfile | SwineFarmProfile>
  ) => void;
}

interface QueuedFile {
  id: string;
  file: File;
}

const ACCEPTED_EXT = '.xlsx,.xls,.csv,.docx,.doc,.pdf,.txt';
const MAX_FILE_BYTES = 15 * 1024 * 1024;
const MAX_TOTAL_BYTES = 24 * 1024 * 1024;

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = typeof reader.result === 'string' ? reader.result : '';
      const idx = res.indexOf(',');
      resolve(idx >= 0 ? res.slice(idx + 1) : res);
    };
    reader.onerror = () => reject(new Error(`Impossible de lire le fichier « ${file.name} ».`));
    reader.readAsDataURL(file);
  });
}

function getFileBadge(name: string): { label: string; colorClass: string } {
  const lower = name.toLowerCase();
  if (lower.endsWith('.pdf')) {
    return { label: 'PDF', colorClass: 'bg-red-50 text-red-700 border-red-200' };
  }
  if (lower.endsWith('.xlsx') || lower.endsWith('.xls') || lower.endsWith('.csv') || lower.endsWith('.ods')) {
    return { label: 'Excel', colorClass: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
  }
  if (lower.endsWith('.docx') || lower.endsWith('.doc')) {
    return { label: 'Word', colorClass: 'bg-blue-50 text-blue-700 border-blue-200' };
  }
  return { label: 'Doc', colorClass: 'bg-slate-100 text-slate-700 border-slate-200' };
}

export const DocumentImportBox: React.FC<DocumentImportBoxProps> = ({
  targetType,
  nextRank = 18,
  onExtracted,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [queuedFiles, setQueuedFiles] = useState<QueuedFile[]>([]);
  const [instructions, setInstructions] = useState('');
  const [autoCreate, setAutoCreate] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisNote, setAnalysisNote] = useState<{
    summary: string;
    detectedFields: string[];
    assumptions: string[];
  } | null>(null);

  const addFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    setAnalysisNote(null);

    const incoming: QueuedFile[] = [];
    let runningBytes = queuedFiles.reduce((s, q) => s + q.file.size, 0);

    for (const file of Array.from(fileList)) {
      const lower = file.name.toLowerCase();
      const validExt = ['.xlsx', '.xls', '.csv', '.ods', '.docx', '.doc', '.pdf', '.txt'].some((ext) =>
        lower.endsWith(ext)
      );
      if (!validExt) {
        setError(`Format non pris en charge pour « ${file.name} ». Utilisez Excel (.xlsx, .xls, .csv), Word (.docx) ou PDF.`);
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        setError(`Le fichier « ${file.name} » dépasse la limite de 15 Mo.`);
        continue;
      }
      if (runningBytes + file.size > MAX_TOTAL_BYTES) {
        setError('La taille totale des fichiers dépasse 24 Mo.');
        continue;
      }
      runningBytes += file.size;
      incoming.push({
        id: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        file,
      });
    }

    if (incoming.length > 0) {
      setQueuedFiles((prev) => [...prev, ...incoming]);
    }
  };

  const handleAnalyze = async () => {
    if (queuedFiles.length === 0) {
      setError('Sélectionnez au moins un fichier Excel, Word ou PDF à analyser.');
      return;
    }

    setAnalyzing(true);
    setError(null);
    setAnalysisNote(null);

    try {
      const encodedFiles = await Promise.all(
        queuedFiles.map(async ({ file }) => ({
          fileName: file.name,
          mimeType: file.type || 'application/octet-stream',
          base64Data: await readFileAsBase64(file),
        }))
      );

      const res = await fetch('/api/farms/import-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetType,
          nextRank,
          instructions: instructions.trim() || undefined,
          files: encodedFiles,
        }),
      });

      const rawText = await res.text();
      let data: Record<string, unknown> = {};
      try {
        data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
      } catch {
        if (res.status === 504 || res.status === 502 || rawText.toLowerCase().includes('timeout')) {
          throw new Error(
            'Le délai d’analyse du serveur a été dépassé (document trop volumineux ou service temporairement lent). Réessayez ou exportez le document en PDF.'
          );
        }
        throw new Error(rawText.slice(0, 200) || `Erreur serveur HTTP ${res.status}`);
      }

      if (!res.ok) {
        throw new Error(String(data.error || 'Échec de l’analyse du document.'));
      }

      const summary = String(data.summary ?? '');
      const detectedFields = Array.isArray(data.detectedFields) ? (data.detectedFields as string[]) : [];
      const assumptions = Array.isArray(data.assumptions) ? (data.assumptions as string[]) : [];
      const parsedSources = Array.isArray(data.parsedSources) ? (data.parsedSources as string[]) : [];

      setAnalysisNote({
        summary,
        detectedFields,
        assumptions,
      });

      onExtracted({
        profile: data.profile as DairyFarmProfile | SwineFarmProfile,
        summary,
        detectedFields,
        assumptions,
        parsedSources,
        autoCreate,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inattendue lors de l’analyse.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1E3A5F] text-white">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900">
              Création par document (Excel, Word, PDF) — Analyse IA
            </div>
            <div className="text-[11px] text-slate-600">
              Téléversez un relevé PLQ, rapport Lactanet, bilan financier, budget Excel ou fiche Word (.xlsx, .xls, .csv, .docx, .pdf)
            </div>
          </div>
        </div>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          addFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={`mt-3 flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-4 text-center transition-colors ${
          isDragging
            ? 'border-[#1E3A5F] bg-blue-100/60'
            : 'border-slate-300 bg-white hover:border-[#1E3A5F] hover:bg-slate-50'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPTED_EXT}
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = '';
          }}
          className="hidden"
        />
        <FileUp className="h-5 w-5 text-[#1E3A5F]" />
        <p className="mt-1.5 text-xs font-medium text-slate-800">
          Glissez-déposez vos fichiers ici ou <span className="text-[#1E3A5F] underline">parcourez votre ordinateur</span>
        </p>
        <p className="mt-0.5 text-[11px] text-slate-500">
          Excel (.xlsx, .xls, .csv) · Word (.docx) · PDF (.pdf) — Plusieurs fichiers possibles simultanément
        </p>
      </div>

      {/* File List */}
      {queuedFiles.length > 0 && (
        <div className="mt-2.5 space-y-1.5">
          {queuedFiles.map(({ id, file }) => {
            const badge = getFileBadge(file.name);
            return (
              <div
                key={id}
                className="flex items-center justify-between rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
              >
                <div className="flex min-w-0 items-center gap-2">
                  {badge.label === 'Excel' ? (
                    <FileSpreadsheet className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                  ) : (
                    <FileText className="h-3.5 w-3.5 shrink-0 text-slate-600" />
                  )}
                  <span className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${badge.colorClass}`}>
                    {badge.label}
                  </span>
                  <span className="truncate font-medium text-slate-800">{file.name}</span>
                  <span className="shrink-0 font-mono text-[10px] text-slate-400">
                    {(file.size / 1024).toFixed(0)} Ko
                  </span>
                </div>
                <button
                  type="button"
                  disabled={analyzing}
                  onClick={() => setQueuedFiles((prev) => prev.filter((item) => item.id !== id))}
                  className="ml-2 text-slate-400 hover:text-red-600 disabled:opacity-40"
                  title="Retirer le fichier"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Optional Instructions & Auto-create Toggle */}
      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-12 sm:items-center">
        <div className="sm:col-span-7">
          <input
            type="text"
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="Précision optionnelle pour l’IA (ex. utiliser l'année 2026, fusionner les 2 fichiers)..."
            className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#1E3A5F] focus:outline-none"
          />
        </div>
        <div className="flex items-center justify-end gap-2 sm:col-span-5">
          <button
            type="button"
            disabled={analyzing || queuedFiles.length === 0}
            onClick={handleAnalyze}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#1E3A5F] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#162d4a] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto cursor-pointer"
          >
            {analyzing ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Analyse IA en cours...
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                {autoCreate ? 'Analyser et créer la ferme' : 'Analyser et pré-remplir'}
              </>
            )}
          </button>
        </div>
      </div>

      <label className="mt-2.5 flex cursor-pointer items-center gap-2 text-[11px] text-slate-700">
        <input
          type="checkbox"
          checked={autoCreate}
          onChange={(e) => setAutoCreate(e.target.checked)}
          className="h-3.5 w-3.5 rounded border-slate-300 text-[#1E3A5F] focus:ring-[#1E3A5F]"
        />
        <span>
          Créer automatiquement la ferme dès l’analyse terminée (génère les livrables et l’ajoute au tableau)
        </span>
      </label>

      {error && (
        <div className="mt-2.5 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {analysisNote && (
        <div className="mt-2.5 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
          <div className="flex items-center gap-1.5 font-semibold">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
            <span>Extraction IA complétée</span>
          </div>
          <p className="mt-1 text-[11px] text-emerald-800">{analysisNote.summary}</p>
          {analysisNote.assumptions.length > 0 && (
            <p className="mt-1 text-[11px] text-emerald-700">
              <strong>Hypothèses appliquées :</strong> {analysisNote.assumptions.join(' · ')}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
