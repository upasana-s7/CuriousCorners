import React, { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { User } from '@react-native-firebase/auth';
import {
  AccountData,
  AuthProfile,
  authAvailable,
  CatalogData,
  ensureUserProfile,
  ensureGuestIdentity,
  listenToAccountData,
  listenToCatalog,
  loginWithEmail,
  logout as firebaseLogout,
  mergeGuestAppState,
  observeAuth,
  persistAppAction,
  registerWithEmail,
  sendPasswordReset,
} from '../services/firebaseServices';
import { AppAction, AppState, appStateReducer, initialAppState } from './appState';
import { destinations as bundledDestinations } from '../data/destinations';
import { sampleQuests } from '../data/quests';

type AppStateContextValue = {
  state: AppState;
  catalog: CatalogData;
  catalogLoading: boolean;
  catalogError: string | null;
  dispatch: (action: AppAction) => void;
  user: AuthProfile | null;
  authAvailable: boolean;
  authLoading: boolean;
  accountLoading: boolean;
  syncError: string | null;
  clearSyncError: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  guestMigration: AppState | null;
  mergeGuestData: () => Promise<void>;
  dismissGuestMigration: () => void;
};

const AppStateContext = createContext<AppStateContextValue | null>(null);

function copyState(state: AppState): AppState {
  return {
    ...state,
    savedPlaceIds: [...state.savedPlaceIds],
    savedQuestIds: [...state.savedQuestIds],
    questProgress: { ...state.questProgress },
    questStepProgress: { ...state.questStepProgress },
    questTotalSteps: { ...state.questTotalSteps },
    completedQuestHistory: [...state.completedQuestHistory],
  };
}

function hasGuestData(state: AppState) {
  return state.savedPlaceIds.length > 0 || state.savedQuestIds.length > 0 ||
    Object.keys(state.questProgress).length > 0 || state.completedQuestHistory.length > 0;
}

function readableError(error: unknown, fallback: string) {
  const code = typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : '';
  if (code.includes('network-request-failed') || code.includes('unavailable')) return 'A network connection is needed to sync this change. You can keep browsing and try again when you are online.';
  if (code.includes('permission-denied')) return 'Firestore denied access to this account data. Check that the published rules allow this user path.';
  return fallback;
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [guestState, setGuestState] = useState<AppState>(initialAppState);
  const [accountState, setAccountState] = useState<AppState>(initialAppState);
  const [user, setUser] = useState<AuthProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [accountLoading, setAccountLoading] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [guestMigration, setGuestMigration] = useState<AppState | null>(null);
  const [catalog, setCatalog] = useState<CatalogData>({ destinations: bundledDestinations, quests: sampleQuests });
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const guestStateRef = useRef(guestState);
  const accountStateRef = useRef(accountState);
  const authUserRef = useRef<User | null>(null);
  const accountLoadingRef = useRef(false);
  const profileReadyRef = useRef(false);
  const accountUnsubscribeRef = useRef<(() => void) | null>(null);
  const guestSignInInFlightRef = useRef(false);

  const updateAccountLoading = useCallback((loading: boolean) => {
    accountLoadingRef.current = loading;
    setAccountLoading(loading);
  }, []);

  useEffect(() => {
    guestStateRef.current = guestState;
  }, [guestState]);

  useEffect(() => {
    accountStateRef.current = accountState;
  }, [accountState]);

  useEffect(() => listenToCatalog(data => {
    setCatalog(data);
    setCatalogLoading(false);
    setCatalogError(null);
  }, error => {
    setCatalogLoading(false);
    setCatalogError(readableError(error, 'The online catalog could not be loaded. Showing the saved starter catalog.'));
  }), []);

  useEffect(() => {
    const unsubscribe = observeAuth((nextUser) => {
      setAuthLoading(false);
      setSyncError(null);
      accountUnsubscribeRef.current?.();
      accountUnsubscribeRef.current = null;

      if (!nextUser) {
        authUserRef.current = null;
        setUser(null);
        accountStateRef.current = initialAppState;
        setAccountState(initialAppState);
        profileReadyRef.current = false;
        updateAccountLoading(false);
        setGuestMigration(null);
        if (authAvailable && !guestSignInInFlightRef.current) {
          guestSignInInFlightRef.current = true;
          void ensureGuestIdentity().catch((error: unknown) => {
            setSyncError(readableError(error, 'Guest sync is unavailable. You can keep browsing on this device.'));
          }).finally(() => { guestSignInInFlightRef.current = false; });
        }
        return;
      }

      if (authUserRef.current?.uid !== nextUser.uid) {
        authUserRef.current = nextUser;
        profileReadyRef.current = false;
        const blankAccount = copyState(initialAppState);
        accountStateRef.current = blankAccount;
        setAccountState(blankAccount);
      }
      // Auth callbacks can repeat for the same account; hold mutations until
      // profile recovery and the matching account snapshots finish again.
      profileReadyRef.current = false;
      updateAccountLoading(true);

      setUser({ uid: nextUser.uid, fullName: nextUser.displayName, email: nextUser.email, createdAt: null, accountType: nextUser.isAnonymous ? 'guest' : 'permanent' });
      const startAccountListener = () => {
        if (authUserRef.current?.uid !== nextUser.uid) return;
        accountUnsubscribeRef.current = listenToAccountData(nextUser, (data: AccountData) => {
          if (authUserRef.current?.uid !== nextUser.uid) return;
          const nextAccountState = { ...data.state, selectedDestinationId: accountStateRef.current.selectedDestinationId };
          accountStateRef.current = nextAccountState;
          setAccountState(nextAccountState);
          setUser(data.profile);
          updateAccountLoading(false);
          if (profileReadyRef.current) setSyncError(null);
        }, (error) => {
          if (authUserRef.current?.uid !== nextUser.uid) return;
          updateAccountLoading(false);
          setSyncError(readableError(error, 'Account data could not be loaded.'));
        });
      };

      // Do not expose account state to writes until its required profile exists.
      void ensureUserProfile(nextUser).then(() => {
        if (authUserRef.current?.uid !== nextUser.uid) return;
        profileReadyRef.current = true;
        startAccountListener();
      }).catch((error: unknown) => {
        if (authUserRef.current?.uid !== nextUser.uid) return;
        setSyncError(readableError(error, 'Your account profile could not be prepared. Try again when you are online.'));
        startAccountListener();
      });
    }, (error) => {
      setAuthLoading(false);
      setSyncError(readableError(error, 'Your sign-in status could not be checked.'));
    });

    return () => {
      unsubscribe();
      accountUnsubscribeRef.current?.();
    };
  }, [updateAccountLoading]);

  const applyAccountAction = useCallback((activeUser: User, action: AppAction) => {
    if (authUserRef.current?.uid !== activeUser.uid || accountLoadingRef.current) return;
    const previous = accountStateRef.current;
    const next = appStateReducer(previous, action);
    if (next === previous) return;
    accountStateRef.current = next;
    setAccountState(next);
    void persistAppAction(activeUser.uid, previous, next, action).then(result => {
      if ((action.type !== 'startQuest' && action.type !== 'completeQuest' && action.type !== 'completeQuestStep') || (result !== 'Available' && result !== 'In Progress' && result !== 'Completed' && typeof result !== 'number')) return;
      if (authUserRef.current?.uid !== activeUser.uid) return;
      const current = accountStateRef.current;
      // A later user action or snapshot takes precedence over this result.
      if (action.type === 'completeQuestStep') {
        if (current.questStepProgress[action.questId] !== action.stepIndex + 1 || typeof result !== 'number') return;
        const reconciled = { ...current, questStepProgress: { ...current.questStepProgress, [action.questId]: result } };
        accountStateRef.current = reconciled;
        setAccountState(reconciled);
        return;
      }
      const expected = action.type === 'startQuest' ? 'In Progress' : 'Completed';
      if (typeof result === 'number') return;
      if (current.questProgress[action.questId] !== expected) return;
      const completedQuestHistory = result === 'Completed' && !current.completedQuestHistory.includes(action.questId)
        ? [...current.completedQuestHistory, action.questId]
        : result === 'Available'
          ? current.completedQuestHistory.filter(id => id !== action.questId)
          : current.completedQuestHistory;
      const reconciled = {
        ...current,
        questProgress: result === 'Available'
          ? Object.fromEntries(Object.entries(current.questProgress).filter(([id]) => id !== action.questId))
          : { ...current.questProgress, [action.questId]: result },
        questStepProgress: result === 'Available'
          ? Object.fromEntries(Object.entries(current.questStepProgress).filter(([id]) => id !== action.questId))
          : action.type === 'startQuest'
            ? { ...current.questStepProgress, [action.questId]: 0 }
            : { ...current.questStepProgress, [action.questId]: action.totalSteps },
        questTotalSteps: result === 'Available'
          ? Object.fromEntries(Object.entries(current.questTotalSteps).filter(([id]) => id !== action.questId))
          : { ...current.questTotalSteps, [action.questId]: action.totalSteps },
        completedQuestHistory,
      };
      accountStateRef.current = reconciled;
      setAccountState(reconciled);
    }).catch((error: unknown) => {
      if (authUserRef.current?.uid === activeUser.uid) {
        // A transaction-backed quest start cannot queue offline. Avoid showing
        // uncommitted progress after that authoritative check fails.
        if ((action.type === 'startQuest' || action.type === 'completeQuest' || action.type === 'completeQuestStep') && accountStateRef.current === next) {
          accountStateRef.current = previous;
          setAccountState(previous);
        }
        setSyncError(readableError(error, 'This change could not be synced. Please try again.'));
      }
    });
  }, []);

  const dispatch = useCallback((action: AppAction) => {
    const activeUser = authUserRef.current;
    if (!activeUser) {
      const next = appStateReducer(guestStateRef.current, action);
      guestStateRef.current = next;
      setGuestState(next);
      return;
    }

    if (action.type === 'selectDestination') {
      const next = appStateReducer(accountStateRef.current, action);
      accountStateRef.current = next;
      setAccountState(next);
      return;
    }

    // Ignore account mutations until the profile and account snapshots are ready.
    if (accountLoadingRef.current) return;
    if (!profileReadyRef.current) {
      void ensureUserProfile(activeUser).then(() => {
        if (authUserRef.current?.uid !== activeUser.uid) return;
        profileReadyRef.current = true;
        setSyncError(null);
        applyAccountAction(activeUser, action);
      }).catch((error: unknown) => {
        if (authUserRef.current?.uid === activeUser.uid) {
          setSyncError(readableError(error, 'Your account profile could not be prepared. Try again when you are online.'));
        }
      });
      return;
    }
    applyAccountAction(activeUser, action);
  }, [applyAccountAction]);

  const rememberGuestDataForMigration = useCallback((snapshot: AppState = guestStateRef.current) => {
    setGuestMigration(hasGuestData(snapshot) ? copyState(snapshot) : null);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const guestSnapshot = authUserRef.current?.isAnonymous ? accountStateRef.current : guestStateRef.current;
    await loginWithEmail(email.trim(), password);
    rememberGuestDataForMigration(guestSnapshot);
  }, [rememberGuestDataForMigration]);

  const register = useCallback(async (fullName: string, email: string, password: string) => {
    const isUpgradingGuest = authUserRef.current?.isAnonymous === true;
    const result = await registerWithEmail(fullName.trim(), email.trim(), password);
    if (!isUpgradingGuest) rememberGuestDataForMigration();
    if (result.profileError) {
      setSyncError('Your account was created, but its Firestore profile needs another save. Check your connection and account rules.');
    }
  }, [rememberGuestDataForMigration]);

  const resetPassword = useCallback((email: string) => sendPasswordReset(email.trim()), []);

  const logout = useCallback(async () => {
    accountUnsubscribeRef.current?.();
    accountUnsubscribeRef.current = null;
    authUserRef.current = null;
    profileReadyRef.current = false;
    accountStateRef.current = initialAppState;
    setAccountState(initialAppState);
    updateAccountLoading(false);
    setUser(null);
    setGuestMigration(null);
    setSyncError(null);
    await firebaseLogout();
  }, [updateAccountLoading]);

  const mergeGuestData = useCallback(async () => {
    const activeUser = authUserRef.current;
    const guestSnapshot = guestMigration;
    if (!activeUser || !guestSnapshot || accountLoadingRef.current) return;
    await ensureUserProfile(activeUser);
    profileReadyRef.current = true;
    await mergeGuestAppState(activeUser.uid, guestSnapshot);
    setGuestMigration(null);
  }, [guestMigration]);

  const value = useMemo<AppStateContextValue>(() => ({
    state: user ? accountState : guestState,
    catalog,
    catalogLoading,
    catalogError,
    dispatch,
    user,
    authAvailable,
    authLoading,
    accountLoading,
    syncError,
    clearSyncError: () => setSyncError(null),
    login,
    register,
    resetPassword,
    logout,
    guestMigration,
    mergeGuestData,
    dismissGuestMigration: () => setGuestMigration(null),
  }), [accountLoading, accountState, authLoading, catalog, catalogError, catalogLoading, dispatch, guestMigration, guestState, login, logout, mergeGuestData, register, resetPassword, syncError, user]);

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) throw new Error('useAppState must be used inside AppStateProvider');
  return context;
}

