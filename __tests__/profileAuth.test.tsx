import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import ProfileScreen from '../src/screens/ProfileScreen';

describe('Profile account entry', () => {
  it('keeps account entry points visible while guest browsing works without Firebase', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<ProfileScreen
        quests={[]}
        questStatuses={{}}
        completedQuests={[]}
        savedPlaceCount={0}
        savedQuestCount={0}
        user={null}
        authAvailable={false}
        authLoading={false}
        accountLoading={false}
        syncError={null}
        onSignIn={jest.fn()}
        onCreateAccount={jest.fn()}
        onSignOut={jest.fn()}
        onDismissSyncError={jest.fn()}
      />);
    });
    expect(renderer.root.findByProps({ accessibilityLabel: 'Sign in' })).toBeTruthy();
    expect(renderer.root.findByProps({ accessibilityLabel: 'Create account' })).toBeTruthy();
    expect(renderer.root.findAll(node => String(node.type) === 'Text')
      .some(node => String(node.props.children).includes('keep browsing as a guest'))).toBe(true);
  });
});
