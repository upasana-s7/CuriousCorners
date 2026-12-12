import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing } from '../assets/theme';
import { Quest } from '../data/quests';
import { AuthProfile, JournalEntry, createJournalEntry, deleteJournalEntry, listenToJournalEntries, updateJournalEntry } from '../services/firebaseServices';
import { QuestProgressStatus } from '../state/appState';

const palette = {
  paper: '#F1E8D8', sheet: '#FBF6EC', ink: '#3D2B20', walnut: '#65432F',
  cinnamon: '#A75D3E', olive: '#747858', muted: '#897660', rule: '#D8C9B4',
};

type Props = {
  quests: Quest[];
  questStatuses: Record<string, QuestProgressStatus>;
  questStepProgress?: Record<string, number>;
  completedQuests: Quest[];
  savedPlaceCount: number;
  savedQuestCount: number;
  user: AuthProfile | null;
  authAvailable: boolean;
  authLoading: boolean;
  accountLoading: boolean;
  syncError: string | null;
  onSignIn: () => void;
  onCreateAccount: () => void;
  onSignOut: () => void;
  onDismissSyncError: () => void;
};

function ProfileScreen({ quests, questStatuses, questStepProgress = {}, completedQuests, savedPlaceCount, savedQuestCount, user, authAvailable, authLoading, accountLoading, syncError, onSignIn, onCreateAccount, onSignOut, onDismissSyncError }: Props) {
  const isPermanentAccount = user?.accountType === 'permanent';
  const inProgress = quests.filter((quest) => questStatuses[quest.id] === 'In Progress');
  const completedIds = new Set(completedQuests.map((quest) => quest.id));
  const sessionActivity = [...inProgress, ...completedQuests];
  const totalPoints = completedQuests.reduce((sum, quest) => sum + (Number.isFinite(quest.points) ? quest.points : 0), 0);
  const completedActivities = quests.reduce((sum, quest) => sum + (questStatuses[quest.id] === 'Completed'
    ? quest.instructions.length
    : Math.max(0, Math.min(quest.instructions.length, questStepProgress[quest.id] ?? 0))), 0);
  const levels = [
    { name: 'Curious Beginner', points: 0 },
    { name: 'City Wanderer', points: 100 },
    { name: 'Hidden Gem Hunter', points: 250 },
    { name: 'Bengaluru Explorer', points: 500 },
  ];
  const levelIndex = levels.reduce((index, level, current) => totalPoints >= level.points ? current : index, 0);
  const currentLevel = levels[levelIndex];
  const nextLevel = levels[levelIndex + 1];
  const levelProgress = nextLevel ? Math.max(0, Math.min(100, Math.round(((totalPoints - currentLevel.points) / (nextLevel.points - currentLevel.points)) * 100))) : 100;
  const initials = user?.fullName?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'CC';

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.masthead}>
          <View><Text style={styles.kicker}>YOUR PERSONAL CITY JOURNAL</Text><Text style={styles.wordmark}>CURIOUSCORNERS  /  BLR</Text></View>
          <View style={styles.editionStamp}><Text style={styles.stampText}>THE{ '\n' }EXPLORER</Text></View>
        </View>

        <View style={styles.profileHero}>
          <View style={styles.avatarOuter}><View style={styles.avatar}><Text style={styles.initials}>{initials}</Text></View><View style={styles.avatarDot} /></View>
          <View style={styles.profileCopy}><Text style={styles.guestLabel}>{isPermanentAccount ? 'YOUR EXPLORER JOURNAL' : authLoading ? 'CHECKING YOUR JOURNAL' : 'GUEST EXPLORER'}</Text><Text style={styles.profileTitle}>{user?.fullName ?? 'Your little corner'}{ '\n' }of Bengaluru.</Text><Text style={styles.profileSubtitle}>{user?.email ?? 'A journal for the places and moments you find along the way.'}</Text></View>
          <Text style={styles.handNote}>{isPermanentAccount ? 'signed in\nand exploring' : 'no sign-in\nneeded'}</Text>
        </View>

        <View style={styles.accountActions}>
          {isPermanentAccount ? <><View style={styles.accountStatus}><Text style={styles.accountStatusLabel}>ACCOUNT</Text><Text style={styles.accountStatusValue}>{user?.email}</Text>{accountLoading ? <Text style={styles.accountSync}>{'Syncing your journal\u2026'}</Text> : null}</View><Pressable accessibilityRole="button" accessibilityLabel="Sign out" onPress={onSignOut} style={styles.accountButton}><Text style={styles.accountButtonText}>SIGN OUT</Text></Pressable></> : <><View style={styles.accountStatus}><Text style={styles.accountStatusLabel}>{authAvailable ? 'BROWSING AS A GUEST' : 'GUEST MODE'}</Text><Text style={styles.accountSync}>{authAvailable ? 'Your places and quests are saved to this guest account.' : 'You can keep browsing as a guest. Account sign-in is unavailable in this app installation.'}</Text></View><Pressable accessibilityRole="button" accessibilityLabel="Sign in" onPress={onSignIn} style={styles.accountButton}><Text style={styles.accountButtonText}>SIGN IN</Text></Pressable><Pressable accessibilityRole="button" accessibilityLabel="Create account" onPress={onCreateAccount} style={styles.accountCreateButton}><Text style={styles.accountCreateText}>CREATE ACCOUNT</Text></Pressable></>}
        </View>
        {syncError ? <Pressable accessibilityRole="button" accessibilityLabel="Dismiss account sync message" onPress={onDismissSyncError} style={styles.syncError}><Text style={styles.syncErrorText}>{syncError}  {'\u00D7'}</Text></Pressable> : null}

        <SectionHeading number="01" title="Your field notes" note={user ? 'SYNCED TO YOUR ACCOUNT' : 'THIS SESSION, SO FAR'} />
        <View style={styles.stats}>
          <Stat value={String(totalPoints)} label="POINTS EARNED" note="From completed quests" />
          <View style={styles.statDivider} />
          <Stat value={String(completedQuests.length)} label="QUESTS COMPLETED" note={user ? 'Synced to account' : 'This session'} />
          <View style={styles.statDivider} />
          <Stat value={String(savedPlaceCount)} label="PLACES SAVED" note={`${savedQuestCount} quests saved`} />
        </View>

        <View style={styles.progressSummary}>
          <View style={styles.progressSummaryTop}><View><Text style={styles.progressEyebrow}>EXPLORER LEVEL</Text><Text style={styles.levelTitle}>{currentLevel.name}</Text></View><Text style={styles.levelMark}>✳</Text></View>
          <View style={styles.levelTrack}><View style={[styles.levelFill, { width: `${levelProgress}%` }]} /></View>
          <Text style={styles.levelNote}>{nextLevel ? `${totalPoints} points · ${nextLevel.points - totalPoints} to ${nextLevel.name}` : `${totalPoints} points · highest level reached`}</Text>
          <View style={styles.progressFacts}><Text accessibilityLabel={`${completedActivities} activities completed`} style={styles.progressFact}>{completedActivities} activities completed</Text><Text accessibilityLabel={`${completedQuests.length} medals earned`} style={styles.progressFact}>{completedQuests.length} medals earned</Text></View>
        </View>

        <View style={styles.divider} />
        <SectionHeading number="02" title="Recent activity" note={user ? 'FROM YOUR QUEST HISTORY' : 'A RECORD OF THIS SESSION'} />
        {sessionActivity.length ? <View style={styles.activityList}>{sessionActivity.map((quest) => {
          const complete = completedIds.has(quest.id);
          return <View key={quest.id} style={styles.activityRow}><View style={[styles.activityMark, complete && styles.activityMarkComplete]}><Text style={styles.activitySymbol}>{complete ? '✓' : '↗'}</Text></View><View style={styles.activityCopy}><Text style={styles.activityTitle}>{quest.title}</Text><Text style={styles.activityDetail}>{complete ? 'Quest completed' : 'Quest in progress'}  ·  {quest.location}</Text></View><Text style={styles.activityPoints}>{complete ? `+${quest.points}` : '…'}</Text></View>;
        })}</View> : <EmptyNote title="No recent notes yet." copy={user ? 'Started and completed quests will appear here. Places discovered are not tracked.' : 'Quest progress from this session will appear here. Discoveries and saves are not tracked yet.'} />}

        <View style={styles.divider} />
        <SectionHeading number="03" title="Completed quest highlights" note={user ? 'SYNCED TO YOUR ACCOUNT' : 'EARNED IN THIS SESSION'} />
        {completedQuests.length ? <View style={styles.highlights}>{completedQuests.map((quest, index) => <View key={quest.id} style={styles.highlight}><View style={styles.highlightTop}><Text style={styles.highlightNumber}>FIELD NOTE  /  0{index + 1}</Text><Text style={styles.highlightReward}>✳  {quest.points} PTS</Text></View><Text style={styles.highlightTitle}>{quest.title}</Text><Text style={styles.highlightLocation}>{quest.location}</Text><Text style={styles.highlightDescription}>{quest.description}</Text></View>)}</View> : <EmptyNote title="Your first highlight is waiting." copy={user ? 'Complete a quest and its note will be kept with your account.' : 'Complete a quest and its note will be kept here for the rest of this session.'} />}

        <View style={styles.divider} />
        <SectionHeading number="04" title="Milestones to earn" note="NO BADGES CLAIMED IN ADVANCE" />
        <View style={styles.milestones}>
          <Milestone number="01" title="First field note" detail="Complete one quest" earned={completedQuests.length >= 1} />
          <Milestone number="02" title="Three little detours" detail="Complete three quests" earned={completedQuests.length >= 3} />
        </View>

        <View style={styles.divider} />
        <SectionHeading number="05" title="Saved field notes" note="YOUR PLACES AND QUESTS" />
        <View style={styles.collectionPreview}>
          <View style={styles.collectionPreviewInset}>
            <View style={styles.collectionPreviewTop}><Text style={styles.collectionPreviewLabel}>YOUR JOURNAL  /  BENGALURU</Text><Text style={styles.collectionPreviewMark}>✳</Text></View>
            <Text style={styles.collectionPreviewTitle}>{savedPlaceCount} {savedPlaceCount === 1 ? 'place' : 'places'}{ '\n' }· {savedQuestCount} {savedQuestCount === 1 ? 'quest' : 'quests'}</Text>
            <View style={styles.collectionPreviewBottom}><Text style={styles.collectionPreviewNote}>Collected in your Saved tab</Text><Text style={styles.collectionPreviewStamp}>SAVED</Text></View>
          </View>
        </View>

        <View style={styles.divider} />
        <SectionHeading number="06" title="Explorer passport" note="COLLECTED THROUGH COMPLETED QUESTS" />
        <View style={styles.passportCard}>
          <Text style={styles.passportHeading}>BENGALURU FIELD PASSPORT</Text>
          <Text style={styles.passportCount}>{completedQuests.length} / {quests.length} quest stamps</Text>
          <View style={styles.passportTrack}><View style={[styles.passportFill, { width: `${quests.length ? Math.min(100, completedQuests.length / quests.length * 100) : 0}%` }]} /></View>
          <Text style={styles.passportNote}>Stamps unlock when a quest is completed. Progress is self-reported; no location tracking is used.</Text>
          <View style={styles.passportBadges}>
            <PassportStamp label="MAIN QUESTS" count={completedQuests.filter((quest) => !quest.kind || quest.kind === 'main').length} />
            <PassportStamp label="SIDE QUESTS" count={completedQuests.filter((quest) => quest.kind === 'side').length} />
            <PassportStamp label="SCAVENGER HUNTS" count={completedQuests.filter((quest) => quest.kind === 'scavenger').length} />
            <PassportStamp label="WEEKLY" count={completedQuests.filter((quest) => quest.kind === 'weekly').length} />
          </View>
        </View>

        <View style={styles.divider} />
        <SectionHeading number="07" title="Personal exploration journal" note="KEEP THE LITTLE THINGS YOU NOTICE" />
        <ExplorationJournal uid={user?.uid ?? null} authAvailable={authAvailable} />

        <View style={styles.divider} />
        <SectionHeading number="08" title="Settings & preferences" note="A FEW THINGS ABOUT THIS JOURNAL" />
        <View style={styles.preferences}>
          <Preference label="ACCOUNT" value={isPermanentAccount ? `Signed in${user?.fullName ? ` as ${user.fullName}` : ''}` : authAvailable ? 'Guest browsing / no login required' : 'Guest mode on this platform'} />
          <Preference label="DISCOVERY AREA" value="Bengaluru, India" />
          <Preference label="LOCATION CHECKS" value="Not used · quests are self-guided" />
          <Preference label="SAVED PLACES & QUESTS" value="Collected in the Saved tab" last />
        </View>

        <View style={styles.footer}><View style={styles.footerRule} /><Text style={styles.footerText}>KEEP A LITTLE ROOM FOR WONDER</Text><Text style={styles.footerMark}>✳</Text></View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ExplorationJournal({ uid, authAvailable }: { uid: string | null; authAvailable: boolean }) {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [title, setTitle] = useState('');
  const [reflection, setReflection] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!uid || !authAvailable) return undefined;
    return listenToJournalEntries(uid, setEntries, () => setError('Your journal could not be synced. Check your connection and Firestore rules.'));
  }, [authAvailable, uid]);

  const reset = () => { setTitle(''); setReflection(''); setEditingId(null); setError(null); };
  const save = async () => {
    if (!uid || saving) return;
    setSaving(true);
    setError(null);
    try {
      if (editingId) await updateJournalEntry(uid, editingId, title, reflection);
      else await createJournalEntry(uid, title, reflection);
      reset();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'This note could not be saved.');
    } finally { setSaving(false); }
  };

  return <View style={styles.journalWrap}>
    {!uid || !authAvailable ? <Text style={styles.journalHint}>Journal syncing needs an available Firebase guest or personal account. Your reflections are not stored locally in this installation yet.</Text> : <>
      <TextInput accessibilityLabel="Journal entry title" placeholder="A little title for this moment" placeholderTextColor={palette.muted} value={title} onChangeText={setTitle} maxLength={80} style={styles.journalInput} />
      <TextInput accessibilityLabel="Journal reflection" placeholder="What did you notice, enjoy or want to remember?" placeholderTextColor={palette.muted} value={reflection} onChangeText={setReflection} multiline maxLength={1200} textAlignVertical="top" style={[styles.journalInput, styles.journalReflection]} />
      <View style={styles.journalActions}>
        <Pressable accessibilityRole="button" disabled={saving} onPress={save} style={styles.journalSave}><Text style={styles.journalSaveText}>{saving ? 'SAVING…' : editingId ? 'UPDATE NOTE' : 'SAVE NOTE'}</Text></Pressable>
        {editingId ? <Pressable accessibilityRole="button" onPress={reset} style={styles.journalCancel}><Text style={styles.journalCancelText}>CANCEL</Text></Pressable> : null}
      </View>
      {error ? <Text style={styles.journalError}>{error}</Text> : null}
      {entries.length ? entries.map(entry => <View key={entry.id} style={styles.journalEntry}>
        <Text style={styles.journalEntryDate}>{entry.createdAt ? entry.createdAt.toLocaleDateString() : 'RECENT NOTE'}</Text>
        <Text style={styles.journalEntryTitle}>{entry.title}</Text>
        <Text style={styles.journalEntryBody}>{entry.reflection}</Text>
        <View style={styles.journalActions}>
          <Pressable accessibilityRole="button" onPress={() => { setEditingId(entry.id); setTitle(entry.title); setReflection(entry.reflection); }}><Text style={styles.journalLink}>EDIT</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={() => { void deleteJournalEntry(uid, entry.id).catch(() => setError('This note could not be deleted.')); }}><Text style={styles.journalLink}>DELETE</Text></Pressable>
        </View>
      </View>) : <Text style={styles.journalHint}>Your first field reflection will appear here.</Text>}
    </>}
  </View>;
}

