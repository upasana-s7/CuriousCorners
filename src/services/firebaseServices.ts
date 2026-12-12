import type { User } from '@react-native-firebase/auth';
import { Platform } from 'react-native';
import { AppAction, AppState, initialAppState, QuestProgressStatus } from '../state/appState';
import { Destination, destinations as bundledDestinations } from '../data/destinations';
import { Quest, sampleQuests } from '../data/quests';

type FirebaseAppModule = typeof import('@react-native-firebase/app');
type FirebaseAuthModule = typeof import('@react-native-firebase/auth');
type FirebaseFirestoreModule = typeof import('@react-native-firebase/firestore');

type FirebaseRuntime = {
  authModule: FirebaseAuthModule;
  firestoreModule: FirebaseFirestoreModule;
  auth: ReturnType<FirebaseAuthModule['getAuth']>;
  db: ReturnType<FirebaseFirestoreModule['getFirestore']>;
};

function loadFirebaseRuntime(): FirebaseRuntime | null {
  if (Platform.OS !== 'android') return null;
  try {
    // Keep RNFirebase requires behind a guard: an older native APK may not
    // contain these modules even when Metro serves the newer JavaScript.
    const appModule = require('@react-native-firebase/app') as FirebaseAppModule;
    const authModule = require('@react-native-firebase/auth') as FirebaseAuthModule;
    const firestoreModule = require('@react-native-firebase/firestore') as FirebaseFirestoreModule;
    const app = appModule.getApp();
    return {
      authModule,
      firestoreModule,
      auth: authModule.getAuth(app),
      db: firestoreModule.getFirestore(app),
    };
  } catch {
    return null;
  }
}

const firebase = loadFirebaseRuntime();
export const authAvailable = firebase !== null;

export type CatalogData = { destinations: Destination[]; quests: Quest[] };

export type JournalEntry = {
  id: string;
  title: string;
  reflection: string;
  destinationId: string | null;
  createdAt: Date | null;
};

function catalogItems<T extends { id: string }>(snapshot: { docs: Array<{ id: string; data(): Record<string, unknown> }> }): T[] {
  return snapshot.docs.map(document => ({ ...document.data(), id: document.id } as T)).filter(item => !!item.id);
}

function isDestination(value: Destination): boolean {
  const hasLatitude = value.latitude !== undefined;
  const hasLongitude = value.longitude !== undefined;
  const hasValidCoordinatePair = hasLatitude === hasLongitude
    && (!hasLatitude || (
      Number.isFinite(value.latitude) && value.latitude! >= -90 && value.latitude! <= 90
      && Number.isFinite(value.longitude) && value.longitude! >= -180 && value.longitude! <= 180
    ));

  return typeof value.name === 'string' && typeof value.area === 'string'
    && typeof value.category === 'string' && typeof value.description === 'string'
    && typeof value.image === 'string' && typeof value.note === 'string'
    && hasValidCoordinatePair;
}

function isQuest(value: Quest): boolean {
  return typeof value.title === 'string' && typeof value.location === 'string'
    && typeof value.description === 'string' && typeof value.category === 'string'
    && typeof value.difficulty === 'string' && typeof value.points === 'number'
    && typeof value.duration === 'string' && Array.isArray(value.instructions)
    && value.instructions.length > 0 && value.instructions.length <= 20
    && value.instructions.every(instruction => typeof instruction === 'string');
}

/** Public catalog subscriptions. Empty collections retain the bundled starter catalog. */
export function listenToCatalog(onData: (data: CatalogData) => void, onError: (error: Error) => void) {
  if (!firebase) {
    onData({ destinations: bundledDestinations, quests: sampleQuests });
    return () => undefined;
  }
  const { db: activeDb, firestoreModule } = firebase;
  let destinationItems = bundledDestinations;
  let questItems = sampleQuests;
  let destinationsReady = false;
  let questsReady = false;
  const emit = () => {
    if (destinationsReady && questsReady) onData({ destinations: destinationItems, quests: questItems });
  };
  const unsubscribers = [
    firestoreModule.onSnapshot(firestoreModule.collection(activeDb, 'destinations'), snapshot => {
      const remoteItems = catalogItems<Destination>(snapshot).filter(isDestination);
      destinationItems = [...new Map([...bundledDestinations, ...remoteItems].map(item => [item.id, item])).values()];
      destinationsReady = true;
      emit();
    }, onError),
    firestoreModule.onSnapshot(firestoreModule.collection(activeDb, 'quests'), snapshot => {
      const remoteItems = catalogItems<Quest>(snapshot).filter(isQuest);
      questItems = [...new Map([...sampleQuests, ...remoteItems].map(item => [item.id, item])).values()];
      questsReady = true;
      emit();
    }, onError),
  ];
  return () => unsubscribers.forEach(unsubscribe => unsubscribe());
}

