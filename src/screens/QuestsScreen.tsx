import { useMemo, useRef, useState } from 'react';
import type { ComponentRef } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing } from '../assets/theme';
import { QuestProgressStatus } from '../state/appState';
import { Quest, QuestCategory } from '../data/quests';
export type { Quest } from '../data/quests';

const palette = {
  paper: '#F1E8D8',
  sheet: '#FBF6EC',
  ink: '#3D2B20',
  walnut: '#65432F',
  cinnamon: '#A75D3E',
  olive: '#747858',
  muted: '#897660',
  rule: '#D8C9B4',
};

const categories = ['All', 'Places', 'Food', 'Culture', 'Hidden Gems', 'Activities', 'Side Quests', 'Scavenger Hunts', 'Weekly Challenges'] as const;
const statuses = ['All', 'Available', 'In Progress', 'Completed'] as const;
type StatusFilter = QuestStatus | 'All';
type QuestFilter = QuestCategory | 'All';
export type QuestStatus = QuestProgressStatus;

type Props = {
  quests: Quest[];
  catalogLoading: boolean;
  catalogError: string | null;
  questStatuses: Record<string, QuestStatus>;
  questStepProgress: Record<string, number>;
  onQuestStatusChange: (questId: string, status: QuestStatus, totalSteps: number) => void;
  onQuestStepComplete: (questId: string, stepIndex: number, totalSteps: number) => void;
  savedQuestIds: string[];
  onToggleSavedQuest: (questId: string) => void;
  selectedQuestId: string | null;
  onSelectQuest: (questId: string | null) => void;
  onOpenDestination: (destinationId: string) => void;
};

