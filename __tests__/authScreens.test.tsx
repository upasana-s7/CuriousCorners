import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { LoginScreen, RegistrationScreen } from '../src/screens/auth/AuthScreens';

describe('registration form validation', () => {
  it('validates required fields and confirmation before creating an account', async () => {
    const onRegister = jest.fn().mockResolvedValue(undefined);
    const onBack = jest.fn();
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<RegistrationScreen onBack={onBack} onRegister={onRegister} />);
    });

    const press = async (label: string) => {
      const button = renderer.root.findByProps({ accessibilityLabel: label });
      await ReactTestRenderer.act(async () => { await button.props.onPress(); });
    };
    const enter = async (label: string, value: string) => {
      const input = renderer.root.findByProps({ accessibilityLabel: label });
      await ReactTestRenderer.act(() => input.props.onChangeText(value));
    };
    const hasText = (value: string) => renderer.root.findAll(node => String(node.type) === 'Text')
      .some(node => node.props.children === value);

    await press('Create account');
    expect(hasText('Enter your name so your journal has a name on it.')).toBe(true);
    expect(onRegister).not.toHaveBeenCalled();

    await enter('FULL NAME', 'Ananya Rao');
    await enter('EMAIL ADDRESS', 'ananya@example.com');
    await enter('PASSWORD  ·  8 CHARACTERS MINIMUM', 'curious123');
    await enter('CONFIRM PASSWORD', 'different123');
    await press('Create account');
    expect(hasText('The passwords do not match yet.')).toBe(true);
    expect(onRegister).not.toHaveBeenCalled();

    await enter('CONFIRM PASSWORD', 'curious123');
    await press('Create account');
    expect(onRegister).toHaveBeenCalledWith('Ananya Rao', 'ananya@example.com', 'curious123');
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});

describe('login form actions', () => {
  it('submits credentials and can request a password reset', async () => {
    const onLogin = jest.fn().mockResolvedValue(undefined);
    const onResetPassword = jest.fn().mockResolvedValue(undefined);
    const onBack = jest.fn();
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<LoginScreen onBack={onBack} onLogin={onLogin} onResetPassword={onResetPassword} />);
    });
    const press = async (label: string) => {
      const button = renderer.root.findByProps({ accessibilityLabel: label });
      await ReactTestRenderer.act(async () => { await button.props.onPress(); });
    };
    const enter = async (label: string, value: string) => {
      const input = renderer.root.findByProps({ accessibilityLabel: label });
      await ReactTestRenderer.act(() => input.props.onChangeText(value));
    };

    await enter('EMAIL ADDRESS', 'ananya@example.com');
    await enter('PASSWORD', 'curious123');
    await press('Sign in');
    expect(onLogin).toHaveBeenCalledWith('ananya@example.com', 'curious123');
    expect(onBack).toHaveBeenCalledTimes(1);
    await press('Send password reset email');
    expect(onResetPassword).toHaveBeenCalledWith('ananya@example.com');
  });
});

describe('unavailable Firebase installation', () => {
  it('keeps guest browsing available and explains why account actions are unavailable', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<RegistrationScreen authAvailable={false} onBack={jest.fn()} />);
    });
    expect(renderer.root.findAll(node => String(node.type) === 'Text')
      .some(node => String(node.props.children).includes('Firebase native modules are missing'))).toBe(true);
    expect(renderer.root.findAllByProps({ accessibilityLabel: 'Create account' })).toHaveLength(0);
    expect(renderer.root.findByProps({ accessibilityLabel: 'Return to CuriousCorners' })).toBeTruthy();
  });
});
