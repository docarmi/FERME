import React, { Component, ErrorInfo, ReactNode, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { LogIn, LogOut, RotateCcw } from 'lucide-react';
import {
  DEFAULT_STUDENT_DAIRY_FARMS,
  DEFAULT_SWINE_FARMS,
  FERME_MASKITA_REFERENCE,
} from './data/masterFarms';
import { generateDairyDossier } from './engine/dairyEngine';
import { generateSwineDossier } from './engine/swineEngine';
import {
  auth,
  deleteUserDairyFarm,
  loadUserDairyFarms,
  loadUserSwineFarms,
  saveUserDairyFarm,
  saveUserQueryLog,
  saveUserSwineFarm,
  signInWithGoogle,
  signOutUser,
  testFirestoreConnection,
} from './lib/firebase';
import { DairyFarmProfile, QueryLogEntry, SwineFarmProfile } from './types/farm';
import { MasterTableView } from './components/MasterTableView';
import { DairyDossierView } from './components/DairyDossierView';
import { SwineGeneratorView } from './components/SwineGeneratorView';
import { QueryAssistantView } from './components/QueryAssistantView';

class AppErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; message: string }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Erreur applicative :', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto mt-16 max-w-lg rounded-lg border border-red-200 bg-white p-6 text-sm text-slate-800">
          <h2 className="font-bold text-red-700">Une erreur est survenue</h2>
          <p className="mt-2 font-mono text-xs text-slate-600">{this.state.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white"
          >
            Recharger l’application
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const STORAGE_DAIRY_KEY = 'gtea_dairy_farms_v2';
const LEGACY_STORAGE_DAIRY_KEY = 'gtea_dairy_farms_v1';
const STORAGE_SWINE_KEY = 'gtea_swine_farms_v1';
const STORAGE_LOGS_KEY = 'gtea_query_logs_v1';

const BASELINE_IDS = new Set([
  'maskita-ref',
  ...Array.from({ length: 17 }, (_, i) => `ferme-${String(i + 1).padStart(2, '0')}`),
]);

function loadInitialDairyFarms(): DairyFarmProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_DAIRY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
    const legacyRaw = localStorage.getItem(LEGACY_STORAGE_DAIRY_KEY);
    if (legacyRaw) {
      const legacyParsed = JSON.parse(legacyRaw);
      if (Array.isArray(legacyParsed)) {
        const customFarms = legacyParsed.filter(
          (f: DairyFarmProfile) => f && typeof f.id === 'string' && !BASELINE_IDS.has(f.id)
        );
        return [FERME_MASKITA_REFERENCE, ...DEFAULT_STUDENT_DAIRY_FARMS, ...customFarms];
      }
    }
  } catch {
    // ignore storage errors
  }
  return [FERME_MASKITA_REFERENCE, ...DEFAULT_STUDENT_DAIRY_FARMS];
}

function loadInitialSwineFarms(): SwineFarmProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_SWINE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return DEFAULT_SWINE_FARMS;
}

function loadInitialLogs(): QueryLogEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_LOGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