function requireFirebase() {
  if (!firebase) {
    throw Object.assign(new Error('Firebase native modules are unavailable on this installation.'), { code: 'firebase/not-configured' });
  }
  return firebase;
}

export type AuthProfile = {
  uid: string;
  fullName: string | null;
  email: string | null;
  createdAt: Date | null;
  accountType: 'guest' | 'permanent';
};

export type AccountData = {
  profile: AuthProfile;
  state: AppState;
};

type ProgressRecord = {
  status: QuestProgressStatus;
  completedStepCount: number;
  totalStepCount: number;
  startedAt?: unknown;
  completedAt?: unknown;
  updatedAt?: unknown;
};

function asDate(value: unknown): Date | null {
  if (value instanceof Date) return value;
  if (value && typeof value === 'object' && 'toDate' in value && typeof value.toDate === 'function') {
    return value.toDate();
  }
  return null;
}

function asProgress(data: Record<string, unknown>): ProgressRecord | null {
  const status = data.status;
  if (status !== 'In Progress' && status !== 'Completed') return null;
  return {
    status,
    completedStepCount: Number.isInteger(data.completedStepCount) && Number(data.completedStepCount) >= 0 ? Number(data.completedStepCount) : 0,
    totalStepCount: Number.isInteger(data.totalStepCount) && Number(data.totalStepCount) > 0 ? Number(data.totalStepCount) : 0,
    startedAt: data.startedAt,
    completedAt: data.completedAt,
    updatedAt: data.updatedAt,
  };
}

function millis(value: unknown): number {
  if (value && typeof value === 'object' && 'toMillis' in value && typeof value.toMillis === 'function') {
    return value.toMillis();
  }
  return 0;
}

function accountDataFromSnapshots(
  user: User,
  profileData: Record<string, unknown> | undefined,
  savedPlaceIds: string[],
  savedQuestIds: string[],
  progressRecords: Record<string, ProgressRecord>,
): AccountData {
  const completedQuestHistory = Object.entries(progressRecords)
    .filter(([, record]) => record.status === 'Completed')
    .sort(([, left], [, right]) => millis(left.completedAt) - millis(right.completedAt))
    .map(([questId]) => questId);

  const questProgress = Object.fromEntries(
    Object.entries(progressRecords).map(([questId, record]) => [questId, record.status]),
  ) as Record<string, QuestProgressStatus>;
  const questStepProgress = Object.fromEntries(
    Object.entries(progressRecords).map(([questId, record]) => [questId, record.completedStepCount]),
  );
  const questTotalSteps = Object.fromEntries(
    Object.entries(progressRecords).filter(([, record]) => record.totalStepCount > 0).map(([questId, record]) => [questId, record.totalStepCount]),
  );

  return {
    profile: {
      uid: user.uid,
      fullName: typeof profileData?.fullName === 'string' ? profileData.fullName : user.displayName,
      email: typeof profileData?.email === 'string' ? profileData.email : user.email,
      createdAt: asDate(profileData?.createdAt),
      accountType: user.isAnonymous ? 'guest' : 'permanent',
    },
    state: {
      ...initialAppState,
      savedPlaceIds,
      savedQuestIds,
      questProgress,
      questStepProgress,
      questTotalSteps,
      completedQuestHistory,
    },
  };
}

export function observeAuth(callback: (user: User | null) => void, onError: (error: Error) => void) {
  if (!firebase) {
    callback(null);
    return () => undefined;
  }
  return firebase.authModule.onAuthStateChanged(firebase.auth, callback, onError);
}

export async function ensureGuestIdentity() {
  const { auth: activeAuth, authModule } = requireFirebase();
  if (activeAuth.currentUser) return activeAuth.currentUser;
  return (await authModule.signInAnonymously(activeAuth)).user;
}

