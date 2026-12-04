import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import mammoth from 'mammoth';
import * as XLSX from 'xlsx';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { FunctionDeclaration, Part } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '30mb' }));

function getAiClient() {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function generateContentWithRetry(
  params: Parameters<ReturnType<typeof getAiClient>['models']['generateContent']>[0],
  maxAttempts = 3
) {
  const ai = getAiClient();
  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await ai.models.generateContent(params);
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient =
        msg.includes('503') ||
        msg.includes('429') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('ECONNRESET');
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 800 * Math.pow(2, attempt - 1)));
    }
  }
  throw lastErr;
}

function formatGeminiError(err: unknown, fallback: string): string {
  const raw = err instanceof Error ? err.message : fallback;
  if (raw.includes('503') || raw.includes('UNAVAILABLE')) {
    return 'Le service IA est momentanément très sollicité (503). Veuillez réessayer dans quelques secondes.';
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return 'Limite de requêtes IA atteinte temporairement (429). Réessayez dans un instant.';
  }
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID')) {
    return 'Clé API Gemini invalide ou non autorisée. Vérifiez Settings > Secrets.';
  }
  return raw;
}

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

function matchQuebecRegion(input?: string): string {
  if (!input) return 'Montérégie';
  const norm = input.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  for (const r of REGIONS_QC) {
    const rNorm = r.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (norm.includes(rNorm) || rNorm.includes(norm)) return r;
  }
  if (norm.includes('st-hyacinthe') || norm.includes('saint-hyacinthe') || norm.includes('granby')) return 'Montérégie';
  if (norm.includes('drummond') || norm.includes('victoria') || norm.includes('nicolet')) return 'Centre-du-Québec';
  if (norm.includes('beauce') || norm.includes('levis') || norm.includes('montmagny')) return 'Chaudière-Appalaches';
  if (norm.includes('sherbrooke') || norm.includes('coaticook')) return 'Estrie';
  if (norm.includes('rimouski') || norm.includes('kamouraska')) return 'Bas-Saint-Laurent';
  if (norm.includes('lac-saint-jean') || norm.includes('saguenay') || norm.includes('alma')) return 'Saguenay–Lac-Saint-Jean';
  return 'Montérégie';
}

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  const n = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function normalizeRate(val: unknown, min: number, max: number, fallback: number): number {
  let n = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  if (n > 1 && n <= 100) n = n / 100;
  return Math.max(min, Math.min(max, Math.round(n * 10000) / 10000));
}

interface UploadedDocPayload {
  fileName: string;
  mimeType: string;
  base64Data: string;
}