function PassportStamp({ label, count }: { label: string; count: number }) {
  return <View style={styles.passportStamp}><Text style={styles.passportStampCount}>{count > 0 ? '✳' : '○'}  {count}</Text><Text style={styles.passportStampLabel}>{label}</Text></View>;
}

function SectionHeading({ number, title, note }: { number: string; title: string; note: string }) {
  return <View style={styles.sectionHeading}><Text style={styles.sectionNumber}>{number}</Text><View style={styles.sectionCopy}><Text style={styles.sectionTitle}>{title}</Text><Text style={styles.sectionNote}>{note}</Text></View><Text style={styles.sectionArrow}>↘</Text></View>;
}

function Stat({ value, label, note }: { value: string; label: string; note: string }) {
  return <View style={styles.stat}><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text><Text style={styles.statNote}>{note}</Text></View>;
}

function EmptyNote({ title, copy }: { title: string; copy: string }) {
  return <View style={styles.emptyNote}><Text style={styles.emptyMark}>✳</Text><View style={styles.emptyCopy}><Text style={styles.emptyTitle}>{title}</Text><Text style={styles.emptyDescription}>{copy}</Text></View></View>;
}

function Milestone({ number, title, detail, earned }: { number: string; title: string; detail: string; earned: boolean }) {
  return <View style={[styles.milestone, earned && styles.milestoneEarned]}><View style={[styles.badge, earned && styles.badgeEarned]}><Text style={[styles.badgeNumber, earned && styles.badgeNumberEarned]}>{earned ? '✳' : number}</Text></View><View style={styles.milestoneCopy}><Text style={styles.milestoneTitle}>{title}</Text><Text style={styles.milestoneDetail}>{detail}</Text></View><Text style={[styles.milestoneState, earned && styles.milestoneStateEarned]}>{earned ? 'EARNED' : 'TO EARN'}</Text></View>;
}