/** Create the Firestore profile only when it is absent; never replace profile data. */
export async function ensureUserProfile(user: User) {
  const { db: activeDb, firestoreModule } = requireFirebase();
  const userRef = firestoreModule.doc(activeDb, 'users', user.uid);
  const email = user.email ?? '';
  const authName = user.displayName?.trim();
  const emailName = email.split('@')[0]?.trim();
  const fullName = [authName, emailName].find(name => !!name && name.length >= 2 && name.length <= 80) ?? 'Curious Explorer';

  await firestoreModule.runTransaction(activeDb, async transaction => {
    const snapshot = await transaction.get(userRef);
    if (snapshot.exists()) return;
    transaction.set(userRef, {
      uid: user.uid,
      fullName,
      email,
      accountType: user.isAnonymous ? 'guest' : 'permanent',
      createdAt: firestoreModule.serverTimestamp(),
      updatedAt: firestoreModule.serverTimestamp(),
    });
  });
}

export async function registerWithEmail(fullName: string, email: string, password: string) {
  const { auth: activeAuth, authModule } = requireFirebase();
  const credential = activeAuth.currentUser?.isAnonymous
    ? await authModule.linkWithCredential(activeAuth.currentUser, authModule.EmailAuthProvider.credential(email, password))
    : await authModule.createUserWithEmailAndPassword(activeAuth, email, password);
  try {
    await authModule.updateProfile(credential.user, { displayName: fullName });
  } catch {
    // Firestore is the profile source of truth; Auth displayName is a convenience only.
  }
  try {
    await ensureUserProfile(credential.user);
    const { db: activeDb, firestoreModule } = requireFirebase();
    await firestoreModule.setDoc(firestoreModule.doc(activeDb, 'users', credential.user.uid), {
      fullName,
      accountType: 'permanent',
      updatedAt: firestoreModule.serverTimestamp(),
    }, { merge: true });
    return { user: credential.user, profileError: null };
  } catch (profileError: unknown) {
    return { user: credential.user, profileError };
  }
}

export async function loginWithEmail(email: string, password: string) {
  const { auth: activeAuth, authModule } = requireFirebase();
  const credential = await authModule.signInWithEmailAndPassword(activeAuth, email, password);
  return credential.user;
}

export function sendPasswordReset(email: string) {
  const { auth: activeAuth, authModule } = requireFirebase();
  return authModule.sendPasswordResetEmail(activeAuth, email);
}

export function logout() {
  const { auth: activeAuth, authModule } = requireFirebase();
  return authModule.signOut(activeAuth);
}

export function listenToAccountData(
  user: User,
  onData: (data: AccountData) => void,
  onError: (error: Error) => void,
) {
  const { db: activeDb, firestoreModule } = requireFirebase();
  let profileData: Record<string, unknown> | undefined;
  let savedPlaceIds: string[] = [];
  let savedQuestIds: string[] = [];
  let progressRecords: Record<string, ProgressRecord> = {};
  const ready = { profile: false, places: false, quests: false, progress: false };

  const emit = () => {
    if (Object.values(ready).every(Boolean)) {
      onData(accountDataFromSnapshots(user, profileData, savedPlaceIds, savedQuestIds, progressRecords));
    }
  };
  const userRef = firestoreModule.doc(activeDb, 'users', user.uid);
  const unsubscribers = [
    firestoreModule.onSnapshot(userRef, snapshot => {
      profileData = snapshot.data();
      ready.profile = true;
      emit();
    }, onError),
    firestoreModule.onSnapshot(firestoreModule.collection(activeDb, 'users', user.uid, 'savedPlaces'), snapshot => {
      savedPlaceIds = snapshot.docs.map(item => item.id);
      ready.places = true;
      emit();
    }, onError),
    firestoreModule.onSnapshot(firestoreModule.collection(activeDb, 'users', user.uid, 'savedQuests'), snapshot => {
      savedQuestIds = snapshot.docs.map(item => item.id);
      ready.quests = true;
      emit();
    }, onError),
    firestoreModule.onSnapshot(firestoreModule.collection(activeDb, 'users', user.uid, 'questProgress'), snapshot => {
      progressRecords = Object.fromEntries(snapshot.docs.flatMap(item => {
        const parsed = asProgress(item.data());
        return parsed ? [[item.id, parsed]] : [];
      }));
      ready.progress = true;
      emit();
    }, onError),
  ];

  return () => unsubscribers.forEach(unsubscribe => unsubscribe());
}