async function buildGeminiPartsFromDocuments(files: UploadedDocPayload[]): Promise<{ parts: Part[]; parsedSources: string[] }> {
  const parts: Part[] = [];
  const parsedSources: string[] = [];

  for (const file of files) {
    const fileName = String(file.fileName || 'document');
    const lower = fileName.toLowerCase();
    const mime = String(file.mimeType || '').toLowerCase();
    const cleanBase64 = String(file.base64Data || '').replace(/^data:[^;]+;base64,/, '');

    if (!cleanBase64) {
      throw new Error(`Le fichier « ${fileName} » est vide ou illisible.`);
    }

    const buffer = Buffer.from(cleanBase64, 'base64');

    if (lower.endsWith('.pdf') || mime === 'application/pdf') {
      parts.push({ text: `=== DOCUMENT PDF : ${fileName} ===` });
      parts.push({
        inlineData: {
          mimeType: 'application/pdf',
          data: cleanBase64,
        },
      });
      parsedSources.push(`${fileName} (PDF)`);
    } else if (
      lower.endsWith('.xlsx') ||
      lower.endsWith('.xls') ||
      lower.endsWith('.csv') ||
      lower.endsWith('.ods') ||
      mime.includes('spreadsheet') ||
      mime.includes('excel') ||
      mime === 'text/csv'
    ) {
      const workbook = XLSX.read(buffer, { type: 'buffer' });
      const sheetTexts: string[] = [];
      for (const sheetName of workbook.SheetNames) {
        const sheet = workbook.Sheets[sheetName];
        if (!sheet) continue;
        const csvText = XLSX.utils.sheet_to_csv(sheet, { FS: ' | ', blankrows: false });
        if (csvText.trim()) {
          sheetTexts.push(`[Feuille : ${sheetName}]\n${csvText.slice(0, 35000)}`);
        }
      }
      if (sheetTexts.length === 0) {
        throw new Error(`Le classeur Excel « ${fileName} » ne contient aucune donnée lisible.`);
      }
      parts.push({
        text: `=== CLASSEUR EXCEL : ${fileName} ===\n${sheetTexts.join('\n\n').slice(0, 75000)}`,
      });
      parsedSources.push(`${fileName} (Excel, ${workbook.SheetNames.length} feuille(s))`);
    } else if (
      lower.endsWith('.docx') ||
      mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ) {
      const capturedImages: { mimeType: string; data: string }[] = [];
      let totalImgB64Len = 0;

      const htmlResult = await mammoth.convertToHtml(
        { buffer },
        {
          convertImage: mammoth.images.imgElement(async (image) => {
            try {
              const contentType = String(image.contentType || '').toLowerCase();
              if (
                ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'].includes(contentType) &&
                capturedImages.length < 4 &&
                totalImgB64Len < 2_400_000
              ) {
                const b64 = await image.read('base64');
                if (b64.length > 5_000 && b64.length < 1_400_000) {
                  capturedImages.push({
                    mimeType: contentType === 'image/jpg' ? 'image/jpeg' : contentType,
                    data: b64,
                  });
                  totalImgB64Len += b64.length;
                  return { src: `[Image-${capturedImages.length}]` };
                }
              }
            } catch {
              // ignore corrupt embedded image
            }
            return { src: '' };
          }),
        }
      );

      const cleanText = (htmlResult.value || '')
        .replace(/<\/tr>/gi, '\n')
        .replace(/<\/t[dh]>/gi, ' | ')
        .replace(/<\/(p|div|h[1-6]|li|blockquote)>/gi, '\n')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();

      let content = cleanText;
      if (!content) {
        const rawResult = await mammoth.extractRawText({ buffer });
        content = rawResult.value?.trim() || '';
      }
      if (!content && capturedImages.length === 0) {
        throw new Error(`Le document Word « ${fileName} » ne contient aucun texte ni image lisible.`);
      }
      if (content) {
        parts.push({
          text: `=== DOCUMENT WORD : ${fileName} ===\n${content.slice(0, 60000)}`,
        });
      }
      for (const img of capturedImages) {
        parts.push({
          inlineData: {
            mimeType: img.mimeType,
            data: img.data,
          },
        });
      }
      parsedSources.push(
        `${fileName} (Word .docx${capturedImages.length > 0 ? `, ${capturedImages.length} image(s)` : ''})`
      );
    } else if (lower.endsWith('.doc') || mime === 'application/msword') {
      // Best-effort extraction of printable text from legacy binary .doc
      const rawLatin = buffer.toString('latin1').replace(/[^\x20-\x7E\xA0-\xFF\r\n\t]/g, ' ');
      const cleaned = rawLatin.replace(/ {3,}/g, '\n').trim();
      if (cleaned.length < 40) {
        throw new Error(
          `Le format binaire ancien .doc (« ${fileName} ») n'a pas pu être lu directement. Enregistrez-le en .docx ou .pdf puis réessayez.`
        );
      }
      parts.push({
        text: `=== DOCUMENT WORD (.doc) : ${fileName} ===\n${cleaned.slice(0, 60000)}`,
      });
      parsedSources.push(`${fileName} (Word .doc)`);
    } else if (lower.endsWith('.txt') || mime.startsWith('text/')) {
      parts.push({
        text: `=== DOCUMENT TEXTE : ${fileName} ===\n${buffer.toString('utf8').slice(0, 60000)}`,
      });
      parsedSources.push(`${fileName} (Texte)`);
    } else {
      throw new Error(
        `Format non pris en charge pour « ${fileName} ». Utilisez un fichier Excel (.xlsx, .xls, .csv), Word (.docx) ou PDF (.pdf).`
      );
    }
  }

  return { parts, parsedSources };
}

