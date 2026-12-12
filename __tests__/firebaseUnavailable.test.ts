import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { AppStateProvider, useAppState } from '../src/state/AppStateProvider';

jest.mock('react-native', () => ({ Platform: { OS: 'android' } }));
jest.mock('@react-native-firebase/app', () => ({
  getApp: () => { throw new Error('Native module NativeRNFBTurboApp is not registered.'); },
}));
jest.mock('@react-native-firebase/auth', () => ({}));
jest.mock('@react-native-firebase/firestore', () => ({}));

function GuestProbe() {
  const { authAvailable, state, dispatch } = useAppState();
  return React.createElement('guest-probe', {
    mode: authAvailable ? 'account' : 'guest',
    savedPlaces: state.savedPlaceIds.join(','),
    savePlace: () => dispatch({ type: 'toggleSavedPlace', destinationId: 'cubbon-park' }),
  });
}

describe('Firebase native modules missing from the installed app', () => {
  it('falls back to guest auth observation without crashing module initialization', async () => {
    let services!: typeof import('../src/services/firebaseServices');
    jest.isolateModules(() => {
      services = require('../src/services/firebaseServices') as typeof import('../src/services/firebaseServices');
    });

    expect(services.authAvailable).toBe(false);
    const callback = jest.fn();
    expect(services.observeAuth(callback, jest.fn())).toBeInstanceOf(Function);
    expect(callback).toHaveBeenCalledWith(null);
    await expect(services.loginWithEmail('guest@example.com', 'password')).rejects.toMatchObject({
      code: 'firebase/not-configured',
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(React.createElement(AppStateProvider, null, React.createElement(GuestProbe)));
    });
    const guestProbe = () => renderer.root.findByProps({ mode: 'guest' });
    expect(guestProbe().props.mode).toBe('guest');
    await ReactTestRenderer.act(() => guestProbe().props.savePlace());
    expect(guestProbe().props.savedPlaces).toBe('cubbon-park');
  });
});