export async function persistAppAction(
  uid: string,
  previous: AppState,
  next: AppState,
  action: AppAction,
) {
  if (action.type === 'selectDestination') return;
  const { db: activeDb, firestoreModule } = requireFirebase();
  const userRef = firestoreModule.doc(activeDb, 'users', uid);

  if (action.type === 'startQuest') {
    if (previous.questProgress[action.questId] === 'In Progress' || next.questProgress[action.questId] !== 'In Progress') return;
    const progressRef = firestoreModule.doc(activeDb, 'users', uid, 'questProgress', action.questId);
    const activityRef = firestoreModule.doc(activeDb, 'users', uid, 'activity', `quest-started-${action.questId}`);
    const storedStatus = await firestoreModule.runTransaction<QuestProgressStatus>(activeDb, async transaction => {
      const [progressSnapshot, activitySnapshot] = await Promise.all([
        transaction.get(progressRef),
        transaction.get(activityRef),
      ]);
      // Only create a progress record. Existing records are left untouched,
      // which preserves startedAt and prevents stale state downgrades.
      if (progressSnapshot.exists()) {
        const status = progressSnapshot.data()?.status;
        return status === 'Completed' || status === 'In Progress' ? status : 'Available';
      }

      transaction.set(progressRef, {
        questId: action.questId,
        status: 'In Progress',
        completedStepCount: 0,
        totalStepCount: action.totalSteps,
        startedAt: firestoreModule.serverTimestamp(),
        updatedAt: firestoreModule.serverTimestamp(),
      });
      if (!activitySnapshot.exists()) {
        transaction.set(activityRef, {
          type: 'quest_started', referenceId: action.questId, timestamp: firestoreModule.serverTimestamp(),
        });
      }
      transaction.set(userRef, { updatedAt: firestoreModule.serverTimestamp() }, { merge: true });
      return 'In Progress';
    });
    return storedStatus;
  }
  if (action.type === 'completeQuestStep') {
    const progressRef = firestoreModule.doc(activeDb, 'users', uid, 'questProgress', action.questId);
    return firestoreModule.runTransaction(activeDb, async transaction => {
      const snapshot = await transaction.get(progressRef);
      const record = snapshot.data();
      const count = Number.isInteger(record?.completedStepCount) ? Number(record?.completedStepCount) : 0;
      if (!snapshot.exists() || record?.status !== 'In Progress' || count !== action.stepIndex || action.stepIndex >= action.totalSteps) return count;
      transaction.update(progressRef, {
        completedStepCount: count + 1,
        totalStepCount: action.totalSteps,
        updatedAt: firestoreModule.serverTimestamp(),
      });
      transaction.set(userRef, { updatedAt: firestoreModule.serverTimestamp() }, { merge: true });
      return count + 1;
    });
  }
  if (action.type === 'completeQuest') {
    if (previous.questProgress[action.questId] !== 'In Progress' || next.questProgress[action.questId] !== 'Completed') return;
    const progressRef = firestoreModule.doc(activeDb, 'users', uid, 'questProgress', action.questId);
    const activityRef = firestoreModule.doc(activeDb, 'users', uid, 'activity', `quest-completed-${action.questId}`);
    return firestoreModule.runTransaction(activeDb, async transaction => {
      const [progressSnapshot, activitySnapshot] = await Promise.all([transaction.get(progressRef), transaction.get(activityRef)]);
      const status = progressSnapshot.data()?.status;
      if (!progressSnapshot.exists() || status !== 'In Progress') return status === 'Completed' ? 'Completed' : 'Available';
      const record = progressSnapshot.data();
      const completedStepCount = Number.isInteger(record?.completedStepCount) ? Number(record?.completedStepCount) : 0;
      if (completedStepCount !== action.totalSteps - 1) {
        throw Object.assign(new Error('Quest progress changed on the account. Refresh before completing it.'), { code: 'failed-precondition' });
      }
      transaction.update(progressRef, { status: 'Completed', completedStepCount: action.totalSteps, totalStepCount: action.totalSteps, completedAt: firestoreModule.serverTimestamp(), updatedAt: firestoreModule.serverTimestamp() });
      if (!activitySnapshot.exists()) transaction.set(activityRef, {
        type: 'quest_completed', referenceId: action.questId, timestamp: firestoreModule.serverTimestamp(),
      });
      transaction.set(userRef, { updatedAt: firestoreModule.serverTimestamp() }, { merge: true });
      return 'Completed';
    });
  }
  const batch = firestoreModule.writeBatch(activeDb);

  if (action.type === 'toggleSavedPlace') {
    const ref = firestoreModule.doc(activeDb, 'users', uid, 'savedPlaces', action.destinationId);
    if (next.savedPlaceIds.includes(action.destinationId)) {
      batch.set(ref, { placeId: action.destinationId, savedAt: firestoreModule.serverTimestamp() }, { merge: true });
    } else {
      batch.delete(ref);
    }
  } else if (action.type === 'toggleSavedQuest') {
    const ref = firestoreModule.doc(activeDb, 'users', uid, 'savedQuests', action.questId);
    if (next.savedQuestIds.includes(action.questId)) {
      batch.set(ref, { questId: action.questId, savedAt: firestoreModule.serverTimestamp() }, { merge: true });
    } else {
      batch.delete(ref);
    }
  }

  batch.set(userRef, { updatedAt: firestoreModule.serverTimestamp() }, { merge: true });
  await batch.commit();
}