const proposeDairyAdjustmentDecl: FunctionDeclaration = {
  name: 'proposeDairyAdjustment',
  description:
    'Propose un ajustement structuré sur une ferme laitière (quota, nombre de vaches, rendement/vache, CCS, superficies ou taux d’endettement) pour recalculer automatiquement PLQ, Lactanet, SIGA, États financiers et PAEF.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      farmId: {
        type: Type.STRING,
        description: 'Identifiant exact de la ferme ciblée (ex. ferme-04 ou maskita-ref).',
      },
      farmName: {
        type: Type.STRING,
        description: 'Nom lisible de la ferme ciblée.',
      },
      rationale: {
        type: Type.STRING,
        description: 'Explication pédagogique courte de l’ajustement proposé et de ses impacts attendus.',
      },
      cowsMilking: { type: Type.INTEGER, description: 'Nouveau nombre de vaches en lactation (optionnel).' },
      quotaKgMgPerDay: { type: Type.NUMBER, description: 'Nouveau quota en kg MG/jour (optionnel).' },
      milkPerCowKgYear: { type: Type.NUMBER, description: 'Nouveau rendement annuel par vache en kg (optionnel).' },
      somaticCellAvg: { type: Type.INTEGER, description: 'Nouveau CCS moyen en 000/ml (optionnel).' },
      debtRatio: { type: Type.NUMBER, description: 'Nouveau ratio d’endettement entre 0.05 et 0.85 (optionnel).' },
      forageHectares: { type: Type.NUMBER, description: 'Nouvelle superficie en fourrages en ha (optionnel).' },
      cornSilageHectares: { type: Type.NUMBER, description: 'Nouvelle superficie en maïs-ensilage en ha (optionnel).' },
      cornGrainHectares: { type: Type.NUMBER, description: 'Nouvelle superficie en maïs-grain en ha (optionnel).' },
    },
    required: ['farmId', 'farmName', 'rationale'],
  },
};

const proposeSwineAdjustmentDecl: FunctionDeclaration = {
  name: 'proposeSwineAdjustment',
  description:
    'Propose un ajustement sur une ferme porcine naisseur-finisseur (nombre de truies, porcs vendus/truie/an, superficies, prix du porc ou indice d’alimentation).',
  parameters: {
    type: Type.OBJECT,
    properties: {
      farmId: { type: Type.STRING, description: 'Identifiant exact de la ferme porcine.' },
      farmName: { type: Type.STRING, description: 'Nom de la ferme porcine.' },
      rationale: { type: Type.STRING, description: 'Explication courte de l’ajustement.' },
      sowsCount: { type: Type.INTEGER, description: 'Nouveau nombre de truies.' },
      pigsSoldPerSowYear: { type: Type.NUMBER, description: 'Porcs vendus par truie par année.' },
      marketHogPricePer100Kg: { type: Type.NUMBER, description: 'Prix du porc en $/100 kg carcasse.' },
      feedPriceIndex: { type: Type.NUMBER, description: 'Indice de coût des aliments (1.0 = base CRAAQ).' },
      cornGrainHectares: { type: Type.NUMBER, description: 'Superficie en maïs-grain (ha).' },
    },
    required: ['farmId', 'farmName', 'rationale'],
  },
};

