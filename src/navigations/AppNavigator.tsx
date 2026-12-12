import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../assets/theme';
import ExploreScreen from '../screens/ExploreScreen';
import MapScreen from '../screens/MapScreen';
import ProfileScreen from '../screens/ProfileScreen';
import QuestsScreen from '../screens/QuestsScreen';
import SavedScreen from '../screens/SavedScreen';
import { GuestMigrationPrompt, LoginScreen, RegistrationScreen } from '../screens/auth/AuthScreens';
import { useAppState } from '../state/AppStateProvider';

const tabs = [
  { name: 'Explore', icon: '\u2315' },
  { name: 'Map', icon: '\u25C7' },
  { name: 'Quests', icon: '\u2727' },
  { name: 'Saved', icon: '\u2661' },
  { name: 'Profile', icon: '\u25CE' },
] as const;
type TabName = (typeof tabs)[number]['name'];

function AppNavigator() {
  const [activeTab, setActiveTab] = useState<TabName>('Explore');
  const [authRoute, setAuthRoute] = useState<'login' | 'register' | null>(null);
  const { state, catalog, catalogLoading, catalogError, dispatch, user, authAvailable, authLoading, accountLoading, syncError, clearSyncError, login, register, resetPassword, logout, guestMigration, mergeGuestData, dismissGuestMigration } = useAppState();
  const [exploreDetailId, setExploreDetailId] = useState<string | null>(null);
  const [exploreDetailReturnTab, setExploreDetailReturnTab] = useState<TabName | null>(null);
  const [questDetailId, setQuestDetailId] = useState<string | null>(null);
  const [questDetailReturnTab, setQuestDetailReturnTab] = useState<TabName | null>(null);

  const selectedDestination = catalog.destinations.find((place) => place.id === state.selectedDestinationId) ?? null;
  const savedPlaces = state.savedPlaceIds.map((id) => catalog.destinations.find((place) => place.id === id)).filter((place) => place !== undefined);
  const savedQuests = state.savedQuestIds.map((id) => catalog.quests.find((quest) => quest.id === id)).filter((quest) => quest !== undefined);
  const completedQuests = state.completedQuestHistory.map((id) => catalog.quests.find((quest) => quest.id === id)).filter((quest) => quest !== undefined);
  const completedDestinationIds = [...new Set(completedQuests.map((quest) => quest.destinationId).filter((id): id is string => !!id))];

  const openDestinationDetails = (destinationId: string, returnTab: TabName = 'Explore') => {
    setExploreDetailId(destinationId);
    setExploreDetailReturnTab(returnTab);
    setActiveTab('Explore');
  };
  const closeDestinationDetails = () => {
    setExploreDetailId(null);
    if (exploreDetailReturnTab) setActiveTab(exploreDetailReturnTab);
    setExploreDetailReturnTab(null);
  };
  const openMap = (destinationId: string) => {
    dispatch({ type: 'selectDestination', destinationId });
    setActiveTab('Map');
  };
  const openQuest = (questId: string, returnTab: TabName = activeTab) => {
    setQuestDetailId(questId);
    setQuestDetailReturnTab(returnTab);
    setActiveTab('Quests');
  };
  const openQuestDestination = (destinationId: string) => {
    dispatch({ type: 'selectDestination', destinationId });
    setActiveTab('Map');
  };
  const selectQuest = (questId: string | null) => {
    setQuestDetailId(questId);
    if (questId) setQuestDetailReturnTab('Quests');
    else if (questDetailReturnTab) {
      setActiveTab(questDetailReturnTab);
      setQuestDetailReturnTab(null);
    }
  };

  return (
    <View style={styles.app}>
      <View style={[styles.screen, authRoute && styles.hidden]}>
        <View style={[styles.tabScreen, activeTab !== 'Explore' && styles.hidden]}>
          <ExploreScreen
            destinations={catalog.destinations}
            quests={catalog.quests}
            catalogLoading={catalogLoading}
            catalogError={catalogError}
            detailDestinationId={exploreDetailId}
            savedPlaceIds={state.savedPlaceIds}
            onCloseDetails={closeDestinationDetails}
            onOpenDetails={(destination) => openDestinationDetails(destination.id, 'Explore')}
            onExploreMap={openMap}
            onOpenQuest={openQuest}
            onToggleSaved={(destinationId) => dispatch({ type: 'toggleSavedPlace', destinationId })}
          />
        </View>
        <View style={[styles.tabScreen, activeTab !== 'Map' && styles.hidden]}>
          <MapScreen destinations={catalog.destinations} completedDestinationIds={completedDestinationIds} catalogLoading={catalogLoading} catalogError={catalogError} destination={selectedDestination} isVisible={activeTab === 'Map'} onSelectDestination={(destination) => dispatch({ type: 'selectDestination', destinationId: destination?.id ?? null })} onOpenDetails={(destinationId) => openDestinationDetails(destinationId, 'Map')} />
        </View>
        <View style={[styles.tabScreen, activeTab !== 'Quests' && styles.hidden]}>
          <QuestsScreen
            quests={catalog.quests}
            catalogLoading={catalogLoading}
            catalogError={catalogError}
            questStatuses={state.questProgress}
            questStepProgress={state.questStepProgress}
            onQuestStatusChange={(questId, status, totalSteps) => dispatch({ type: status === 'Completed' ? 'completeQuest' : 'startQuest', questId, totalSteps })}
            onQuestStepComplete={(questId, stepIndex, totalSteps) => dispatch({ type: 'completeQuestStep', questId, stepIndex, totalSteps })}
            savedQuestIds={state.savedQuestIds}
            onToggleSavedQuest={(questId) => dispatch({ type: 'toggleSavedQuest', questId })}
            selectedQuestId={questDetailId}
            onSelectQuest={selectQuest}
            onOpenDestination={openQuestDestination}
          />
        </View>
        <View style={[styles.tabScreen, activeTab !== 'Saved' && styles.hidden]}>
          <SavedScreen
            savedPlaces={savedPlaces}
            savedQuests={savedQuests}
            questStatuses={state.questProgress}
            onRemovePlace={(id) => dispatch({ type: 'toggleSavedPlace', destinationId: id })}
            onRemoveQuest={(id) => dispatch({ type: 'toggleSavedQuest', questId: id })}
            onOpenPlace={(id) => openDestinationDetails(id, 'Saved')}
            onOpenQuest={(id) => openQuest(id, 'Saved')}
            onOpenMap={openMap}
          />
        </View>
        <View style={[styles.tabScreen, activeTab !== 'Profile' && styles.hidden]}>
          <ProfileScreen
            quests={catalog.quests}
            questStatuses={state.questProgress}
            questStepProgress={state.questStepProgress}
            completedQuests={completedQuests}
            savedPlaceCount={savedPlaces.length}
            savedQuestCount={savedQuests.length}
            user={user}
            authAvailable={authAvailable}
            authLoading={authLoading}
            accountLoading={accountLoading}
            syncError={syncError}
            onSignIn={() => setAuthRoute('login')}
            onCreateAccount={() => setAuthRoute('register')}
            onSignOut={logout}
            onDismissSyncError={clearSyncError}
          />
        </View>
      </View>
      {!authRoute && <SafeAreaView edges={['bottom']} style={styles.tabSafe}>
        <View accessibilityRole="tablist" style={styles.tabBar}>
          {tabs.map((tab) => {
            const selected = activeTab === tab.name;
            return (
              <Pressable key={tab.name} accessibilityRole="tab" accessibilityLabel={tab.name} accessibilityState={{ selected }} onPress={() => setActiveTab(tab.name)} style={styles.tab}>
                <View style={[styles.iconWrap, selected && styles.iconWrapSelected]}><Text style={[styles.icon, selected && styles.iconSelected]}>{tab.icon}</Text></View>
                <Text style={[styles.tabLabel, selected && styles.tabLabelSelected]}>{tab.name}</Text>
              </Pressable>
            );
          })}
        </View>
      </SafeAreaView>}
      {authRoute === 'login' && <LoginScreen authAvailable={authAvailable} onBack={() => setAuthRoute(null)} onOpenRegistration={() => setAuthRoute('register')} onLogin={login} onResetPassword={resetPassword} />}
      {authRoute === 'register' && <RegistrationScreen authAvailable={authAvailable} onBack={() => setAuthRoute(null)} onOpenLogin={() => setAuthRoute('login')} onRegister={register} />}
      {!authRoute && user && guestMigration && !accountLoading && <GuestMigrationPrompt state={guestMigration} onMerge={mergeGuestData} onKeepSeparate={dismissGuestMigration} />}
    </View>
  );
}

const styles = StyleSheet.create({
  app: { backgroundColor: colors.background, flex: 1 },
  screen: { flex: 1 },
  tabScreen: { flex: 1 },
  hidden: { display: 'none' },
  tabSafe: { backgroundColor: colors.surface, borderTopColor: colors.line, borderTopWidth: StyleSheet.hairlineWidth },
  tabBar: { alignItems: 'center', flexDirection: 'row', height: 63, justifyContent: 'space-around', paddingHorizontal: 5 },
  tab: { alignItems: 'center', flex: 1, height: 59, justifyContent: 'center' },
  iconWrap: { alignItems: 'center', borderRadius: 15, height: 29, justifyContent: 'center', width: 42 },
  iconWrapSelected: { backgroundColor: '#E8EDE5' },
  icon: { color: colors.muted, fontSize: 21, lineHeight: 25 },
  iconSelected: { color: colors.forest, fontWeight: '700' },
  tabLabel: { color: colors.muted, fontSize: 9, marginTop: 2 },
  tabLabelSelected: { color: colors.forest, fontWeight: '700' },
});

export default AppNavigator;