const progressRank: Record<QuestProgressStatus, number> = {
  Available: 0,
  'In Progress': 1,
  Completed: 2,
};

export async function mergeGuestAppState(uid: string, guestState: AppState) {
  const { db: activeDb, firestoreModule } = requireFirebase();
  const userRef = firestoreModule.doc(activeDb, 'users', uid);
  const placeRefs = guestState.savedPlaceIds.map(id => firestoreModule.doc(activeDb, 'users', uid, 'savedPlaces', id));
  const questRefs = guestState.savedQuestIds.map(id => firestoreModule.doc(activeDb, 'users', uid, 'savedQuests', id));
  const progressEntries = Object.entries(guestState.questProgress).filter(
    (entry): entry is [string, Exclude<QuestProgressStatus, 'Available'>] => entry[1] !== 'Available',
  );
  const progressRefs = progressEntries.map(([id]) => firestoreModule.doc(activeDb, 'users', uid, 'questProgress', id));
  const activityEntries = progressEntries.flatMap(([id, status]) => {
    const types = status === 'Completed' ? ['quest-started', 'quest-completed'] : ['quest-started'];
    return types.map(type => ({ id, status, ref: firestoreModule.doc(activeDb, 'users', uid, 'activity', `${type}-${id}`), type }));
  });
  const refs = [userRef, ...placeRefs, ...questRefs, ...progressRefs, ...activityEntries.map(item => item.ref)];

  await firestoreModule.runTransaction(activeDb, async transaction => {
    const snapshots = await Promise.all(refs.map(ref => transaction.get(ref)));
    const existing = new Map(refs.map((ref, index) => [ref.path, snapshots[index]]));

    if (existing.get(userRef.path)?.exists()) {
      transaction.set(userRef, { updatedAt: firestoreModule.serverTimestamp() }, { merge: true });
    }
    guestState.savedPlaceIds.forEach(placeId => {
      const ref = firestoreModule.doc(activeDb, 'users', uid, 'savedPlaces', placeId);
      if (!existing.get(ref.path)?.exists()) {
        transaction.set(ref, { placeId, savedAt: firestoreModule.serverTimestamp() });
      }
    });
    guestState.savedQuestIds.forEach(questId => {
      const ref = firestoreModule.doc(activeDb, 'users', uid, 'savedQuests', questId);
      if (!existing.get(ref.path)?.exists()) {
        transaction.set(ref, { questId, savedAt: firestoreModule.serverTimestamp() });
      }
    });
    progressEntries.forEach(([questId, guestStatus]) => {
      const ref = firestoreModule.doc(activeDb, 'users', uid, 'questProgress', questId);
      const snapshot = existing.get(ref.path);
      const accountRecord = snapshot?.exists() ? snapshot.data() : undefined;
      const accountStatus: QuestProgressStatus = accountRecord?.status === 'Completed' || accountRecord?.status === 'In Progress'
        ? accountRecord.status
        : 'Available';
      const guestStepCount = guestState.questStepProgress[questId] ?? (guestStatus === 'Completed' ? guestState.questTotalSteps[questId] ?? 0 : 0);
      const accountStepCount = Number.isInteger(accountRecord?.completedStepCount) ? Number(accountRecord?.completedStepCount) : 0;
      const shouldMergeSteps = guestStatus === accountStatus && guestStatus === 'In Progress' && guestStepCount > accountStepCount;
      if (progressRank[guestStatus] > progressRank[accountStatus] || shouldMergeSteps) {
        transaction.set(ref, {
          questId,
          status: progressRank[guestStatus] > progressRank[accountStatus] ? guestStatus : accountStatus,
          completedStepCount: guestStepCount,
          totalStepCount: guestState.questTotalSteps[questId] ?? guestStepCount,
          startedAt: accountRecord?.startedAt ?? firestoreModule.serverTimestamp(),
          ...(guestStatus === 'Completed' ? { completedAt: firestoreModule.serverTimestamp() } : {}),
          updatedAt: firestoreModule.serverTimestamp(),
        }, { merge: true });
      }
    });
    activityEntries.forEach(({ id, status, ref, type }) => {
      const snapshot = existing.get(ref.path);
      const shouldWrite = type === 'quest-started' || status === 'Completed';
      if (shouldWrite && !snapshot?.exists()) {
        transaction.set(ref, {
          type: type === 'quest-started' ? 'quest_started' : 'quest_completed',
          referenceId: id,
          timestamp: firestoreModule.serverTimestamp(),
        });
      }
    });
  });
}