const buildAnalyticalReportDecl: FunctionDeclaration = {
  name: 'buildAnalyticalReport',
  description:
    'Génère un tableau analytique ou comparatif structuré sur les fermes interrogées (ex. comparaison marge brute, endettement, CCS, bilan P2O5 PAEF).',
  parameters: {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING, description: 'Titre du rapport généré.' },
      columns: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: 'En-têtes des colonnes du tableau.',
      },
      rows: {
        type: Type.ARRAY,
        items: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        description: 'Lignes du tableau formatées proprement.',
      },
      conclusion: { type: Type.STRING, description: 'Synthèse pédagogique GTEA.' },
    },
    required: ['title', 'columns', 'rows', 'conclusion'],
  },
};

app.post('/api/farms/import-document', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'Clé GEMINI_API_KEY manquante côté serveur. Configurez-la dans Settings > Secrets.',
      });
      return;
    }

    const { targetType = 'dairy', files, instructions, nextRank = 17 } = req.body ?? {};
    if (!Array.isArray(files) || files.length === 0) {
      res.status(400).json({ error: 'Veuillez téléverser au moins un fichier Excel, Word ou PDF.' });
      return;
    }

    const { parts, parsedSources } = await buildGeminiPartsFromDocuments(files as UploadedDocPayload[]);

    const isSwine = targetType === 'swine';

    const promptText = isSwine
      ? `Analyse le(s) document(s) téléversé(s) (${parsedSources.join(', ')}) pour créer une fiche complète d'entreprise PORCINE NAISSEUR-FINISSEUR compatible avec le générateur budgétaire GTEA (ITAQ).
${instructions ? `Précisions supplémentaires de l'utilisateur : ${instructions}\n` : ''}
Extrais toutes les données présentes dans le document (nom de l'entreprise, région du Québec, nombre de truies, porcs vendus par truie/an, superficies en maïs-grain / soya / orge en hectares, prix du porc $/100 kg carcasse, indice de coût alimentaire, ratio d'endettement entre 0 et 0.9, taux d'intérêt).
Si certaines valeurs manquent dans le document, complète-les avec des paramètres réalistes du Québec (CRAAQ) cohérents avec la taille du troupeau détectée, et précise-le dans "assumptions".
Note: si les superficies sont en acres ou arpents, convertis-les en hectares (1 acre = 0.4047 ha, 1 arpent = 0.3419 ha).`
      : `Analyse le(s) document(s) téléversé(s) (${parsedSources.join(', ')}) pour créer une fiche complète de FERME LAITIÈRE compatible avec le générateur GTEA (ITAQ, SIGA, PLQ, Lactanet, PAEF).
${instructions ? `Précisions supplémentaires de l'utilisateur : ${instructions}\n` : ''}
Extrais toutes les informations disponibles dans les documents (relevé de paie PLQ, rapport Lactanet, états financiers, bilan, budget Excel, description Word, PAEF, etc.) :
- Identification : nom exact de la ferme, région du Québec, adresse complète, nom du gérant/propriétaire/étudiant, numéro de producteur PLQ (ex. 176534-6), numéro de troupeau Lactanet (ex. QC 13008), type de bâtiment.
- Troupeau & Production : vaches en lactation, vaches taries, génisses/taures, quota (kg MG/jour), rendement annuel (kg lait/vache/an), taux de gras (%), protéine (%), lactose+AS (%), CCS moyen (en 000/ml, ex. 155).
- Cultures (en hectares ; convertis si en acres ou arpents : 1 acre = 0.4047 ha, 1 arpent = 0.3419 ha) : fourrages/foin/luzerne, maïs-ensilage, maïs-grain, soya, orge/céréales.
- Situation financière : ratio d'endettement (passif total / actif total, exprimé en décimal entre 0.05 et 0.90), taux d'intérêt moyen (en décimal, ex. 0.055), valeur du quota ($/kg MG, env. 24 000 $), valeur des terres ($/ha), valeur machinerie ($), valeur bâtiments ($), prélèvements annuels des propriétaires ($).
Si des champs ne figurent pas explicitement dans les documents, estime-les de façon agronomiquement et financièrement cohérente avec les données extraites (normes laitières québécoises) et explique tes estimations dans "assumptions".`;

    const dairySchema = {
      type: Type.OBJECT,
      properties: {
        summary: {
          type: Type.STRING,
          description: 'Résumé clair en français des informations clés extraites des documents.',
        },
        detectedFields: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Liste courte des champs explicitement trouvés dans les fichiers.',
        },
        assumptions: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Hypothèses ou conversions appliquées pour les champs absents des fichiers.',
        },
        profile: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            region: { type: Type.STRING },
            address: { type: Type.STRING },
            managerName: { type: Type.STRING },
            producerNumber: { type: Type.STRING },
            herdNumber: { type: Type.STRING },
            cowsMilking: { type: Type.INTEGER },
            cowsDry: { type: Type.INTEGER },
            heifers: { type: Type.INTEGER },
            quotaKgMgPerDay: { type: Type.NUMBER },
            milkPerCowKgYear: { type: Type.INTEGER },
            fatPercent: { type: Type.NUMBER },
            proteinPercent: { type: Type.NUMBER },
            lactosePercent: { type: Type.NUMBER },
            somaticCellAvg: { type: Type.INTEGER },
            forageHectares: { type: Type.NUMBER },
            cornSilageHectares: { type: Type.NUMBER },
            cornGrainHectares: { type: Type.NUMBER },
            soyHectares: { type: Type.NUMBER },
            barleyHectares: { type: Type.NUMBER },
            barnType: { type: Type.STRING },
            debtRatio: { type: Type.NUMBER },
            interestRate: { type: Type.NUMBER },
            quotaValuePerKg: { type: Type.NUMBER },
            landValuePerHa: { type: Type.NUMBER },
            machineryValue: { type: Type.NUMBER },
            buildingValue: { type: Type.NUMBER },
            ownerDrawings: { type: Type.NUMBER },
            notes: { type: Type.STRING },
          },
          required: ['name', 'cowsMilking', 'quotaKgMgPerDay'],
        },
      },
      required: ['summary', 'detectedFields', 'assumptions', 'profile'],
    };

    const swineSchema = {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        detectedFields: { type: Type.ARRAY, items: { type: Type.STRING } },
        assumptions: { type: Type.ARRAY, items: { type: Type.STRING } },
        profile: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            region: { type: Type.STRING },
            sowsCount: { type: Type.INTEGER },
            pigsSoldPerSowYear: { type: Type.NUMBER },
            cornGrainHectares: { type: Type.NUMBER },
            soyHectares: { type: Type.NUMBER },
            barleyHectares: { type: Type.NUMBER },
            marketHogPricePer100Kg: { type: Type.NUMBER },
            feedPriceIndex: { type: Type.NUMBER },
            debtRatio: { type: Type.NUMBER },
            interestRate: { type: Type.NUMBER },
          },
          required: ['name', 'sowsCount'],
        },
      },
      required: ['summary', 'detectedFields', 'assumptions', 'profile'],
    };

    const response = await generateContentWithRetry(
      {
        model: 'gemini-4-hydrogen',
        contents: [
          {
            role: 'user',
            parts: [...parts, { text: promptText }],
          },
        ],
        config: {
          systemInstruction:
            'Tu es un expert en comptabilité agricole québécoise (SIGA, ITAQ GTEA), régie laitière (PLQ, Lactanet) et budgets porcins CRAAQ. Tu retournes uniquement du JSON strict conforme au schéma demandé.',
          responseMimeType: 'application/json',
          responseSchema: isSwine ? swineSchema : dairySchema,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      },
      2
    );

    const rawJson = (response.text ?? '{}').trim();
    const parsed = JSON.parse(rawJson) as {
      summary?: string;
      detectedFields?: string[];
      assumptions?: string[];
      profile?: Record<string, unknown>;
    };

    const p = parsed.profile ?? {};
    const firstBaseName = String(files[0]?.fileName ?? 'Ferme Importée')
      .replace(/\.[^.]+$/, '')
      .replace(/[_-]+/g, ' ')
      .trim();

    if (isSwine) {
      const sows = Math.round(clampNum(p.sowsCount, 20, 5000, 300));
      const swineProfile = {
        id: `porc-ia-${Date.now().toString().slice(-6)}`,
        ownerId: 'local',
        name: String(p.name || '').trim() || firstBaseName || 'Porcherie Importée IA',
        region: matchQuebecRegion(String(p.region || '')),
        sowsCount: sows,
        pigsSoldPerSowYear: Math.round(clampNum(p.pigsSoldPerSowYear, 15, 38, 27.5) * 10) / 10,
        cornGrainHectares: Math.round(clampNum(p.cornGrainHectares, 0, 3000, Math.round(sows * 0.42)) * 10) / 10,
        soyHectares: Math.round(clampNum(p.soyHectares, 0, 2000, Math.round(sows * 0.16)) * 10) / 10,
        barleyHectares: Math.round(clampNum(p.barleyHectares, 0, 1000, Math.round(sows * 0.08)) * 10) / 10,
        marketHogPricePer100Kg: Math.round(clampNum(p.marketHogPricePer100Kg, 120, 400, 220) * 100) / 100,
        feedPriceIndex: Math.round(clampNum(p.feedPriceIndex, 0.5, 2.0, 1.0) * 100) / 100,
        debtRatio: normalizeRate(p.debtRatio, 0.02, 0.9, 0.42),
        interestRate: normalizeRate(p.interestRate, 0.01, 0.15, 0.056),
      };

      res.json({
        targetType: 'swine',
        profile: swineProfile,
        summary: parsed.summary || 'Analyse complétée et fiche porcine générée.',
        detectedFields: Array.isArray(parsed.detectedFields) ? parsed.detectedFields : [],
        assumptions: Array.isArray(parsed.assumptions) ? parsed.assumptions : [],
        parsedSources,
      });
      return;
    }

    const rawQuota = Number(p.quotaKgMgPerDay);
    const rawCows = Number(p.cowsMilking);
    const cowsMilking = Math.round(
      clampNum(
        Number.isFinite(rawCows) && rawCows > 0
          ? rawCows
          : Number.isFinite(rawQuota) && rawQuota > 0
            ? rawQuota / 1.35
            : 70,
        10,
        1000,
        70
      )
    );
    const quotaKgMgPerDay =
      Math.round(
        clampNum(
          Number.isFinite(rawQuota) && rawQuota > 0 ? rawQuota : cowsMilking * 1.35,
          10,
          2000,
          Math.round(cowsMilking * 1.35 * 100) / 100
        ) * 100
      ) / 100;

    const region = matchQuebecRegion(String(p.region || ''));
    const rankNum = Number.isFinite(Number(nextRank)) ? Math.max(1, Math.round(Number(nextRank))) : 18;

    const rawName = String(p.name || '').trim();
    const rawAddress = String(p.address || '').trim();
    const rawManager = String(p.managerName || '').trim();
    const rawProducer = String(p.producerNumber || '').trim();
    const rawHerd = String(p.herdNumber || '').trim();
    const rawBarn = String(p.barnType || '').trim();

    const dairyProfile = {
      id: `ferme-ia-${Date.now().toString().slice(-6)}`,
      ownerId: 'local',
      rank: rankNum,
      isReference: false,
      name: (rawName.length >= 2 ? rawName : firstBaseName.length >= 2 ? firstBaseName : `Ferme Importée #${rankNum}`).slice(0, 120),
      region,
      address: (rawAddress.length >= 4 ? rawAddress : `Rang Principal, ${region} QC`).slice(0, 160),
      managerName: (rawManager.length >= 2 ? rawManager : 'Équipe étudiante').slice(0, 100),
      producerNumber: (rawProducer.length >= 4 ? rawProducer : `19${String(rankNum).padStart(2, '0')}00-1`).slice(0, 24),
      herdNumber: (rawHerd.length >= 4 ? rawHerd : `QC 17${String(rankNum).padStart(2, '0')}0`).slice(0, 24),
      cowsMilking,
      cowsDry: Math.round(clampNum(p.cowsDry, 1, 250, Math.max(2, Math.round(cowsMilking * 0.16)))),
      heifers: Math.round(clampNum(p.heifers, 0, 1000, Math.round(cowsMilking * 0.9))),
      quotaKgMgPerDay,
      milkPerCowKgYear: Math.round(clampNum(p.milkPerCowKgYear, 4000, 16000, 11200)),
      fatPercent: Math.round(clampNum(p.fatPercent, 3.2, 5.8, 4.15) * 100) / 100,
      proteinPercent: Math.round(clampNum(p.proteinPercent, 2.8, 4.5, 3.35) * 100) / 100,
      lactosePercent: Math.round(clampNum(p.lactosePercent, 4.5, 6.5, 5.96) * 100) / 100,
      somaticCellAvg: Math.round(clampNum(p.somaticCellAvg, 40, 600, 145)),
      forageHectares: Math.round(clampNum(p.forageHectares, 0, 2000, Math.round(cowsMilking * 1.25)) * 10) / 10,
      cornSilageHectares: Math.round(clampNum(p.cornSilageHectares, 0, 1500, Math.round(cowsMilking * 0.42)) * 10) / 10,
      cornGrainHectares: Math.round(clampNum(p.cornGrainHectares, 0, 2000, Math.round(cowsMilking * 0.45)) * 10) / 10,
      soyHectares: Math.round(clampNum(p.soyHectares, 0, 1500, Math.round(cowsMilking * 0.25)) * 10) / 10,
      barleyHectares: Math.round(clampNum(p.barleyHectares, 0, 1000, Math.round(cowsMilking * 0.18)) * 10) / 10,
      barnType: (rawBarn.length >= 2 ? rawBarn : 'Stabulation libre — logettes').slice(0, 80),
      debtRatio: normalizeRate(p.debtRatio, 0.02, 0.9, 0.4),
      interestRate: normalizeRate(p.interestRate, 0.01, 0.15, 0.055),
      quotaValuePerKg: Math.round(clampNum(p.quotaValuePerKg, 15000, 35000, 24000)),
      landValuePerHa: Math.round(clampNum(p.landValuePerHa, 5000, 60000, 22000)),
      machineryValue: Math.round(clampNum(p.machineryValue, 50000, 10000000, Math.round(cowsMilking * 11000))),
      buildingValue: Math.round(clampNum(p.buildingValue, 100000, 25000000, Math.round(cowsMilking * 22000))),
      ownerDrawings: Math.round(clampNum(p.ownerDrawings, 25000, 600000, 95000)),
      notes: (
        String(p.notes || '').trim() ||
        `Ferme générée par analyse IA depuis : ${parsedSources.join(', ')}.`
      ).slice(0, 500),
    };

    res.json({
      targetType: 'dairy',
      profile: dairyProfile,
      summary: parsed.summary || 'Analyse complétée et fiche laitière générée.',
      detectedFields: Array.isArray(parsed.detectedFields) ? parsed.detectedFields : [],
      assumptions: Array.isArray(parsed.assumptions) ? parsed.assumptions : [],
      parsedSources,
    });
  } catch (err) {
    console.error('Document import error:', err);
    res.status(500).json({ error: formatGeminiError(err, 'Erreur lors de l’analyse du document.') });
  }
});

