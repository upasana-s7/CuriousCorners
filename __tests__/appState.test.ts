import { appStateReducer, initialAppState } from '../src/state/appState';

describe('application state', () => {
  it('toggles saved places and quests without duplicates', () => {
    const withPlace = appStateReducer(initialAppState, { type: 'toggleSavedPlace', destinationId: 'cubbon-park' });
    expect(withPlace.savedPlaceIds).toEqual(['cubbon-park']);

    const withBoth = appStateReducer(withPlace, { type: 'toggleSavedQuest', questId: 'cubbon-noticer' });
    expect(withBoth.savedQuestIds).toEqual(['cubbon-noticer']);

    const placeRemoved = appStateReducer(withBoth, { type: 'toggleSavedPlace', destinationId: 'cubbon-park' });
    expect(placeRemoved.savedPlaceIds).toEqual([]);
    expect(placeRemoved.savedQuestIds).toEqual(['cubbon-noticer']);
  });

  it('allows a quest to progress once and records completion once', () => {
    const started = appStateReducer(initialAppState, { type: 'startQuest', questId: 'cubbon-noticer', totalSteps: 3 });
    expect(started.questProgress['cubbon-noticer']).toBe('In Progress');
    expect(appStateReducer(started, { type: 'startQuest', questId: 'cubbon-noticer', totalSteps: 3 })).toBe(started);

    const stepOne = appStateReducer(started, { type: 'completeQuestStep', questId: 'cubbon-noticer', stepIndex: 0, totalSteps: 3 });
    expect(stepOne.questStepProgress['cubbon-noticer']).toBe(1);
    expect(appStateReducer(stepOne, { type: 'completeQuestStep', questId: 'cubbon-noticer', stepIndex: 0, totalSteps: 3 })).toBe(stepOne);
    const stepTwo = appStateReducer(stepOne, { type: 'completeQuestStep', questId: 'cubbon-noticer', stepIndex: 1, totalSteps: 3 });

    const completed = appStateReducer(stepTwo, { type: 'completeQuest', questId: 'cubbon-noticer', totalSteps: 3 });
    expect(completed.questProgress['cubbon-noticer']).toBe('Completed');
    expect(completed.completedQuestHistory).toEqual(['cubbon-noticer']);
    expect(appStateReducer(completed, { type: 'completeQuest', questId: 'cubbon-noticer', totalSteps: 3 })).toBe(completed);
    expect(appStateReducer(initialAppState, { type: 'completeQuest', questId: 'cubbon-noticer', totalSteps: 3 })).toBe(initialAppState);
  });

  it('keeps the selected destination in shared state for the Map tab', () => {
    const selected = appStateReducer(initialAppState, { type: 'selectDestination', destinationId: 'cubbon-park' });
    expect(selected.selectedDestinationId).toBe('cubbon-park');
    expect(appStateReducer(selected, { type: 'selectDestination', destinationId: null }).selectedDestinationId).toBeNull();
  });
});
