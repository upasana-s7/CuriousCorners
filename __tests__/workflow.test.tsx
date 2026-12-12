import React from 'react';
import { Alert } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ReactTestRenderer from 'react-test-renderer';
import AppNavigator from '../src/navigations/AppNavigator';
import { AppStateProvider } from '../src/state/AppStateProvider';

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

describe('cross-screen CuriousCorners workflow', () => {
  it('saves and opens places and quests, confirms completion once, and shares medals with Profile', async () => {
    const completionAlert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, right: 0, bottom: 0, left: 0 } }}><AppStateProvider><AppNavigator /></AppStateProvider></SafeAreaProvider>);
    });
    const textNodes = () => renderer.root.findAll((node) => String(node.type) === 'Text');
    const hasText = (text: string) => textNodes().some((node) => node.props.children === text || (Array.isArray(node.props.children) && node.props.children.includes(text)));
    const pressButton = async (label: string) => {
      const button = renderer.root.findAllByProps({ accessibilityLabel: label })[0];
      expect(button).toBeDefined();
      await ReactTestRenderer.act(() => button.props.onPress());
    };
    const tabLabels = ['Explore', 'Map', 'Quests', 'Saved', 'Profile'];
    const pressTab = async (name: string) => {
      const tab = renderer.root.findByProps({ accessibilityRole: 'tab', accessibilityLabel: name });
      await ReactTestRenderer.act(() => tab.props.onPress());
    };

    expect(tabLabels.map((name) => renderer.root.findByProps({ accessibilityRole: 'tab', accessibilityLabel: name }).props.accessibilityLabel)).toEqual(tabLabels);

    expect(renderer.root.findAll(node => typeof node.props.accessibilityLabel === 'string' && node.props.accessibilityLabel.startsWith("Open today's corner:")).length).toBeGreaterThan(0);
    await pressButton('Surprise me with a destination');
    expect(hasText('A NOTE FOR YOUR DAY')).toBe(true);
    await pressButton('Back to previous screen');

    await pressTab('Saved');
    expect(hasText('Nothing tucked away just yet.')).toBe(true);
    await pressTab('Explore');
    await pressButton('Save place');
    await pressButton('Open details for Cubbon Park');
    expect(hasText('Cubbon Park')).toBe(true);
    await pressButton('Open associated quest');
    expect(hasText('A slower lap of Cubbon')).toBe(true);

    await pressButton('Save quest');
    await pressButton('Add to My Quests');
    await pressButton('Mark activity 1 complete');
    await pressButton('Mark activity 2 complete');
    await pressButton('Mark quest complete');
    expect(completionAlert).toHaveBeenCalledTimes(1);
    expect(hasText('Active · 2 of 3 activities completed')).toBe(true);
    const confirmCompletion = completionAlert.mock.calls[0][2]?.find(button => button.text === 'Complete quest');
    expect(confirmCompletion?.onPress).toBeDefined();
    await ReactTestRenderer.act(() => confirmCompletion?.onPress?.());
    expect(hasText('Medal earned · this quest is in your completed field notes.')).toBe(true);
    expect(hasText('Completion confirmed · 3 of 3 activities')).toBe(true);
    expect(renderer.root.findAllByProps({ accessibilityLabel: 'Mark quest complete' })).toHaveLength(0);

    await pressTab('Profile');
    expect(hasText('QUESTS COMPLETED')).toBe(true);
    expect(hasText('1')).toBe(true);
    expect(hasText('A slower lap of Cubbon')).toBe(true);
    expect(hasText('POINTS EARNED')).toBe(true);
    expect(hasText('Curious Beginner')).toBe(true);
    expect(renderer.root.findByProps({ accessibilityLabel: '3 activities completed' })).toBeDefined();

    await pressTab('Saved');
    expect(hasText('Cubbon Park')).toBe(true);
    expect(hasText('A slower lap of Cubbon')).toBe(true);
    await pressButton('Open saved quest A slower lap of Cubbon');
    expect(hasText('Medal earned · this quest is in your completed field notes.')).toBe(true);
    await pressButton('Back to quests');
    expect(hasText('Saved places')).toBe(true);

    await pressButton('Open saved place Cubbon Park');
    await pressButton('Back to previous screen');
    expect(hasText('Saved places')).toBe(true);

    await pressButton('Explore Cubbon Park on map');
    expect(textNodes().some((node) => typeof node.props.children === 'string' && node.props.children.startsWith('Your selected corner'))).toBe(true);
    await pressButton('Read field note');
    await pressButton('Open selected place details');
    expect(hasText('A NOTE FOR YOUR DAY')).toBe(true);
    await pressButton('Back to previous screen');
    expect(textNodes().some((node) => typeof node.props.children === 'string' && node.props.children.startsWith('Your selected corner'))).toBe(true);

    await pressTab('Explore');
    await pressButton('Open details for Indiranagar back lanes');
    await pressButton('Explore Indiranagar back lanes on map');
    expect(hasText('FROM INDIRANAGAR · SAME-AREA GUIDE')).toBe(true);
    await pressButton('Select Third Wave Coffee Roasters from same-area discoveries');
    expect(textNodes().some((node) => typeof node.props.children === 'string' && node.props.children.includes('no verified map coordinates'))).toBe(true);

    await pressTab('Quests');
    await pressTab('Explore');
    await pressTab('Map');
    await pressTab('Saved');
    await pressTab('Profile');
    expect(tabLabels.map((name) => renderer.root.findByProps({ accessibilityRole: 'tab', accessibilityLabel: name }).props.accessibilityLabel)).toEqual(['Explore', 'Map', 'Quests', 'Saved', 'Profile']);
    completionAlert.mockRestore();
  }, 30000);

  it('lets guests browse and return from sign-in without losing local saved places', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, right: 0, bottom: 0, left: 0 } }}><AppStateProvider><AppNavigator /></AppStateProvider></SafeAreaProvider>);
    });
    const press = async (label: string) => {
      const button = renderer.root.findAllByProps({ accessibilityLabel: label })[0];
      expect(button).toBeDefined();
      await ReactTestRenderer.act(() => button.props.onPress());
    };
    const tab = async (name: string) => press(name);
    const hasText = (value: string) => renderer.root.findAll(node => String(node.type) === 'Text').some(node => node.props.children === value);

    await press('Save place');
    await tab('Profile');
    await press('Sign in');
    expect(hasText('Sign in to keep your saved places and field notes close.')).toBe(true);
    await press('Return to CuriousCorners');
    await tab('Saved');
    expect(hasText('Cubbon Park')).toBe(true);
  });
});