app.post('/api/farms/query', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'Clé GEMINI_API_KEY manquante côté serveur. Configurez-la dans Settings > Secrets.',
      });
      return;
    }

    const { question, activeFarmId, dairySummary, activeDairyDetail, activeFamilyContext, swineSummary } = req.body ?? {};
    if (!question || typeof question !== 'string') {
      res.status(400).json({ error: 'Le champ question est requis.' });
      return;
    }

    const systemInstruction = `Tu es un conseiller en gestion agricole et comptabilité québécoise (programme GTEA de l'ITAQ, Saint-Hyacinthe), expert de SIGA, des relevés PLQ, des rapports Lactanet (RPT50060/RPT50140), du PAEF (REA) et des états financiers agricoles (Résultats, Avoir, Bilan, Flux, Annexes A à E), ainsi que de l'analyse humaine et familiale des fermes (Fiches famille : personnes, historique, gouvernance, relations, enjeux, citations).
Réponds toujours en français clair, précis et chiffré à partir des données réelles fournies dans le contexte.
- Si l'utilisateur pose une question sur les propriétaires, la relève, la dynamique humaine ou le contexte d'une ferme, appuie-toi fidèlement sur activeFamilyContext (Fiche famille) et croise-le avec les chiffres de la ferme.
- Si l'utilisateur demande d'ajuster ou de modifier les paramètres d'une ferme laitière ou porcine, appelle l'outil proposeDairyAdjustment ou proposeSwineAdjustment avec les valeurs exactes demandées.
- Si l'utilisateur demande un rapport comparatif ou une extraction multi-fermes, appelle l'outil buildAnalyticalReport ET fournis un bref commentaire.
- Ne fabrique jamais de chiffres hors contexte; cite exactement les montants, litres, kg MG, CCS ou ratios fournis.`;

    const contextPayload = JSON.stringify({
      activeFarmId,
      dairyFarmsSummary: dairySummary,
      activeDairyDetail,
      activeFamilyContext: activeFamilyContext ?? null,
      swineFarmsSummary: swineSummary,
    });

    const response = await generateContentWithRetry({
      model: 'gemini-4-hydrogen',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `DONNÉES ACTUELLES DU PARC DE FERMES (JSON) :\n${contextPayload}\n\nQUESTION OU DEMANDE DE L'ENSEIGNANT / ÉTUDIANT :\n${question}`,
            },
          ],
        },
      ],
      config: {
        systemInstruction,
        tools: [
          {
            functionDeclarations: [
              proposeDairyAdjustmentDecl,
              proposeSwineAdjustmentDecl,
              buildAnalyticalReportDecl,
            ],
          },
        ],
      },
    });

    const functionCalls = response.functionCalls ?? [];
    const dairyAdjustments: Record<string, unknown>[] = [];
    const swineAdjustments: Record<string, unknown>[] = [];
    let analyticalReport: Record<string, unknown> | null = null;

    for (const call of functionCalls) {
      if (call.name === 'proposeDairyAdjustment' && call.args) {
        dairyAdjustments.push(call.args as Record<string, unknown>);
      } else if (call.name === 'proposeSwineAdjustment' && call.args) {
        swineAdjustments.push(call.args as Record<string, unknown>);
      } else if (call.name === 'buildAnalyticalReport' && call.args) {
        analyticalReport = call.args as Record<string, unknown>;
      }
    }

    const answerText =
      response.text?.trim() ||
      (dairyAdjustments.length > 0 || swineAdjustments.length > 0
        ? 'Ajustement structuré prêt à être appliqué avec recalcul automatique des soldes croisés.'
        : analyticalReport
          ? String(analyticalReport.conclusion ?? 'Rapport analytique généré ci-dessous.')
          : 'Analyse complétée.');

    res.json({
      answer: answerText,
      dairyAdjustments,
      swineAdjustments,
      analyticalReport,
    });
  } catch (err) {
    console.error('Gemini query error:', err);
    res.status(500).json({ error: formatGeminiError(err, 'Erreur lors de la requête Gemini.') });
  }
});

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Serveur Générateur Ferme GTEA actif sur http://0.0.0.0:${PORT}`);
  });
}

startServer();