function MainApp() {
  const [activeNav, setActiveNav] = useState<'master' | 'dairy' | 'swine' | 'query'>('master');
  const [dairyFarms, setDairyFarms] = useState<DairyFarmProfile[]>(loadInitialDairyFarms);
  const [swineFarms, setSwineFarms] = useState<SwineFarmProfile[]>(loadInitialSwineFarms);
  const [activeDairyId, setActiveDairyId] = useState<string>('maskita-ref');
  const [activeSwineId, setActiveSwineId] = useState<string>('porc-01');
  const [queryLogs, setQueryLogs] = useState<QueryLogEntry[]>(loadInitialLogs);

  const [user, setUser] = useState<User | null>(null);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  useEffect(() => {
    testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          const [cloudDairy, cloudSwine] = await Promise.all([
            loadUserDairyFarms(firebaseUser.uid),
            loadUserSwineFarms(firebaseUser.uid),
          ]);
          if (cloudDairy.length > 0) {
            const hasStalePlaceholder = cloudDairy.some(
              (f) => f.id === 'ferme-01' && f.name.includes('Érables Bleus')
            );
            if (hasStalePlaceholder) {
              const baseline = [FERME_MASKITA_REFERENCE, ...DEFAULT_STUDENT_DAIRY_FARMS];
              const existingIds = new Set(cloudDairy.map((f) => f.id));
              const customCloud = cloudDairy.filter((f) => !BASELINE_IDS.has(f.id));
              await Promise.all([
                ...baseline.map((f) => saveUserDairyFarm(firebaseUser.uid, f, !existingIds.has(f.id))),
                ...(existingIds.has('ferme-17') ? [deleteUserDairyFarm(firebaseUser.uid, 'ferme-17')] : []),
              ]);
              setDairyFarms([...baseline, ...customCloud]);
            } else {
              setDairyFarms(cloudDairy);
            }
          } else {
            // Seed user's Firestore workspace with baseline farms on first login
            const baseline = [FERME_MASKITA_REFERENCE, ...DEFAULT_STUDENT_DAIRY_FARMS];
            await Promise.all(baseline.map((f) => saveUserDairyFarm(firebaseUser.uid, f, true)));
          }
          if (cloudSwine.length > 0) {
            setSwineFarms(cloudSwine);
          } else {
            await Promise.all(DEFAULT_SWINE_FARMS.map((s) => saveUserSwineFarm(firebaseUser.uid, s, true)));
          }
          setSyncNotice('Dossiers synchronisés avec votre compte Google.');
        } catch (err) {
          console.error('Erreur de chargement Firestore:', err);
          setSyncNotice('Synchronisation partielle — sauvegarde locale active.');
        }
      } else {
        setSyncNotice(null);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DAIRY_KEY, JSON.stringify(dairyFarms));
    } catch {
      // ignore
    }
  }, [dairyFarms]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SWINE_KEY, JSON.stringify(swineFarms));
    } catch {
      // ignore
    }
  }, [swineFarms]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LOGS_KEY, JSON.stringify(queryLogs));
    } catch {
      // ignore
    }
  }, [queryLogs]);

  const dairyDossiers = useMemo(
    () => dairyFarms.map((farm) => generateDairyDossier(farm)),
    [dairyFarms]
  );

  const activeDairyDossier = useMemo(
    () => dairyDossiers.find((d) => d.profile.id === activeDairyId) ?? dairyDossiers[0],
    [dairyDossiers, activeDairyId]
  );

  const swineDossiers = useMemo(
    () => swineFarms.map((farm) => generateSwineDossier(farm)),
    [swineFarms]
  );

  const handleUpdateDairyFarm = async (updated: DairyFarmProfile) => {
    setDairyFarms((prev) => prev.map((f) => (f.id === updated.id ? updated : f)));
    if (user) {
      try {
        await saveUserDairyFarm(user.uid, updated, false);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleCreateDairyFarm = async (created: DairyFarmProfile) => {
    setDairyFarms((prev) => [...prev, created]);
    setActiveDairyId(created.id);
    if (user) {
      try {
        await saveUserDairyFarm(user.uid, created, true);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleUpdateSwineFarm = async (updated: SwineFarmProfile) => {
    setSwineFarms((prev) => prev.map((f) => (f.id === updated.id ? updated : f)));
    if (user) {
      try {
        await saveUserSwineFarm(user.uid, updated, false);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleCreateSwineFarm = async (created: SwineFarmProfile) => {
    setSwineFarms((prev) => [...prev, created]);
    setActiveSwineId(created.id);
    if (user) {
      try {
        await saveUserSwineFarm(user.uid, created, true);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const recordLog = async (question: string, summary: string, targetScope: string, appliedAdjustment: boolean) => {
    const entry: QueryLogEntry = {
      id: `log-${Date.now()}`,
      ownerId: user?.uid ?? 'local',
      question,
      summary,
      targetScope,
      appliedAdjustment,
      createdAtIso: new Date().toISOString(),
    };
    setQueryLogs((prev) => [entry, ...prev].slice(0, 30));
    if (user) {
      try {
        await saveUserQueryLog(user.uid, entry);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleApplyDairyAdjustment = async (
    farmId: string,
    patch: Partial<DairyFarmProfile>,
    summary: string,
    question: string
  ) => {
    const existing = dairyFarms.find((f) => f.id === farmId);
    if (!existing) return;
    const updated = { ...existing, ...patch };
    await handleUpdateDairyFarm(updated);
    setActiveDairyId(updated.id);
    await recordLog(question, summary, updated.name, true);
  };

  const handleApplySwineAdjustment = async (
    farmId: string,
    patch: Partial<SwineFarmProfile>,
    summary: string,
    question: string
  ) => {
    const existing = swineFarms.find((f) => f.id === farmId);
    if (!existing) return;
    const updated = { ...existing, ...patch };
    await handleUpdateSwineFarm(updated);
    setActiveSwineId(updated.id);
    await recordLog(question, summary, updated.name, true);
  };

  const handleResetDefaults = async () => {
    const baseline = [FERME_MASKITA_REFERENCE, ...DEFAULT_STUDENT_DAIRY_FARMS];
    const hasStale17 = dairyFarms.some((f) => f.id === 'ferme-17');
    setDairyFarms(baseline);
    setSwineFarms(DEFAULT_SWINE_FARMS);
    setActiveDairyId('maskita-ref');
    setActiveSwineId('porc-01');
    if (user) {
      await Promise.all([
        ...baseline.map((f) => saveUserDairyFarm(user.uid, f, false)),
        ...(hasStale17 ? [deleteUserDairyFarm(user.uid, 'ferme-17')] : []),
      ]);
    }
  };

  const handleAuthAction = async () => {
    if (user) {
      await signOutUser();
    } else {
      try {
        await signInWithGoogle();
      } catch (err) {
        console.error('Erreur de connexion Google :', err);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 exact zones separated by gap-8 */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-6 py-3.5">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => setActiveNav('master')}
            className="text-left font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Générateur Ferme GTEA
          </button>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav className="flex items-center gap-6 overflow-x-auto text-sm font-medium">
            {[
              { id: 'master', label: 'Tableau maître' },
              { id: 'dairy', label: 'Dossier laitier' },
              { id: 'swine', label: 'Module porcin' },
              { id: 'query', label: 'Requêtes & audit' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id as typeof activeNav)}
                className={`border-b-2 py-1 whitespace-nowrap shrink-0 transition-colors ${
                  activeNav === item.id
                    ? 'border-[#1E3A5F] font-semibold text-slate-900'
                    : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleAuthAction}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A5F] px-4 py-2 text-xs font-medium text-white hover:bg-[#162d4a] whitespace-nowrap shrink-0"
            >
              {user ? (
                <>
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{user.displayName?.split(' ')[0] ?? 'Compte'} · Déconnexion</span>
                </>
              ) : (
                <>
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Sauvegarder (Google)</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-[1440px] px-6 py-6">
        {/* Contextual Workspace Header below fold */}
        <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              {activeNav === 'master' && 'Parc des 16 fermes laitières fictives et modèle Ferme Maskita'}
              {activeNav === 'dairy' && `Dossier complet — ${activeDairyDossier.profile.name}`}
              {activeNav === 'swine' && 'Générateur budgétaire porcin naisseur-finisseur'}
              {activeNav === 'query' && 'Interrogation intelligente, ajustements et audit croisé'}
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">
              ITAQ Saint-Hyacinthe · Cours GTEA · Gabarit SIGA Ferme Maskita (2025-04-01) ·{' '}
              {syncNotice ?? 'Sauvegarde locale active (connectez-vous pour synchroniser entre appareils)'}
            </p>
          </div>

          {activeNav === 'master' && (
            <button
              type="button"
              onClick={handleResetDefaults}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Réinitialiser les 16 fermes
            </button>
          )}
        </div>

        {activeNav === 'master' && (
          <MasterTableView
            dossiers={dairyDossiers}
            onSelectFarm={(id) => {
              setActiveDairyId(id);
              setActiveNav('dairy');
            }}
            onUpdateFarm={handleUpdateDairyFarm}
            onCreateFarm={handleCreateDairyFarm}
          />
        )}

        {activeNav === 'dairy' && (
          <DairyDossierView
            dossiers={dairyDossiers}
            activeDossier={activeDairyDossier}
            onSelectFarm={setActiveDairyId}
            onUpdateFarm={handleUpdateDairyFarm}
          />
        )}

        {activeNav === 'swine' && (
          <SwineGeneratorView
            swineDossiers={swineDossiers}
            activeSwineId={activeSwineId}
            onSelectSwine={setActiveSwineId}
            onUpdateSwine={handleUpdateSwineFarm}
            onCreateSwine={handleCreateSwineFarm}
          />
        )}

        {activeNav === 'query' && (
          <QueryAssistantView
            dairyDossiers={dairyDossiers}
            activeDairyDossier={activeDairyDossier}
            swineDossiers={swineDossiers}
            queryLogs={queryLogs}
            onApplyDairyAdjustment={handleApplyDairyAdjustment}
            onApplySwineAdjustment={handleApplySwineAdjustment}
            onRecordQueryLog={recordLog}
          />
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <MainApp />
    </AppErrorBoundary>
  );
}
