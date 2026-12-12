import type { User } from '@react-native-firebase/auth';
import { appStateReducer, initialAppState } from '../src/state/appState';
import { authAvailable, ensureUserProfile, listenToCatalog, persistAppAction } from '../src/services/firebaseServices';
import { destinations as bundledDestinations } from '../src/data/destinations';

const mockRecords = new Map<string, Record<string, unknown>>();
const mockWrites: Array<{ path: string; data: Record<string, unknown>; options?: unknown }> = [];
const mockTransaction = {
  get: jest.fn(async (ref: { path: string }) => {
    const data = mockRecords.get(ref.path);
    return { exists: () => !!data, data: () => data };
  }),
  set: jest.fn((ref: { path: string }, data: Record<string, unknown>, options?: unknown) => {
    mockWrites.push({ path: ref.path, data, options });
  }),
  update: jest.fn((ref: { path: string }, data: Record<string, unknown>) => {
    mockWrites.push({ path: ref.path, data });
  }),
};
const mockServerTimestamp = jest.fn(() => 'SERVER_TIMESTAMP');

jest.mock('@react-native-firebase/app', () => ({ getApp: () => ({}) }));
jest.mock('@react-native-firebase/auth', () => ({
  createUserWithEmailAndPassword: jest.fn(),
  getAuth: jest.fn(() => ({})),
  onAuthStateChanged: jest.fn(),
  sendPasswordResetEmail: jest.fn(),
  signInWithEmailAndPassword: jest.fn(),
  signOut: jest.fn(),
  updateProfile: jest.fn(),
}));
jest.mock('@react-native-firebase/firestore', () => ({
  collection: jest.fn((_db: unknown, ...parts: string[]) => ({ path: parts.join('/') })),
  doc: jest.fn((_db: unknown, ...parts: string[]) => ({ path: parts.join('/') })),
  getFirestore: jest.fn(() => ({})),
  onSnapshot: jest.fn(),
  runTransaction: jest.fn(async (_db: unknown, callback: (transaction: typeof mockTransaction) => Promise<void>) => callback(mockTransaction)),
  serverTimestamp: () => mockServerTimestamp(),
  writeBatch: jest.fn(() => ({
    set: jest.fn(), delete: jest.fn(), commit: jest.fn(async () => undefined),
  })),
}));
jest.mock('react-native', () => ({
  Platform: { OS: 'android' },
}));

const authUser = {
  uid: 'auth-user-1',
  displayName: 'Asha Rao',
  email: 'asha@example.com',
} as User;

describe('Firebase profile and quest writes', () => {
  beforeEach(() => {
    mockRecords.clear();
    mockWrites.splice(0);
    mockTransaction.get.mockClear();
    mockTransaction.set.mockClear();
    mockTransaction.update.mockClear();
    mockServerTimestamp.mockClear();
  });

  it('keeps Firebase authentication and Firestore enabled when native modules initialize', () => {
    expect(authAvailable).toBe(true);
  });

  it('creates a missing profile from Auth identity with both server timestamps', async () => {
    await ensureUserProfile(authUser);

    expect(mockWrites).toHaveLength(1);
    expect(mockWrites[0]).toEqual({
      path: 'users/auth-user-1',
      data: {
        uid: 'auth-user-1',
        fullName: 'Asha Rao',
        email: 'asha@example.com',
        accountType: 'permanent',
        createdAt: 'SERVER_TIMESTAMP',
        updatedAt: 'SERVER_TIMESTAMP',
      },
      options: undefined,
    });
  });

  it('leaves an existing profile and its createdAt untouched', async () => {
    const existing = {
      uid: 'auth-user-1', fullName: 'Existing Name', email: 'old@example.com',
      createdAt: 'ORIGINAL_CREATED_AT', updatedAt: 'ORIGINAL_UPDATED_AT',
    };
    mockRecords.set('users/auth-user-1', existing);

    await ensureUserProfile(authUser);

    expect(mockWrites).toHaveLength(0);
    expect(mockRecords.get('users/auth-user-1')).toBe(existing);
    expect(mockTransaction.set).not.toHaveBeenCalled();
  });

  it.each([
    ['already in progress', 'In Progress'],
    ['already completed', 'Completed'],
  ] as const)('does not write or reset timestamps when a quest is %s remotely', async (_label, status) => {
    const existingProgress = {
      status,
      startedAt: 'ORIGINAL_STARTED_AT',
      completedAt: status === 'Completed' ? 'ORIGINAL_COMPLETED_AT' : undefined,
      note: 'preserve this field too',
    };
    mockRecords.set('users/auth-user-1/questProgress/cubbon-noticer', existingProgress);
    const next = appStateReducer(initialAppState, { type: 'startQuest', questId: 'cubbon-noticer', totalSteps: 3 });

    const result = await persistAppAction('auth-user-1', initialAppState, next, { type: 'startQuest', questId: 'cubbon-noticer', totalSteps: 3 });

    expect(result).toBe(status);
    expect(mockWrites).toHaveLength(0);
    expect(mockTransaction.set).not.toHaveBeenCalled();
    expect(mockRecords.get('users/auth-user-1/questProgress/cubbon-noticer')).toEqual(existingProgress);
  });

  it('creates an absent quest progress record once with a server startedAt', async () => {
    const next = appStateReducer(initialAppState, { type: 'startQuest', questId: 'cubbon-noticer', totalSteps: 3 });

    await persistAppAction('auth-user-1', initialAppState, next, { type: 'startQuest', questId: 'cubbon-noticer', totalSteps: 3 });

    expect(mockWrites).toContainEqual({
      path: 'users/auth-user-1/questProgress/cubbon-noticer',
      data: {
        questId: 'cubbon-noticer',
        status: 'In Progress',
        completedStepCount: 0,
        totalStepCount: 3,
        startedAt: 'SERVER_TIMESTAMP',
        updatedAt: 'SERVER_TIMESTAMP',
      },
      options: undefined,
    });
  });

  it('persists only the next ordered activity for an active quest', async () => {
    mockRecords.set('users/auth-user-1/questProgress/cubbon-noticer', {
      questId: 'cubbon-noticer', status: 'In Progress', completedStepCount: 0, totalStepCount: 3, startedAt: 'STARTED',
    });
    const previous = {
      ...initialAppState,
      questProgress: { 'cubbon-noticer': 'In Progress' as const },
      questStepProgress: { 'cubbon-noticer': 0 },
      questTotalSteps: { 'cubbon-noticer': 3 },
    };
    const action = { type: 'completeQuestStep' as const, questId: 'cubbon-noticer', stepIndex: 0, totalSteps: 3 };
    const next = appStateReducer(previous, action);

    const result = await persistAppAction('auth-user-1', previous, next, action);

    expect(result).toBe(1);
    expect(mockTransaction.update).toHaveBeenCalledWith(
      { path: 'users/auth-user-1/questProgress/cubbon-noticer' },
      { completedStepCount: 1, totalStepCount: 3, updatedAt: 'SERVER_TIMESTAMP' },
    );
  });

  it('completes an active quest only after its final ordered activity', async () => {
    mockRecords.set('users/auth-user-1/questProgress/cubbon-noticer', {
      questId: 'cubbon-noticer', status: 'In Progress', completedStepCount: 2, totalStepCount: 3, startedAt: 'STARTED',
    });
    const previous = {
      ...initialAppState,
      questProgress: { 'cubbon-noticer': 'In Progress' as const },
      questStepProgress: { 'cubbon-noticer': 2 },
      questTotalSteps: { 'cubbon-noticer': 3 },
    };
    const action = { type: 'completeQuest' as const, questId: 'cubbon-noticer', totalSteps: 3 };
    const next = appStateReducer(previous, action);

    const result = await persistAppAction('auth-user-1', previous, next, action);

    expect(result).toBe('Completed');
    expect(mockTransaction.update).toHaveBeenCalledWith(
      { path: 'users/auth-user-1/questProgress/cubbon-noticer' },
      expect.objectContaining({ status: 'Completed', completedStepCount: 3, totalStepCount: 3 }),
    );
  });
});

