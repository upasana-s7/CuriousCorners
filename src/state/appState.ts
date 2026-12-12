export type QuestProgressStatus = 'Available' | 'In Progress' | 'Completed';

export type AppState = {
  savedPlaceIds: string[];
  savedQuestIds: string[];
  questProgress: Record<string, QuestProgressStatus>;
  questStepProgress: Record<string, number>;
  questTotalSteps: Record<string, number>;
  completedQuestHistory: string[];
  selectedDestinationId: string | null;
};

export type AppAction =
  | { type: 'toggleSavedPlace'; destinationId: string }
  | { type: 'toggleSavedQuest'; questId: string }
  | { type: 'startQuest'; questId: string; totalSteps: number }
  | { type: 'completeQuestStep'; questId: string; stepIndex: number; totalSteps: number }
  | { type: 'completeQuest'; questId: string; totalSteps: number }
  | { type: 'selectDestination'; destinationId: string | null };

export const initialAppState: AppState = {
  savedPlaceIds: [],
  savedQuestIds: [],
  questProgress: {},
  questStepProgress: {},
  questTotalSteps: {},
  completedQuestHistory: [],
  selectedDestinationId: null,
};

function toggleId(ids: string[], id: string) {
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
}

export function appStateReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'toggleSavedPlace':
      return { ...state, savedPlaceIds: toggleId(state.savedPlaceIds, action.destinationId) };
    case 'toggleSavedQuest':
      return { ...state, savedQuestIds: toggleId(state.savedQuestIds, action.questId) };
    case 'startQuest':
      if ((state.questProgress[action.questId] ?? 'Available') !== 'Available') return state;
      if (!Number.isInteger(action.totalSteps) || action.totalSteps < 1) return state;
      return { ...state, questProgress: { ...state.questProgress, [action.questId]: 'In Progress' }, questStepProgress: { ...state.questStepProgress, [action.questId]: 0 }, questTotalSteps: { ...state.questTotalSteps, [action.questId]: action.totalSteps } };
    case 'completeQuestStep':
      if (state.questProgress[action.questId] !== 'In Progress'
        || (state.questStepProgress[action.questId] ?? 0) !== action.stepIndex
        || action.stepIndex < 0 || action.stepIndex >= action.totalSteps) return state;
      return { ...state, questStepProgress: { ...state.questStepProgress, [action.questId]: action.stepIndex + 1 }, questTotalSteps: { ...state.questTotalSteps, [action.questId]: action.totalSteps } };
    case 'completeQuest':
      if (state.questProgress[action.questId] !== 'In Progress'
        || (state.questStepProgress[action.questId] ?? 0) !== action.totalSteps - 1) return state;
      return {
        ...state,
        questProgress: { ...state.questProgress, [action.questId]: 'Completed' },
        questStepProgress: { ...state.questStepProgress, [action.questId]: action.totalSteps },
        questTotalSteps: { ...state.questTotalSteps, [action.questId]: action.totalSteps },
        completedQuestHistory: state.completedQuestHistory.includes(action.questId)
          ? state.completedQuestHistory
          : [...state.completedQuestHistory, action.questId],
      };
    case 'selectDestination':
      return { ...state, selectedDestinationId: action.destinationId };
    default:
      return state;
  }
}
