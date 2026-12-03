import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getDocs,
  getFirestore,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { DairyFarmProfile, QueryLogEntry, SwineFarmProfile } from '../types/farm';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    return true;
  }
}

export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutUser() {
  return signOut(auth);
}

export async function loadUserDairyFarms(uid: string): Promise<DairyFarmProfile[]> {
  const path = `users/${uid}/dairyFarms`;
  try {
    const q = query(collection(db, path), orderBy('rank', 'asc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id),
        ownerId: String(data.ownerId),
        rank: Number(data.rank),
        isReference: Boolean(data.isReference),
        name: String(data.name),
        region: String(data.region),
        address: String(data.address),
        managerName: String(data.managerName),
        producerNumber: String(data.producerNumber),
        herdNumber: String(data.herdNumber),
        cowsMilking: Number(data.cowsMilking),
        cowsDry: Number(data.cowsDry),
        heifers: Number(data.heifers),
        quotaKgMgPerDay: Number(data.quotaKgMgPerDay),
        milkPerCowKgYear: Number(data.milkPerCowKgYear),
        fatPercent: Number(data.fatPercent),
        proteinPercent: Number(data.proteinPercent),
        lactosePercent: Number(data.lactosePercent),
        somaticCellAvg: Number(data.somaticCellAvg),
        forageHectares: Number(data.forageHectares),
        cornSilageHectares: Number(data.cornSilageHectares),
        cornGrainHectares: Number(data.cornGrainHectares),
        soyHectares: Number(data.soyHectares),
        barleyHectares: Number(data.barleyHectares),
        barnType: String(data.barnType),
        debtRatio: Number(data.debtRatio),
        interestRate: Number(data.interestRate),
        quotaValuePerKg: Number(data.quotaValuePerKg),
        landValuePerHa: Number(data.landValuePerHa),
        machineryValue: Number(data.machineryValue),
        buildingValue: Number(data.buildingValue),
        ownerDrawings: Number(data.ownerDrawings),
        notes: String(data.notes ?? ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserDairyFarm(uid: string, farm: DairyFarmProfile, isNew: boolean): Promise<void> {
  const path = `users/${uid}/dairyFarms/${farm.id}`;
  try {
    const payload = {
      id: farm.id.slice(0, 64),
      ownerId: uid,
      rank: Math.round(farm.rank),
      isReference: Boolean(farm.isReference),
      name: farm.name.slice(0, 120),
      region: farm.region.slice(0, 80),
      address: farm.address.slice(0, 160),
      managerName: farm.managerName.slice(0, 100),
      producerNumber: farm.producerNumber.slice(0, 24),
      herdNumber: farm.herdNumber.slice(0, 24),
      cowsMilking: Math.max(5, Math.min(2000, Math.round(farm.cowsMilking))),
      cowsDry: Math.max(0, Math.min(500, Math.round(farm.cowsDry))),
      heifers: Math.max(0, Math.min(2000, Math.round(farm.heifers))),
      quotaKgMgPerDay: Math.max(5, Math.min(3000, Number(farm.quotaKgMgPerDay))),
      milkPerCowKgYear: Math.max(4000, Math.min(16000, Number(farm.milkPerCowKgYear))),
      fatPercent: Math.max(3.0, Math.min(6.5, Number(farm.fatPercent))),
      proteinPercent: Math.max(2.5, Math.min(5.0, Number(farm.proteinPercent))),
      lactosePercent: Math.max(4.0, Math.min(6.5, Number(farm.lactosePercent))),
      somaticCellAvg: Math.max(20, Math.min(1500, Math.round(farm.somaticCellAvg))),
      forageHectares: Math.max(0, Math.min(2000, Number(farm.forageHectares))),
      cornSilageHectares: Math.max(0, Math.min(2000, Number(farm.cornSilageHectares))),
      cornGrainHectares: Math.max(0, Math.min(2000, Number(farm.cornGrainHectares))),
      soyHectares: Math.max(0, Math.min(2000, Number(farm.soyHectares))),
      barleyHectares: Math.max(0, Math.min(2000, Number(farm.barleyHectares))),
      barnType: farm.barnType.slice(0, 80),
      debtRatio: Math.max(0, Math.min(0.95, Number(farm.debtRatio))),
      interestRate: Math.max(0, Math.min(0.25, Number(farm.interestRate))),
      quotaValuePerKg: Math.max(0, Math.min(100000, Number(farm.quotaValuePerKg))),
      landValuePerHa: Math.max(0, Math.min(200000, Number(farm.landValuePerHa))),
      machineryValue: Math.max(0, Math.min(20000000, Number(farm.machineryValue))),
      buildingValue: Math.max(0, Math.min(30000000, Number(farm.buildingValue))),
      ownerDrawings: Math.max(0, Math.min(2000000, Number(farm.ownerDrawings))),
      notes: (farm.notes ?? '').slice(0, 500),
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    };
    if (isNew) {
      await setDoc(doc(db, path), payload);
    } else {
      await setDoc(doc(db, path), payload, { merge: true });
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function loadUserSwineFarms(uid: string): Promise<SwineFarmProfile[]> {
  const path = `users/${uid}/swineFarms`;
  try {
    const snap = await getDocs(collection(db, path));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id),
        ownerId: String(data.ownerId),
        name: String(data.name),
        region: String(data.region),
        sowsCount: Number(data.sowsCount),
        pigsSoldPerSowYear: Number(data.pigsSoldPerSowYear),
        cornGrainHectares: Number(data.cornGrainHectares),
        soyHectares: Number(data.soyHectares),
        barleyHectares: Number(data.barleyHectares),
        marketHogPricePer100Kg: Number(data.marketHogPricePer100Kg),
        feedPriceIndex: Number(data.feedPriceIndex),
        debtRatio: Number(data.debtRatio),
        interestRate: Number(data.interestRate),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserSwineFarm(uid: string, farm: SwineFarmProfile, isNew: boolean): Promise<void> {
  const path = `users/${uid}/swineFarms/${farm.id}`;
  try {
    const payload = {
      id: farm.id.slice(0, 64),
      ownerId: uid,
      name: farm.name.slice(0, 120),
      region: farm.region.slice(0, 80),
      sowsCount: Math.max(20, Math.min(10000, Math.round(farm.sowsCount))),
      pigsSoldPerSowYear: Math.max(12, Math.min(40, Number(farm.pigsSoldPerSowYear))),
      cornGrainHectares: Math.max(0, Math.min(5000, Number(farm.cornGrainHectares))),
      soyHectares: Math.max(0, Math.min(5000, Number(farm.soyHectares))),
      barleyHectares: Math.max(0, Math.min(5000, Number(farm.barleyHectares))),
      marketHogPricePer100Kg: Math.max(80, Math.min(450, Number(farm.marketHogPricePer100Kg))),
      feedPriceIndex: Math.max(0.5, Math.min(2.5, Number(farm.feedPriceIndex))),
      debtRatio: Math.max(0, Math.min(0.95, Number(farm.debtRatio))),
      interestRate: Math.max(0, Math.min(0.25, Number(farm.interestRate))),
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    };
    if (isNew) {
      await setDoc(doc(db, path), payload);
    } else {
      await setDoc(doc(db, path), payload, { merge: true });
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function saveUserQueryLog(uid: string, entry: QueryLogEntry): Promise<void> {
  const path = `users/${uid}/queryLogs/${entry.id}`;
  try {
    await setDoc(doc(db, path), {
      id: entry.id.slice(0, 64),
      ownerId: uid,
      question: entry.question.slice(0, 500),
      summary: entry.summary.slice(0, 2000),
      targetScope: entry.targetScope.slice(0, 80),
      appliedAdjustment: Boolean(entry.appliedAdjustment),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteUserDairyFarm(uid: string, farmId: string): Promise<void> {
  const path = `users/${uid}/dairyFarms/${farmId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