function Preference({ label, value, last = false }: { label: string; value: string; last?: boolean }) {
  return <View style={[styles.preference, !last && styles.preferenceRule]}><Text style={styles.preferenceLabel}>{label}</Text><Text style={styles.preferenceValue}>{value}</Text></View>;
}

const styles = StyleSheet.create({
  passportCard: { backgroundColor: palette.sheet, borderColor: palette.rule, borderWidth: 1, marginHorizontal: spacing.screen, padding: 14 },
  passportHeading: { color: palette.cinnamon, fontSize: 7, fontWeight: '700', letterSpacing: 1.1 },
  passportCount: { color: palette.ink, fontFamily: 'Georgia', fontSize: 20, marginTop: 8 },
  passportTrack: { backgroundColor: '#EAE0CE', height: 6, marginTop: 10, overflow: 'hidden' },
  passportFill: { backgroundColor: palette.olive, height: '100%' },
  passportNote: { color: palette.muted, fontSize: 9, lineHeight: 14, marginTop: 8 },
  passportBadges: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 13 },
  passportStamp: { borderColor: palette.rule, borderStyle: 'dashed', borderWidth: 1, minWidth: '46%', padding: 9 },
  passportStampCount: { color: palette.olive, fontFamily: 'Georgia', fontSize: 14 },
  passportStampLabel: { color: palette.muted, fontSize: 6, fontWeight: '700', letterSpacing: 0.7, marginTop: 4 },
  journalWrap: { marginHorizontal: spacing.screen },
  journalInput: { backgroundColor: palette.sheet, borderColor: palette.rule, borderWidth: 1, color: palette.ink, fontSize: 11, marginBottom: 8, paddingHorizontal: 11, paddingVertical: 10 },
  journalReflection: { minHeight: 82 },
  journalActions: { alignItems: 'center', flexDirection: 'row', gap: 15, marginBottom: 10, marginTop: 4 },
  journalSave: { backgroundColor: palette.walnut, paddingHorizontal: 13, paddingVertical: 10 },
  journalSaveText: { color: palette.sheet, fontSize: 8, fontWeight: '700', letterSpacing: 0.7 },
  journalCancel: { paddingVertical: 8 },
  journalCancelText: { color: palette.muted, fontSize: 8, fontWeight: '700' },
  journalHint: { color: palette.muted, fontSize: 9, lineHeight: 15 },
  journalError: { color: palette.cinnamon, fontSize: 9, marginBottom: 8 },
  journalEntry: { backgroundColor: palette.sheet, borderColor: palette.rule, borderWidth: 1, marginTop: 10, padding: 12 },
  journalEntryDate: { color: palette.cinnamon, fontSize: 7, fontWeight: '700', letterSpacing: 0.8 },
  journalEntryTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 16, marginTop: 6 },
  journalEntryBody: { color: palette.muted, fontSize: 10, lineHeight: 16, marginTop: 5 },
  journalLink: { color: palette.walnut, fontSize: 8, fontWeight: '700', letterSpacing: 0.6 },
  safe: { backgroundColor: palette.paper, flex: 1 },
  content: { paddingBottom: 34 },
  masthead: { alignItems: 'center', borderBottomColor: palette.rule, borderBottomWidth: StyleSheet.hairlineWidth, flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: spacing.screen, paddingBottom: 13, paddingTop: 9 },
  kicker: { color: palette.muted, fontSize: 7, letterSpacing: 1 },
  wordmark: { color: palette.ink, fontSize: 10, fontWeight: '800', letterSpacing: 1.1, marginTop: 4 },
  editionStamp: { alignItems: 'center', borderColor: palette.cinnamon, borderRadius: 30, borderStyle: 'dashed', borderWidth: 1, height: 48, justifyContent: 'center', transform: [{ rotate: '5deg' }], width: 48 },
  stampText: { color: palette.cinnamon, fontSize: 6, fontWeight: '700', letterSpacing: 0.7, lineHeight: 9, textAlign: 'center' },
  profileHero: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: spacing.screen, paddingTop: 25 },
  accountActions: { alignItems: 'center', backgroundColor: '#EAE0CE', flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginHorizontal: spacing.screen, marginTop: 14, padding: 11 },
  accountStatus: { flex: 1, minWidth: 150 },
  accountStatusLabel: { color: palette.cinnamon, fontSize: 6, fontWeight: '700', letterSpacing: 0.8 },
  accountStatusValue: { color: palette.ink, fontSize: 9, marginTop: 4 },
  accountSync: { color: palette.muted, fontSize: 8, lineHeight: 12, marginTop: 4 },
  accountButton: { alignItems: 'center', borderColor: palette.walnut, borderWidth: 1, justifyContent: 'center', minHeight: 31, paddingHorizontal: 11 },
  accountButtonText: { color: palette.walnut, fontSize: 7, fontWeight: '700', letterSpacing: 0.6 },
  accountCreateButton: { alignItems: 'center', backgroundColor: palette.walnut, justifyContent: 'center', minHeight: 31, paddingHorizontal: 11 },
  accountCreateText: { color: palette.sheet, fontSize: 7, fontWeight: '700', letterSpacing: 0.5 },
  syncError: { backgroundColor: '#F5E4D9', marginHorizontal: spacing.screen, marginTop: 9, padding: 10 },
  syncErrorText: { color: '#8B3F2C', fontSize: 9, lineHeight: 14 },
  avatarOuter: { height: 69, marginRight: 13, position: 'relative', width: 69 },
  avatar: { alignItems: 'center', backgroundColor: '#E5D7C1', borderColor: palette.walnut, borderRadius: 35, borderWidth: 1, height: 66, justifyContent: 'center', width: 66 },
  initials: { color: palette.walnut, fontFamily: 'Georgia', fontSize: 22, fontStyle: 'italic' },
  avatarDot: { backgroundColor: palette.olive, borderColor: palette.paper, borderRadius: 6, borderWidth: 2, bottom: 2, height: 12, position: 'absolute', right: 1, width: 12 },
  profileCopy: { flex: 1, minWidth: 190 },
  guestLabel: { color: palette.cinnamon, fontSize: 7, fontWeight: '700', letterSpacing: 1 },
  profileTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 25, lineHeight: 29, marginTop: 5 },
  profileSubtitle: { color: palette.muted, fontSize: 10, lineHeight: 15, marginTop: 5 },
  handNote: { color: palette.olive, fontFamily: 'Georgia', fontSize: 12, fontStyle: 'italic', lineHeight: 15, marginLeft: 'auto', marginTop: 12, textAlign: 'right', transform: [{ rotate: '-3deg' }] },
  sectionHeading: { alignItems: 'center', flexDirection: 'row', gap: 10, marginHorizontal: spacing.screen, marginTop: 23, marginBottom: 11 },
  sectionNumber: { color: palette.cinnamon, fontFamily: 'Georgia', fontSize: 16, fontStyle: 'italic' },
  sectionCopy: { flex: 1 },
  sectionTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 20, lineHeight: 24 },
  sectionNote: { color: palette.muted, fontSize: 6, letterSpacing: 0.9, marginTop: 3 },
  sectionArrow: { color: palette.olive, fontSize: 15 },
  stats: { alignItems: 'stretch', backgroundColor: palette.sheet, borderColor: '#E7DCC9', borderWidth: 1, flexDirection: 'row', marginHorizontal: spacing.screen, paddingVertical: 13 },
  progressSummary: { backgroundColor: '#EAE0CE', marginHorizontal: spacing.screen, marginTop: 10, padding: 12 },
  progressSummaryTop: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  progressEyebrow: { color: palette.cinnamon, fontSize: 6, fontWeight: '700', letterSpacing: 0.8 },
  levelTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 17, marginTop: 4 },
  levelMark: { color: palette.olive, fontSize: 21 },
  levelTrack: { backgroundColor: palette.sheet, height: 6, marginTop: 10, overflow: 'hidden' },
  levelFill: { backgroundColor: palette.olive, height: '100%' },
  levelNote: { color: palette.muted, fontSize: 8, marginTop: 5 },
  progressFacts: { borderTopColor: 'rgba(101,67,47,0.2)', borderTopWidth: StyleSheet.hairlineWidth, flexDirection: 'row', justifyContent: 'space-between', marginTop: 9, paddingTop: 8 },
  progressFact: { color: palette.walnut, fontSize: 8, fontWeight: '600' },
  stat: { alignItems: 'center', flex: 1, justifyContent: 'center', paddingHorizontal: 3 },
  statValue: { color: palette.walnut, fontFamily: 'Georgia', fontSize: 24 },
  statLabel: { color: palette.muted, fontSize: 6, fontWeight: '700', letterSpacing: 0.4, marginTop: 4, textAlign: 'center' },
  statNote: { color: palette.olive, fontSize: 7, marginTop: 3, textAlign: 'center' },
  statDivider: { backgroundColor: palette.rule, marginVertical: 3, width: StyleSheet.hairlineWidth },
  divider: { backgroundColor: palette.rule, height: StyleSheet.hairlineWidth, marginHorizontal: spacing.screen, marginTop: 22 },
  activityList: { paddingHorizontal: spacing.screen },
  activityRow: { alignItems: 'center', borderBottomColor: palette.rule, borderBottomWidth: StyleSheet.hairlineWidth, flexDirection: 'row', gap: 10, paddingVertical: 10 },
  activityMark: { alignItems: 'center', backgroundColor: '#E9DFC9', borderRadius: 15, height: 29, justifyContent: 'center', width: 29 },
  activityMarkComplete: { backgroundColor: '#DDE0D0' },
  activitySymbol: { color: palette.olive, fontSize: 13 },
  activityCopy: { flex: 1 },
  activityTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 14 },
  activityDetail: { color: palette.muted, fontSize: 8, lineHeight: 12, marginTop: 3 },
  activityPoints: { color: palette.cinnamon, fontSize: 9, fontWeight: '700' },
  emptyNote: { alignItems: 'center', backgroundColor: '#EAE0CE', flexDirection: 'row', gap: 10, marginHorizontal: spacing.screen, padding: 12 },
  emptyMark: { color: palette.cinnamon, fontSize: 17 },
  emptyCopy: { flex: 1 },
  emptyTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 14 },
  emptyDescription: { color: palette.muted, fontSize: 9, lineHeight: 14, marginTop: 3 },
  highlights: { gap: 9, paddingHorizontal: spacing.screen },
  highlight: { backgroundColor: palette.sheet, borderColor: '#E7DCC9', borderWidth: 1, padding: 12 },
  highlightTop: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  highlightNumber: { color: palette.cinnamon, fontSize: 6, fontWeight: '700', letterSpacing: 0.8 },
  highlightReward: { color: palette.olive, fontSize: 7, fontWeight: '700' },
  highlightTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 17, marginTop: 8 },
  highlightLocation: { color: palette.walnut, fontSize: 8, marginTop: 4 },
  highlightDescription: { color: palette.muted, fontSize: 9, lineHeight: 14, marginTop: 6 },
  milestones: { gap: 8, paddingHorizontal: spacing.screen },
  milestone: { alignItems: 'center', backgroundColor: '#EAE0CE', flexDirection: 'row', gap: 10, padding: 10 },
  milestoneEarned: { backgroundColor: '#DDE0D0' },
  badge: { alignItems: 'center', borderColor: '#BEB39F', borderRadius: 20, borderStyle: 'dashed', borderWidth: 1, height: 38, justifyContent: 'center', width: 38 },
  badgeEarned: { backgroundColor: palette.olive, borderColor: palette.olive },
  badgeNumber: { color: palette.muted, fontFamily: 'Georgia', fontSize: 10 },
  badgeNumberEarned: { color: palette.sheet, fontSize: 16 },
  milestoneCopy: { flex: 1 },
  milestoneTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 13 },
  milestoneDetail: { color: palette.muted, fontSize: 8, marginTop: 3 },
  milestoneState: { color: palette.muted, fontSize: 6, fontWeight: '700', letterSpacing: 0.5 },
  milestoneStateEarned: { color: palette.olive },
  collectionPreview: { backgroundColor: '#8B6245', marginHorizontal: spacing.screen, padding: 6 },
  collectionPreviewInset: { borderColor: 'rgba(251,246,236,0.48)', borderWidth: 1, minHeight: 142, padding: 13, paddingLeft: 17 },
  collectionPreviewTop: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  collectionPreviewLabel: { color: '#F2E5D2', fontSize: 6, letterSpacing: 0.9 },
  collectionPreviewMark: { color: '#E7C59F', fontSize: 13 },
  collectionPreviewTitle: { color: '#FBF3E6', fontFamily: 'Georgia', fontSize: 22, lineHeight: 26, marginTop: 12 },
  collectionPreviewBottom: { alignItems: 'center', borderTopColor: 'rgba(251,246,236,0.38)', borderTopWidth: StyleSheet.hairlineWidth, flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, paddingTop: 7 },
  collectionPreviewNote: { color: '#F2E5D2', fontFamily: 'Georgia', fontSize: 10, fontStyle: 'italic' },
  collectionPreviewStamp: { borderColor: 'rgba(251,246,236,0.52)', borderWidth: 1, color: '#F2E5D2', fontSize: 6, letterSpacing: 0.7, overflow: 'hidden', paddingHorizontal: 4, paddingVertical: 2 },
  preferences: { backgroundColor: palette.sheet, borderColor: '#E7DCC9', borderWidth: 1, marginHorizontal: spacing.screen, paddingHorizontal: 12 },
  preference: { paddingVertical: 10 },
  preferenceRule: { borderBottomColor: palette.rule, borderBottomWidth: StyleSheet.hairlineWidth },
  preferenceLabel: { color: palette.cinnamon, fontSize: 6, fontWeight: '700', letterSpacing: 0.8 },
  preferenceValue: { color: palette.walnut, fontSize: 10, marginTop: 4 },
  footer: { alignItems: 'center', marginHorizontal: spacing.screen, marginTop: 26 },
  footerRule: { backgroundColor: palette.rule, height: StyleSheet.hairlineWidth, marginBottom: 12, width: '100%' },
  footerText: { color: palette.muted, fontSize: 6, letterSpacing: 1.2 },
  footerMark: { color: palette.cinnamon, fontSize: 13, marginTop: 6 },
});

export default ProfileScreen;