/** User-owned reflection entries. These are available to signed-in and anonymous Firebase users. */
export function listenToJournalEntries(uid: string, onData: (entries: JournalEntry[]) => void, onError: (error: Error) => void) {
  const { db: activeDb, firestoreModule } = requireFirebase();
  const entriesRef = firestoreModule.collection(activeDb, 'users', uid, 'journalEntries');
  return firestoreModule.onSnapshot(entriesRef, snapshot => {
    const entries = snapshot.docs.map(document => {
      const data = document.data();
      return {
        id: document.id,
        title: typeof data.title === 'string' ? data.title : 'Untitled note',
        reflection: typeof data.reflection === 'string' ? data.reflection : '',
        destinationId: typeof data.destinationId === 'string' ? data.destinationId : null,
        createdAt: asDate(data.createdAt),
      };
    }).sort((left, right) => (right.createdAt?.getTime() ?? 0) - (left.createdAt?.getTime() ?? 0));
    onData(entries);
  }, onError);
}

export async function createJournalEntry(uid: string, title: string, reflection: string, destinationId: string | null = null) {
  const cleanTitle = title.trim();
  const cleanReflection = reflection.trim();
  if (cleanTitle.length < 2 || cleanTitle.length > 80 || cleanReflection.length < 2 || cleanReflection.length > 1200) {
    throw new Error('Add a short title and a reflection between 2 and 1,200 characters.');
  }
  const { db: activeDb, firestoreModule } = requireFirebase();
  const entriesRef = firestoreModule.collection(activeDb, 'users', uid, 'journalEntries');
  await firestoreModule.addDoc(entriesRef, {
    title: cleanTitle,
    reflection: cleanReflection,
    destinationId,
    createdAt: firestoreModule.serverTimestamp(),
  });
}


export async function updateJournalEntry(uid: string, entryId: string, title: string, reflection: string) {
  const cleanTitle = title.trim();
  const cleanReflection = reflection.trim();
  if (cleanTitle.length < 2 || cleanTitle.length > 80 || cleanReflection.length < 2 || cleanReflection.length > 1200) {
    throw new Error('Add a short title and a reflection between 2 and 1,200 characters.');
  }
  const { db: activeDb, firestoreModule } = requireFirebase();
  const entryRef = firestoreModule.doc(activeDb, 'users', uid, 'journalEntries', entryId);
  await firestoreModule.updateDoc(entryRef, { title: cleanTitle, reflection: cleanReflection });
}

export async function deleteJournalEntry(uid: string, entryId: string) {
  const { db: activeDb, firestoreModule } = requireFirebase();
  await firestoreModule.deleteDoc(firestoreModule.doc(activeDb, 'users', uid, 'journalEntries', entryId));
}
