import React from 'react';
import { Pressable, Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { AppState, initialAppState } from '../src/state/appState';
import { AccountData } from '../src/services/firebaseServices';
import { AppStateProvider, useAppState } from '../src/state/AppStateProvider';

let mockAuthCallback: ((user: unknown) => void) | undefined;
let mockAccountDataCallback: ((data: AccountData) => void) | undefined;
let mockResolveProfile: (() => void) | undefined;
const mockUser = { uid: 'account-1', displayName: 'Asha Rao', email: 'asha@example.com', isAnonymous: false };

const getPersistAppAction = () => (jest.requireMock('../src/services/firebaseServices') as { persistAppAction: jest.Mock }).persistAppAction;

jest.mock('../src/services/firebaseServices', () => ({
  authAvailable: true,
  listenToCatalog: (callback: (data: unknown) => void) => { callback({ destinations: [], quests: [] }); return () => undefined; },
  ensureGuestIdentity: jest.fn(),
  ensureUserProfile: jest.fn(() => new Promise<void>(resolve => { mockResolveProfile = resolve; })),
  listenToAccountData: jest.fn((_user: unknown, onData: (data: AccountData) => void) => {
    mockAccountDataCallback = onData;
    return () => undefined;
  }),
  loginWithEmail: jest.fn(),
  registerWithEmail: jest.fn(),
  sendPasswordReset: jest.fn(),
  logout: jest.fn(),
  mergeGuestAppState: jest.fn(),
  observeAuth: jest.fn((callback: (user: unknown) => void) => {
    mockAuthCallback = callback;
    return () => undefined;
  }),
  persistAppAction: jest.fn(async (..._args: unknown[]) => 'In Progress'),
}));

function StateHarness() {
  const { accountLoading, dispatch, state } = useAppState();
  return <>
    <Text>{accountLoading ? 'account-loading' : 'account-ready'}</Text>
    <Text>{`quest:${state.questProgress['cubbon-noticer'] ?? 'Available'}`}</Text>
    <Text>{`completed:${state.completedQuestHistory.length}`}</Text>
    <Pressable accessibilityLabel="Start quest" onPress={() => dispatch({ type: 'startQuest', questId: 'cubbon-noticer', totalSteps: 3 })} />
  </>;
}

describe('account state readiness', () => {
  beforeEach(() => {
    getPersistAppAction().mockClear();
    mockAuthCallback = undefined;
    mockAccountDataCallback = undefined;
    mockResolveProfile = undefined;
  });

  it('blocks starts while loading and reconciles an existing completed quest afterward', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<AppStateProvider><StateHarness /></AppStateProvider>);
    });
    await ReactTestRenderer.act(() => mockAuthCallback?.(mockUser));

    expect(renderer.root.findAllByProps({ children: 'account-loading' }).length).toBeGreaterThan(0);
    await ReactTestRenderer.act(() => renderer.root.findByProps({ accessibilityLabel: 'Start quest' }).props.onPress());
    expect(getPersistAppAction()).not.toHaveBeenCalled();

    await ReactTestRenderer.act(async () => {
      mockResolveProfile?.();
      await Promise.resolve();
    });
    await ReactTestRenderer.act(() => mockAccountDataCallback?.({
      profile: { uid: 'account-1', fullName: 'Asha Rao', email: 'asha@example.com', createdAt: null, accountType: 'permanent' },
      state: { ...initialAppState } as AppState,
    }));
    expect(renderer.root.findAllByProps({ children: 'account-ready' }).length).toBeGreaterThan(0);

    getPersistAppAction().mockResolvedValueOnce('In Progress');
    await ReactTestRenderer.act(async () => {
      renderer.root.findByProps({ accessibilityLabel: 'Start quest' }).props.onPress();
      await Promise.resolve();
    });
    expect(getPersistAppAction()).toHaveBeenCalledTimes(1);
    expect(getPersistAppAction().mock.calls[0][3]).toEqual({ type: 'startQuest', questId: 'cubbon-noticer', totalSteps: 3 });
    expect(renderer.root.findAllByProps({ children: 'quest:In Progress' }).length).toBeGreaterThan(0);
    expect(renderer.root.findAllByProps({ children: 'completed:0' }).length).toBeGreaterThan(0);
  });
});