function QuestsScreen({ quests, catalogLoading, catalogError, questStatuses, questStepProgress, onQuestStatusChange, onQuestStepComplete, savedQuestIds, onToggleSavedQuest, selectedQuestId, onSelectQuest, onOpenDestination }: Props) {
  const [category, setCategory] = useState<QuestFilter>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const getStatus = (quest: Quest): QuestStatus => questStatuses[quest.id] ?? 'Available';
  const matchingQuests = useMemo(() => quests.filter((quest) => {
    const categoryMatches = category === 'All' || quest.category === category;
    const statusMatches = statusFilter === 'All' || (questStatuses[quest.id] ?? 'Available') === statusFilter;
    return categoryMatches && statusMatches;
  }), [category, questStatuses, quests, statusFilter]);
  const featured = matchingQuests.find((quest) => quest.featured) ?? matchingQuests[0];
  const completedCount = quests.filter((quest) => (questStatuses[quest.id] ?? 'Available') === 'Completed').length;
  const activeCount = quests.filter((quest) => (questStatuses[quest.id] ?? 'Available') === 'In Progress').length;
  const remaining = matchingQuests.filter((quest) => quest.id !== featured?.id);
  const selectedQuest = quests.find((quest) => quest.id === selectedQuestId);

  const openQuest = (quest: Quest) => {
    onSelectQuest(quest.id);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };
  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {(catalogLoading || catalogError) && <Text accessibilityLiveRegion="polite" style={{ color: palette.muted, fontSize: 9, marginHorizontal: spacing.screen, marginTop: 8 }}>{catalogLoading ? 'Updating the field log…' : `${catalogError} The saved field log is shown.`}</Text>}
        <View style={styles.masthead}>
          <View><Text style={styles.kicker}>BENGALURU  ·  ILLUSTRATIVE SAMPLE QUESTS</Text><Text style={styles.wordmark}>CURIOUSCORNERS  /  FIELD LOG</Text></View>
          <View style={styles.issueStamp}><Text style={styles.stampTop}>CITY</Text><Text style={styles.stampBottom}>QUESTS</Text></View>
        </View>

        {selectedQuest ? (
          <QuestDetail quest={selectedQuest} status={getStatus(selectedQuest)} completedSteps={questStepProgress[selectedQuest.id] ?? 0} saved={savedQuestIds.includes(selectedQuest.id)} onBack={() => { onSelectQuest(null); scrollRef.current?.scrollTo({ y: 0, animated: false }); }} onStatusChange={(status) => onQuestStatusChange(selectedQuest.id, status, selectedQuest.instructions.length)} onCompleteStep={(stepIndex) => onQuestStepComplete(selectedQuest.id, stepIndex, selectedQuest.instructions.length)} onToggleSaved={() => onToggleSavedQuest(selectedQuest.id)} onOpenDestination={selectedQuest.destinationId ? () => onOpenDestination(selectedQuest.destinationId as string) : undefined} />
        ) : (
          <>
            <View style={styles.hero}>
              <Text style={styles.eyebrow}>A REASON TO TAKE THE LONG WAY</Text>
              <Text style={styles.title}>Quests</Text>
              <View style={styles.heroFoot}><Text style={styles.subtitle}>Little adventures await.</Text><Text style={styles.handNote}>step out,{ '\n' }look closer ↗</Text></View>
            </View>

            <View style={styles.questSummary}><View style={styles.summaryIntro}><Text style={styles.summaryEyebrow}>YOUR FIELD LOG</Text><Text style={styles.summaryTitle}>Every little outing counts.</Text></View><View style={styles.summaryStat}><Text style={styles.summaryNumber}>{quests.length}</Text><Text style={styles.summaryLabel}>QUESTS</Text></View><View style={styles.summaryStat}><Text style={styles.summaryNumber}>{activeCount}</Text><Text style={styles.summaryLabel}>ACTIVE</Text></View><View style={styles.summaryStat}><Text style={styles.summaryNumber}>{completedCount}</Text><Text style={styles.summaryLabel}>DONE</Text></View></View>

            <Text style={styles.filterCaption}>PICK YOUR KIND OF DETOUR</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
              {categories.map((item) => <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected: category === item }} onPress={() => setCategory(item)} style={[styles.categoryChip, category === item && styles.categoryChipActive]}><Text style={[styles.categoryText, category === item && styles.categoryTextActive]}>{item}</Text></Pressable>)}
            </ScrollView>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.statusRow}>
              {statuses.map((item) => {
                const count = item === 'All' ? quests.filter((quest) => category === 'All' || quest.category === category).length : quests.filter((quest) => (category === 'All' || quest.category === category) && (questStatuses[quest.id] ?? 'Available') === item).length;
                const label = item === 'In Progress' ? 'Active' : item;
                return <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected: statusFilter === item }} onPress={() => setStatusFilter(item)} style={[styles.statusTab, statusFilter === item && styles.statusTabActive]}><Text style={[styles.statusText, statusFilter === item && styles.statusTextActive]}>{label}</Text><Text style={[styles.statusCount, statusFilter === item && styles.statusTextActive]}>{count}</Text></Pressable>;
              })}
            </ScrollView>

            {featured ? <>
              <SectionHeading number="01" title="A little adventure" note="TODAY’S FIELD NOTE" />
              <FeaturedQuest quest={featured} status={getStatus(featured)} completedSteps={questStepProgress[featured.id] ?? 0} onPress={() => openQuest(featured)} />
              {remaining.length > 0 && <>
                <View style={styles.divider} />
                <SectionHeading number="02" title="More ways to wander" note={`${matchingQuests.length} LOCAL QUEST${matchingQuests.length === 1 ? '' : 'S'}`} />
                <View style={styles.questList}>{remaining.map((quest, index) => <QuestRow key={quest.id} quest={quest} status={getStatus(quest)} completedSteps={questStepProgress[quest.id] ?? 0} index={index + 1} onPress={() => openQuest(quest)} />)}</View>
              </>}
            </> : <EmptyQuests status={statusFilter} category={category} />}
            {statusFilter === 'Completed' && <MedalCollection quests={matchingQuests} />}

            <View style={styles.disclaimer}><Text style={styles.disclaimerMark}>✳</Text><Text style={styles.disclaimerText}>These are sample quests for Bengaluru. Go at your own pace; no GPS check-in is needed.</Text></View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionHeading({ number, title, note }: { number: string; title: string; note: string }) {
  return <View style={styles.sectionHeading}><Text style={styles.sectionNumber}>{number}</Text><View style={styles.sectionCopy}><Text style={styles.sectionTitle}>{title}</Text><Text style={styles.sectionNote}>{note}</Text></View><Text style={styles.sectionArrow}>↘</Text></View>;
}