describe('destination coordinate validation', () => {
  beforeEach(() => {
    const firestore = jest.requireMock('@react-native-firebase/firestore') as { onSnapshot: jest.Mock };
    firestore.onSnapshot.mockReset();
  });

  it('includes the verified coordinate pairs in the bundled destinations', () => {
    const coordinates = Object.fromEntries(bundledDestinations.map(place => [
      place.id,
      place.latitude === undefined && place.longitude === undefined
        ? undefined
        : [place.latitude, place.longitude],
    ]));

    expect(coordinates).toEqual({
      'cubbon-park': [12.97417, 77.59342],
      'tipu-palace': [12.95948, 77.5738],
      lalbagh: [12.94889, 77.58667],
      'blr-museum': [12.98919, 77.58799],
      'sankey-tank': [13.0093327, 77.5757293],
      'indiranagar-lanes': [12.97329, 77.64047],
      'third-wave-coffee': undefined,
    });
  });

  it('accepts absent or complete in-range pairs and filters incomplete or out-of-range Firestore locations', () => {
    const firestore = jest.requireMock('@react-native-firebase/firestore') as { onSnapshot: jest.Mock };
    const listeners = new Map<string, (snapshot: { docs: Array<{ id: string; data: () => Record<string, unknown> }> }) => void>();
    firestore.onSnapshot.mockImplementation((query: { path: string }, onNext: (snapshot: { docs: Array<{ id: string; data: () => Record<string, unknown> }> }) => void) => {
      listeners.set(query.path, onNext);
      return jest.fn();
    });

    const base = {
      name: 'Catalog place', area: 'Bengaluru', category: 'Outdoors',
      description: 'A catalog place.', image: 'https://example.com/place.jpg', note: 'A note.',
    };
    const onData = jest.fn();
    listenToCatalog(onData, jest.fn());
    listeners.get('destinations')?.({ docs: [
      { id: 'without-coordinates', data: () => ({ ...base }) },
      { id: 'valid-pair-north-west', data: () => ({ ...base, latitude: 90, longitude: -180 }) },
      { id: 'valid-pair-south-east', data: () => ({ ...base, latitude: -90, longitude: 180 }) },
      { id: 'latitude-only', data: () => ({ ...base, latitude: 12.9 }) },
      { id: 'longitude-only', data: () => ({ ...base, longitude: 77.5 }) },
      { id: 'latitude-too-high', data: () => ({ ...base, latitude: 90.01, longitude: 77.5 }) },
      { id: 'latitude-too-low', data: () => ({ ...base, latitude: -90.01, longitude: 77.5 }) },
      { id: 'longitude-too-high', data: () => ({ ...base, latitude: 12.9, longitude: 180.01 }) },
      { id: 'longitude-too-low', data: () => ({ ...base, latitude: 12.9, longitude: -180.01 }) },
    ] });
    listeners.get('quests')?.({ docs: [] });

    const accepted = onData.mock.calls[0][0].destinations as Array<{ id: string }>;
    expect(accepted.map(place => place.id)).toEqual([
      'without-coordinates', 'valid-pair-north-west', 'valid-pair-south-east',
    ]);
  });
});
