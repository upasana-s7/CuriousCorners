/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';

jest.mock('../src/services/firebaseServices', () => ({
  authAvailable: true,
  listenToCatalog: (callback: (data: unknown) => void) => { callback({ destinations: jest.requireActual('../src/data/destinations').destinations, quests: jest.requireActual('../src/data/quests').sampleQuests }); return () => undefined; },
  ensureGuestIdentity: jest.fn().mockResolvedValue(null),
  observeAuth: (callback: (user: null) => void) => { callback(null); return () => undefined; },
  listenToAccountData: () => () => undefined,
  loginWithEmail: jest.fn(),
  registerWithEmail: jest.fn(),
  sendPasswordReset: jest.fn(),
  logout: jest.fn(),
  mergeGuestAppState: jest.fn(),
  persistAppAction: jest.fn(),
}));

import App from '../App';

test('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});