function FeaturedQuest({ quest, status, completedSteps, onPress }: { quest: Quest; status: QuestStatus; completedSteps: number; onPress: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={styles.featuredPaper}>
    <View style={styles.tape} />
    <View style={styles.featuredTop}><Text style={styles.featuredLabel}>FIELD NOTE  /  0{quest.id.slice(0, 1).toUpperCase()}</Text><Text style={styles.featuredCategory}>{quest.category.toUpperCase()}</Text></View>
    <Text style={styles.featuredTitle}>{quest.title}</Text>
    <Text style={styles.location}>⌖  {quest.location}</Text>
    <Text style={styles.featuredDescription}>{quest.description}</Text>
    <View style={styles.ticketRule} />
    <View style={styles.ticketMeta}><Text style={styles.metaValue}>{quest.difficulty.toUpperCase()}</Text><Text style={styles.metaDot}>·</Text><Text style={styles.metaValue}>{quest.duration.toUpperCase()}</Text><Text style={styles.reward}>✳  {quest.points} PTS</Text></View>
    <View style={styles.featuredBottom}><Text style={styles.currentStatus}>{displayStatus(status).toUpperCase()}{status !== 'Available' ? `  ·  ${status === 'Completed' ? quest.instructions.length : completedSteps}/${quest.instructions.length}` : ''}</Text><Text style={styles.openLabel}>OPEN QUEST  ↗</Text></View>
  </Pressable>;
}

function QuestRow({ quest, status, completedSteps, index, onPress }: { quest: Quest; status: QuestStatus; completedSteps: number; index: number; onPress: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={styles.questRow}>
    <View style={styles.rowIndex}><Text style={styles.rowIndexText}>0{index}</Text><View style={styles.rowIndexRule} /></View>
    <View style={styles.rowCopy}><Text style={styles.rowCategory}>{quest.category.toUpperCase()}  ·  {quest.difficulty.toUpperCase()}</Text><Text style={styles.rowTitle}>{quest.title}</Text><Text style={styles.rowLocation}>{quest.location}</Text><Text numberOfLines={2} style={styles.rowDescription}>{quest.description}</Text><Text style={styles.rowStatus}>{displayStatus(status).toUpperCase()}{status !== 'Available' ? `  ·  ${completedSteps}/${quest.instructions.length} STEPS` : ''}  ·  {quest.points} PTS</Text></View>
    <Text style={styles.rowArrow}>↗</Text>
  </Pressable>;
}

function QuestDetail({ quest, status, completedSteps, saved, onBack, onStatusChange, onCompleteStep, onToggleSaved, onOpenDestination }: { quest: Quest; status: QuestStatus; completedSteps: number; saved: boolean; onBack: () => void; onStatusChange: (status: QuestStatus) => void; onCompleteStep: (stepIndex: number) => void; onToggleSaved: () => void; onOpenDestination?: () => void }) {
  const totalSteps = quest.instructions.length;
  const isExpired = quest.kind === 'weekly' && !!quest.expiresOn && Date.now() > new Date(`${quest.expiresOn}T23:59:59`).getTime();
  const effectiveCompletedSteps = status === 'Completed' ? totalSteps : completedSteps;
  const progress = totalSteps ? Math.round((effectiveCompletedSteps / totalSteps) * 100) : 0;
  const finalStepReady = status === 'In Progress' && effectiveCompletedSteps === totalSteps - 1;
  const confirmCompletion = () => Alert.alert(
    'Complete this quest?',
    'This confirms the final activity in your field log. CuriousCorners does not verify visits with GPS.',
    [
      { text: 'Not yet', style: 'cancel' },
      { text: 'Complete quest', onPress: () => onStatusChange('Completed') },
    ],
  );

  return <View style={styles.detail}>
    <Pressable accessibilityRole="button" accessibilityLabel="Back to quests" onPress={onBack} style={styles.backButton}><Text style={styles.backText}>←  BACK TO THE FIELD LOG</Text></Pressable>
    <View style={styles.detailStamp}><Text style={styles.detailStampTop}>BENGALURU FIELD NOTE</Text><Text style={styles.detailStampBottom}>{quest.category.toUpperCase()}  /  {quest.difficulty.toUpperCase()}</Text></View>
    <Text style={styles.detailTitle}>{quest.title}</Text>
    <Text style={styles.detailLocation}>⌖  {quest.location}</Text>
    {quest.kind === 'weekly' && quest.expiresOn ? <Text style={{ color: isExpired ? palette.cinnamon : palette.olive, fontSize: 8, fontWeight: '700', letterSpacing: 0.7, marginTop: 7 }}>{isExpired ? 'CHALLENGE WINDOW ENDED' : `WEEKLY CHALLENGE · ENDS ${new Date(`${quest.expiresOn}T23:59:59`).toLocaleDateString()}`}</Text> : null}
    <View style={styles.detailMeta}><Meta label="TIME" value={quest.duration} /><Meta label="REWARD" value={`${quest.points} points`} /><Meta label="STATUS" value={displayStatus(status)} /></View>
    <View accessibilityLabel={`Quest progress ${progress} percent`} style={styles.progressCard}>
      <View style={styles.progressHeader}><Text style={styles.progressLabel}>QUEST PROGRESS</Text><Text style={styles.progressPercent}>{progress}%</Text></View>
      <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${progress}%` }]} /></View>
      <Text style={styles.progressCopy}>{status === 'Available' ? `Not started · 0 of ${totalSteps} activities` : status === 'Completed' ? `Completion confirmed · ${totalSteps} of ${totalSteps} activities` : `Active · ${effectiveCompletedSteps} of ${totalSteps} activities completed`}</Text>
    </View>
    <Text style={styles.detailSectionTitle}>Your objective</Text>
    <Text style={styles.detailDescription}>{quest.description}</Text>
    <Pressable accessibilityRole="button" accessibilityLabel={saved ? 'Remove saved quest' : 'Save quest'} onPress={onToggleSaved} style={styles.saveQuestButton}><Text style={styles.saveQuestText}>{saved ? '♥  Saved to your journal  ·  Remove' : '♡  Save this quest'}</Text></Pressable>
    {onOpenDestination && <Pressable accessibilityRole="button" accessibilityLabel="Open quest destination on map" onPress={onOpenDestination} style={styles.linkedPlaceButton}><Text style={styles.linkedPlaceText}>See the place on your map  ↗</Text></Pressable>}
    <Text style={styles.detailSectionTitle}>Your little itinerary</Text>
    {quest.instructions.map((instruction, index) => {
      const done = index < effectiveCompletedSteps;
      const locked = status === 'In Progress' && index > effectiveCompletedSteps;
      const stepState = done ? 'DONE' : status === 'In Progress' ? locked ? 'LOCKED' : 'CURRENT' : null;
      return <View key={`${index}-${instruction}`} style={[styles.instruction, done && styles.instructionDone, locked && styles.instructionLocked]}>
        <Text style={styles.instructionNumber}>{done ? '✓' : `0${index + 1}`}</Text>
        <Text style={styles.instructionText}>{locked ? 'Complete the current activity to unlock this step.' : instruction}</Text>
        {stepState && <Text style={[styles.stepDone, locked && styles.stepLocked, stepState === 'CURRENT' && styles.stepCurrent]}>{stepState}</Text>}
      </View>;
    })}
    <View style={styles.photoNote}><Text style={styles.photoIcon}>▧</Text><View style={styles.photoCopy}><Text style={styles.photoTitle}>A small reflection</Text><Text style={styles.photoDescription}>What caught your attention? You can jot it down in your own notes if you like.</Text></View></View>
    {isExpired && status !== 'Completed' ? <View style={styles.completedNote}><Text style={styles.completedMark}>⌁</Text><Text style={styles.completedText}>This weekly challenge has ended. Your saved progress is kept, but new steps can no longer be submitted.</Text></View> : null}
    {status === 'Available' && !isExpired && <Pressable accessibilityRole="button" accessibilityLabel="Add to My Quests" onPress={() => onStatusChange('In Progress')} style={styles.primaryAction}><Text style={styles.primaryActionText}>Add to My Quests  ↗</Text></Pressable>}
    {status === 'In Progress' && !isExpired && (finalStepReady
      ? <Pressable accessibilityRole="button" accessibilityLabel="Mark quest complete" onPress={confirmCompletion} style={styles.primaryAction}><Text style={styles.primaryActionText}>Confirm final activity & earn medal  ✓</Text></Pressable>
      : <Pressable accessibilityRole="button" accessibilityLabel={`Mark activity ${completedSteps + 1} complete`} onPress={() => onCompleteStep(completedSteps)} style={styles.primaryAction}><Text style={styles.primaryActionText}>Mark activity {completedSteps + 1} complete  ✓</Text></Pressable>)}
    {status === 'Completed' && <View style={styles.completedNote}><Text style={styles.completedMark}>✳</Text><Text style={styles.completedText}>Medal earned · this quest is in your completed field notes.</Text></View>}
    <Text style={styles.manualNote}>SELF-GUIDED  ·  NO GPS VERIFICATION</Text>
  </View>;
}

function MedalCollection({ quests }: { quests: Quest[] }) {
  return <>
    <View style={styles.divider} />
    <SectionHeading number="03" title="Your medal shelf" note={`${quests.length} EARNED ${quests.length === 1 ? 'MEDAL' : 'MEDALS'}`} />
    {quests.length ? <View style={styles.medalList}>{quests.map((quest, index) => (
      <View key={quest.id} accessibilityLabel={`Earned medal for ${quest.title}`} style={styles.medalCard}>
        <View style={styles.medalSeal}><Text style={styles.medalSymbol}>✳</Text></View>
        <View style={styles.medalCopy}><Text style={styles.medalLabel}>FIELD MEDAL  /  0{index + 1}</Text><Text style={styles.medalTitle}>{quest.title}</Text><Text style={styles.medalReward}>{quest.points} points earned</Text></View>
      </View>
    ))}</View> : <Text style={styles.emptyCopy}>Complete a quest to earn your first field medal.</Text>}
  </>;
}

function displayStatus(status: QuestStatus) {
  return status === 'In Progress' ? 'Active' : status;
}

function Meta({ label, value }: { label: string; value: string }) {
  return <View style={styles.metaCell}><Text style={styles.metaLabel}>{label}</Text><Text style={styles.metaDetail}>{value}</Text></View>;
}

function EmptyQuests({ status, category }: { status: StatusFilter; category: QuestFilter }) {
  const statusLabel = status === 'All' ? 'matching' : status === 'In Progress' ? 'active' : status.toLowerCase();
  return <View style={styles.emptyState}><View style={styles.emptyStamp}><Text style={styles.emptyStampText}>NEXT{ '\n' }PAGE</Text></View><Text style={styles.emptyTitle}>No {statusLabel} quests{category !== 'All' ? ` in ${category.toLowerCase()}` : ''} yet.</Text><Text style={styles.emptyCopy}>Choose another chapter or check back for a new city adventure.</Text></View>;
}

const styles = StyleSheet.create({
  safe: { backgroundColor: palette.paper, flex: 1 },
  content: { paddingBottom: 35 },
  masthead: { alignItems: 'center', borderBottomColor: palette.rule, borderBottomWidth: StyleSheet.hairlineWidth, flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: spacing.screen, paddingBottom: 13, paddingTop: 9 },
  kicker: { color: palette.muted, fontSize: 7, letterSpacing: 1 },
  wordmark: { color: palette.ink, fontSize: 10, fontWeight: '800', letterSpacing: 1.2, marginTop: 4 },
  issueStamp: { alignItems: 'center', borderColor: palette.cinnamon, borderStyle: 'dashed', borderWidth: 1, paddingHorizontal: 7, paddingVertical: 5, transform: [{ rotate: '3deg' }] },
  stampTop: { color: palette.cinnamon, fontSize: 7, fontWeight: '700', letterSpacing: 1 },
  stampBottom: { color: palette.cinnamon, fontFamily: 'Georgia', fontSize: 9, marginTop: 2 },
  hero: { paddingHorizontal: spacing.screen, paddingTop: 27 },
  eyebrow: { color: palette.cinnamon, fontSize: 8, fontWeight: '700', letterSpacing: 1.2 },
  title: { color: palette.ink, fontFamily: 'Georgia', fontSize: 44, lineHeight: 49, marginTop: 10 },
  heroFoot: { alignItems: 'flex-end', flexDirection: 'row', justifyContent: 'space-between', marginTop: 7 },
  subtitle: { color: palette.muted, flex: 1, fontSize: 13, lineHeight: 20 },
  handNote: { color: palette.olive, fontFamily: 'Georgia', fontSize: 14, fontStyle: 'italic', lineHeight: 17, marginLeft: 8, textAlign: 'right', transform: [{ rotate: '-4deg' }] },
  filterCaption: { color: palette.muted, fontSize: 7, letterSpacing: 1.1, marginHorizontal: spacing.screen, marginTop: 20 },
  categoryRow: { gap: 7, paddingHorizontal: spacing.screen, paddingTop: 8, paddingBottom: 2 },
  categoryChip: { backgroundColor: 'rgba(251,246,236,0.5)', borderColor: palette.rule, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 8 },
  categoryChipActive: { backgroundColor: palette.walnut, borderColor: palette.walnut },
  categoryText: { color: palette.walnut, fontSize: 9 },
  categoryTextActive: { color: palette.sheet, fontWeight: '600' },
  statusRow: { gap: 15, marginHorizontal: spacing.screen, marginTop: 13 },
  statusTab: { alignItems: 'center', borderBottomColor: 'transparent', borderBottomWidth: 2, flexDirection: 'row', gap: 5, paddingBottom: 7 },
  statusTabActive: { borderBottomColor: palette.cinnamon },
  statusText: { color: palette.muted, fontSize: 10 },
  statusTextActive: { color: palette.walnut, fontWeight: '700' },
  statusCount: { color: palette.olive, fontSize: 8 },
  questSummary: { alignItems: 'center', backgroundColor: '#EAE0CE', flexDirection: 'row', gap: 10, marginHorizontal: spacing.screen, marginTop: 19, padding: 11 },
  summaryIntro: { flex: 1 },
  summaryEyebrow: { color: palette.cinnamon, fontSize: 6, fontWeight: '700', letterSpacing: 0.9 },
  summaryTitle: { color: palette.walnut, fontFamily: 'Georgia', fontSize: 12, fontStyle: 'italic', marginTop: 4 },
  summaryStat: { alignItems: 'center', borderLeftColor: '#D4C5AF', borderLeftWidth: 1, minWidth: 34, paddingLeft: 8 },
  summaryNumber: { color: palette.ink, fontFamily: 'Georgia', fontSize: 17 },
  summaryLabel: { color: palette.muted, fontSize: 5, fontWeight: '700', letterSpacing: 0.5, marginTop: 2 },
  sectionHeading: { alignItems: 'center', flexDirection: 'row', gap: 10, marginHorizontal: spacing.screen, marginTop: 22, marginBottom: 12 },
  sectionNumber: { color: palette.cinnamon, fontFamily: 'Georgia', fontSize: 16, fontStyle: 'italic' },
  sectionCopy: { flex: 1 },
  sectionTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 20, lineHeight: 24 },
  sectionNote: { color: palette.muted, fontSize: 7, letterSpacing: 1, marginTop: 3 },
  sectionArrow: { color: palette.olive, fontSize: 15 },
  featuredPaper: { backgroundColor: palette.sheet, borderColor: '#E8DDCA', borderWidth: 1, marginHorizontal: spacing.screen, padding: 15, position: 'relative' },
  tape: { backgroundColor: 'rgba(190,160,113,0.66)', height: 13, position: 'absolute', right: 31, top: -5, transform: [{ rotate: '4deg' }], width: 57, zIndex: 1 },
  featuredTop: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  featuredLabel: { color: palette.cinnamon, fontSize: 7, fontWeight: '700', letterSpacing: 1 },
  featuredCategory: { borderColor: palette.rule, borderWidth: 1, color: palette.olive, fontSize: 7, letterSpacing: 0.7, overflow: 'hidden', paddingHorizontal: 6, paddingVertical: 3 },
  featuredTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 24, lineHeight: 29, marginTop: 13 },
  location: { color: palette.olive, fontSize: 9, marginTop: 5 },
  featuredDescription: { color: palette.muted, fontSize: 11, lineHeight: 17, marginTop: 10 },
  ticketRule: { borderBottomColor: palette.rule, borderBottomWidth: 1, borderStyle: 'dashed', marginTop: 14 },
  ticketMeta: { alignItems: 'center', flexDirection: 'row', gap: 6, paddingTop: 10 },
  metaValue: { color: palette.walnut, fontSize: 7, fontWeight: '700', letterSpacing: 0.6 },
  metaDot: { color: palette.cinnamon, fontSize: 10 },
  reward: { color: palette.cinnamon, fontSize: 8, fontWeight: '700', letterSpacing: 0.4, marginLeft: 'auto' },
  featuredBottom: { alignItems: 'center', borderTopColor: '#E9DECC', borderTopWidth: StyleSheet.hairlineWidth, flexDirection: 'row', justifyContent: 'space-between', marginTop: 11, paddingTop: 9 },
  currentStatus: { color: palette.olive, fontSize: 7, fontWeight: '700', letterSpacing: 1 },
  openLabel: { color: palette.walnut, fontSize: 8, fontWeight: '700', letterSpacing: 0.7 },
  divider: { backgroundColor: palette.rule, height: StyleSheet.hairlineWidth, marginHorizontal: spacing.screen, marginTop: 24 },
  questList: { paddingHorizontal: spacing.screen },
  questRow: { alignItems: 'center', backgroundColor: palette.sheet, borderColor: '#E8DDCA', borderWidth: 1, flexDirection: 'row', gap: 10, marginBottom: 9, paddingHorizontal: 10, paddingVertical: 13 },
  rowIndex: { alignItems: 'center', alignSelf: 'stretch', justifyContent: 'center', width: 26 },
  rowIndexText: { color: palette.cinnamon, fontFamily: 'Georgia', fontSize: 12, fontStyle: 'italic' },
  rowIndexRule: { backgroundColor: palette.rule, height: 22, marginTop: 7, width: 1 },
  rowCopy: { flex: 1 },
  rowCategory: { color: palette.olive, fontSize: 7, fontWeight: '700', letterSpacing: 0.8 },
  rowTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 17, lineHeight: 22, marginTop: 5 },
  rowLocation: { color: palette.muted, fontSize: 9, marginTop: 3 },
  rowDescription: { color: palette.muted, fontSize: 10, lineHeight: 15, marginTop: 5 },
  rowStatus: { color: palette.cinnamon, fontSize: 7, fontWeight: '700', letterSpacing: 0.7, marginTop: 7 },
  rowArrow: { color: palette.cinnamon, fontSize: 16 },
  emptyState: { alignItems: 'center', backgroundColor: '#EAE0CE', marginHorizontal: spacing.screen, marginTop: 25, padding: 22 },
  emptyStamp: { alignItems: 'center', borderColor: palette.cinnamon, borderRadius: 30, borderWidth: 1, height: 60, justifyContent: 'center', transform: [{ rotate: '7deg' }], width: 60 },
  emptyStampText: { color: palette.cinnamon, fontSize: 7, fontWeight: '700', letterSpacing: 1, lineHeight: 10, textAlign: 'center' },
  emptyTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 19, marginTop: 17, textAlign: 'center' },
  emptyCopy: { color: palette.muted, fontSize: 11, lineHeight: 17, marginTop: 7, maxWidth: 270, textAlign: 'center' },
  disclaimer: { alignItems: 'center', borderTopColor: palette.rule, borderTopWidth: StyleSheet.hairlineWidth, flexDirection: 'row', gap: 8, marginHorizontal: spacing.screen, marginTop: 25, paddingTop: 12 },
  disclaimerMark: { color: palette.olive, fontSize: 13 },
  disclaimerText: { color: palette.muted, flex: 1, fontSize: 9, lineHeight: 14 },
  detail: { paddingHorizontal: spacing.screen, paddingTop: 22 },
  backButton: { alignSelf: 'flex-start', borderBottomColor: palette.rule, borderBottomWidth: 1, paddingBottom: 6 },
  backText: { color: palette.walnut, fontSize: 8, fontWeight: '700', letterSpacing: 1 },
  detailStamp: { alignSelf: 'flex-start', borderColor: palette.cinnamon, borderStyle: 'dashed', borderWidth: 1, marginTop: 25, paddingHorizontal: 9, paddingVertical: 6, transform: [{ rotate: '-2deg' }] },
  detailStampTop: { color: palette.cinnamon, fontSize: 7, fontWeight: '700', letterSpacing: 1 },
  detailStampBottom: { color: palette.walnut, fontSize: 7, letterSpacing: 0.8, marginTop: 4 },
  detailTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 32, lineHeight: 37, marginTop: 15 },
  detailLocation: { color: palette.olive, fontSize: 10, lineHeight: 16, marginTop: 7 },
  detailMeta: { backgroundColor: palette.sheet, borderColor: palette.rule, borderWidth: 1, flexDirection: 'row', justifyContent: 'space-between', marginTop: 19, padding: 11 },
  progressCard: { backgroundColor: '#EAE0CE', marginTop: 12, padding: 12 },
  progressHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  progressLabel: { color: palette.cinnamon, fontSize: 7, fontWeight: '700', letterSpacing: 0.8 },
  progressPercent: { color: palette.walnut, fontFamily: 'Georgia', fontSize: 14 },
  progressTrack: { backgroundColor: palette.sheet, height: 6, marginTop: 8, overflow: 'hidden' },
  progressFill: { backgroundColor: palette.olive, height: '100%' },
  progressCopy: { color: palette.muted, fontSize: 8, marginTop: 6 },
  metaCell: { flex: 1 },
  metaLabel: { color: palette.muted, fontSize: 7, letterSpacing: 0.8 },
  metaDetail: { color: palette.walnut, fontFamily: 'Georgia', fontSize: 10, marginTop: 5 },
  detailSectionTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 20, marginTop: 23 },
  detailDescription: { color: palette.muted, fontSize: 12, lineHeight: 19, marginTop: 7 },
  saveQuestButton: { alignSelf: 'flex-start', borderBottomColor: palette.rule, borderBottomWidth: 1, marginTop: 12, paddingBottom: 5, paddingTop: 3 },
  saveQuestText: { color: palette.walnut, fontSize: 9, fontWeight: '600' },
  linkedPlaceButton: { alignSelf: 'flex-start', backgroundColor: '#EAE0CE', marginTop: 10, paddingHorizontal: 10, paddingVertical: 8 },
  linkedPlaceText: { color: palette.walnut, fontSize: 9, fontWeight: '600' },
  instruction: { alignItems: 'flex-start', borderBottomColor: palette.rule, borderBottomWidth: StyleSheet.hairlineWidth, flexDirection: 'row', gap: 11, paddingVertical: 12 },
  instructionDone: { backgroundColor: 'rgba(221,224,208,0.48)' },
  instructionLocked: { opacity: 0.7 },
  instructionNumber: { color: palette.cinnamon, fontFamily: 'Georgia', fontSize: 13, fontStyle: 'italic', marginTop: 1 },
  instructionText: { color: palette.walnut, flex: 1, fontSize: 11, lineHeight: 17 },
  stepDone: { color: palette.olive, fontSize: 7, fontWeight: '700', letterSpacing: 0.6 },
  stepCurrent: { color: palette.cinnamon },
  stepLocked: { color: palette.muted },
  photoNote: { alignItems: 'center', backgroundColor: '#EAE0CE', flexDirection: 'row', gap: 11, marginTop: 19, padding: 13 },
  photoIcon: { color: palette.olive, fontSize: 22 },
  photoCopy: { flex: 1 },
  photoTitle: { color: palette.walnut, fontFamily: 'Georgia', fontSize: 13, fontStyle: 'italic' },
  photoDescription: { color: palette.muted, fontSize: 9, lineHeight: 14, marginTop: 4 },
  primaryAction: { alignItems: 'center', backgroundColor: palette.walnut, marginTop: 17, paddingVertical: 14 },
  primaryActionText: { color: palette.sheet, fontSize: 11, fontWeight: '700', letterSpacing: 0.4 },
  completedNote: { alignItems: 'center', borderColor: palette.olive, borderWidth: 1, flexDirection: 'row', gap: 9, marginTop: 17, padding: 12 },
  completedMark: { color: palette.olive, fontSize: 16 },
  completedText: { color: palette.olive, flex: 1, fontFamily: 'Georgia', fontSize: 12, fontStyle: 'italic' },
  medalList: { gap: 8, paddingHorizontal: spacing.screen },
  medalCard: { alignItems: 'center', backgroundColor: palette.sheet, borderColor: palette.rule, borderWidth: 1, flexDirection: 'row', gap: 11, padding: 11 },
  medalSeal: { alignItems: 'center', backgroundColor: '#DDE0D0', borderColor: palette.olive, borderRadius: 24, borderWidth: 1, height: 45, justifyContent: 'center', width: 45 },
  medalSymbol: { color: palette.olive, fontSize: 20 },
  medalCopy: { flex: 1 },
  medalLabel: { color: palette.cinnamon, fontSize: 6, fontWeight: '700', letterSpacing: 0.9 },
  medalTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 14, marginTop: 4 },
  medalReward: { color: palette.olive, fontSize: 8, marginTop: 3 },
  manualNote: { color: palette.muted, fontSize: 7, letterSpacing: 1, marginTop: 14, marginBottom: 25, textAlign: 'center' },
});

export default QuestsScreen;
