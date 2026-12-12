import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing } from '../assets/theme';
import DestinationImage from '../components/DestinationImage';
import { Destination } from '../data/destinations';
import { Quest } from '../data/quests';
import { QuestProgressStatus } from '../state/appState';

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

type Props = {
  savedPlaces: Destination[];
  savedQuests: Quest[];
  questStatuses: Record<string, QuestProgressStatus>;
  onRemovePlace: (id: string) => void;
  onRemoveQuest: (id: string) => void;
  onOpenPlace: (id: string) => void;
  onOpenQuest: (id: string) => void;
  onOpenMap: (id: string) => void;
};

function SavedScreen({ savedPlaces, savedQuests, questStatuses, onRemovePlace, onRemoveQuest, onOpenPlace, onOpenQuest, onOpenMap }: Props) {
  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.masthead}>
          <View><Text style={styles.kicker}>YOUR PERSONAL CITY JOURNAL</Text><Text style={styles.wordmark}>CURIOUSCORNERS</Text></View>
          <View style={styles.stamp}><Text style={styles.stampTop}>KEEPSAKES</Text><Text style={styles.stampBottom}>BLR · 01</Text></View>
        </View>

        <View style={styles.hero}>
          <Text style={styles.eyebrow}>A PLACE FOR THE PLACES THAT STAY WITH YOU</Text>
          <Text style={styles.title}>Little places{ '\n' }to remember.</Text>
          <Text style={styles.handNote}>your own little{ '\n' }city index ↗</Text>
        </View>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionNumber}>01</Text>
          <View style={styles.sectionCopy}><Text style={styles.sectionTitle}>Saved places</Text><Text style={styles.sectionNote}>A COLLECTION IN THE MAKING</Text></View>
          <Text style={styles.sectionArrow}>↘</Text>
        </View>

        {savedPlaces.length === 0 ? <View style={styles.emptyPaper}>
          <View style={styles.tape} />
          <View style={styles.polaroid}>
            <View style={styles.photoArea}>
              <View style={styles.sun} />
              <View style={styles.hillFar} />
              <View style={styles.hillNear} />
              <View style={styles.path} />
              <View style={styles.photoStamp}><Text style={styles.photoStampText}>A PLACE{ '\n' }TO COME</Text></View>
            </View>
            <View style={styles.polaroidCaption}><Text style={styles.captionHand}>Room for a new favourite</Text><Text style={styles.captionMark}>✳</Text></View>
          </View>
          <Text style={styles.emptyTitle}>Nothing tucked away just yet.</Text>
          <Text style={styles.emptyCopy}>Save a place from Explore and it will be kept here for another day.</Text>
          <View style={styles.emptyRule} />
          <Text style={styles.emptyFootnote}>A GOOD JOURNAL ALWAYS HAS A FIRST PAGE.</Text>
        </View> : <View style={styles.savedPlaceList}>{savedPlaces.map((place) => <View key={place.id} style={styles.savedPlace}>
          <Pressable accessibilityRole="button" accessibilityLabel={`Open saved place ${place.name}`} onPress={() => onOpenPlace(place.id)} style={styles.savedPlaceMain}><DestinationImage label={place.name} uri={place.image} style={styles.savedPlaceImage} /><View style={styles.savedPlaceCopy}><Text style={styles.savedPlaceCategory}>{place.category.toUpperCase()}  ·  {place.area.toUpperCase()}</Text><Text style={styles.savedPlaceTitle}>{place.name}</Text><Text style={styles.savedPlaceDescription}>{place.description}</Text></View></Pressable>
          <View style={styles.savedActions}><Pressable accessibilityRole="button" accessibilityLabel={`Explore ${place.name} on map`} onPress={() => onOpenMap(place.id)} style={styles.savedAction}><Text style={styles.savedActionText}>Explore on map  ↗</Text></Pressable><Pressable accessibilityRole="button" accessibilityLabel={`Remove ${place.name} from saved places`} onPress={() => onRemovePlace(place.id)} style={styles.removeAction}><Text style={styles.removeText}>REMOVE ×</Text></Pressable></View>
        </View>)}</View>}

        <View style={styles.divider} />
        <View style={styles.sectionHeading}>
          <Text style={styles.sectionNumber}>02</Text>
          <View style={styles.sectionCopy}><Text style={styles.sectionTitle}>Saved quests</Text><Text style={styles.sectionNote}>YOUR SELF-GUIDED FIELD NOTES</Text></View>
          <Text style={styles.sectionArrow}>↘</Text>
        </View>

        {savedQuests.length ? <View style={styles.savedQuestList}>{savedQuests.map((quest) => <View key={quest.id} style={styles.savedQuest}>
          <Pressable accessibilityRole="button" accessibilityLabel={`Open saved quest ${quest.title}`} onPress={() => onOpenQuest(quest.id)}>
            <View style={styles.savedQuestTop}><Text style={styles.savedQuestLabel}>{quest.category.toUpperCase()}  ·  {quest.difficulty.toUpperCase()}</Text><Text style={styles.savedQuestPoints}>✳  {quest.points} PTS</Text></View>
            <Text style={styles.savedQuestTitle}>{quest.title}</Text><Text style={styles.savedQuestLocation}>{quest.location}</Text>
          </Pressable>
          <View style={styles.savedQuestBottom}><Text style={styles.savedQuestStatus}>{(questStatuses[quest.id] ?? 'Available').toUpperCase()}</Text><Pressable accessibilityRole="button" accessibilityLabel={`Remove ${quest.title} from saved quests`} onPress={() => onRemoveQuest(quest.id)}><Text style={styles.removeText}>REMOVE ×</Text></Pressable></View>
        </View>)}</View> : <View style={styles.smallEmpty}><Text style={styles.smallEmptyTitle}>No quests saved yet.</Text><Text style={styles.smallEmptyCopy}>Save a quest from its field note and it will be collected here.</Text></View>}

        <View style={styles.divider} />
        <View style={styles.sectionHeading}>
          <Text style={styles.sectionNumber}>03</Text>
          <View style={styles.sectionCopy}><Text style={styles.sectionTitle}>Personal collections</Text><Text style={styles.sectionNote}>LITTLE LISTS FOR ANOTHER DAY</Text></View>
          <Text style={styles.sectionArrow}>↘</Text>
        </View>

        <View style={styles.collectionCover}>
          <View style={styles.coverInset}>
            <View style={styles.coverTop}><Text style={styles.coverSeries}>VOLUME 01  ·  BENGALURU</Text><Text style={styles.coverFlower}>✳</Text></View>
            <Text style={styles.coverTitle}>Your city,{ '\n' }your chapters.</Text>
            <View style={styles.coverBottom}><Text style={styles.coverNote}>No collections made yet</Text><Text style={styles.coverArrow}>↗</Text></View>
          </View>
          <View style={styles.coverSpine} />
        </View>
        <Text style={styles.collectionNote}>Your own lists and themed collections will have a home here.</Text>

        <View style={styles.footer}><View style={styles.footerRule} /><Text style={styles.footerText}>KEEP A LITTLE ROOM FOR WONDER</Text><Text style={styles.footerMark}>✳</Text></View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { backgroundColor: palette.paper, flex: 1 },
  content: { paddingBottom: 35 },
  masthead: { alignItems: 'center', borderBottomColor: palette.rule, borderBottomWidth: StyleSheet.hairlineWidth, flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: spacing.screen, paddingBottom: 14, paddingTop: 9 },
  kicker: { color: palette.muted, fontSize: 7, letterSpacing: 1.1 },
  wordmark: { color: palette.ink, fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginTop: 4 },
  stamp: { alignItems: 'center', borderColor: palette.cinnamon, borderRadius: 2, borderStyle: 'dashed', borderWidth: 1, paddingHorizontal: 8, paddingVertical: 5, transform: [{ rotate: '3deg' }] },
  stampTop: { color: palette.cinnamon, fontSize: 7, fontWeight: '700', letterSpacing: 0.8 },
  stampBottom: { color: palette.cinnamon, fontFamily: 'Georgia', fontSize: 10, marginTop: 2 },
  hero: { paddingHorizontal: spacing.screen, paddingTop: 29 },
  eyebrow: { color: palette.cinnamon, fontSize: 8, fontWeight: '700', letterSpacing: 1.2 },
  title: { color: palette.ink, fontFamily: 'Georgia', fontSize: 42, lineHeight: 47, marginTop: 11 },
  handNote: { alignSelf: 'flex-end', color: palette.olive, fontFamily: 'Georgia', fontSize: 14, fontStyle: 'italic', lineHeight: 17, marginTop: -2, paddingHorizontal: 5, paddingVertical: 3, transform: [{ rotate: '-4deg' }] },
  sectionHeading: { alignItems: 'center', flexDirection: 'row', gap: 11, marginHorizontal: spacing.screen, marginTop: 24, marginBottom: 13 },
  sectionNumber: { color: palette.cinnamon, fontFamily: 'Georgia', fontSize: 17, fontStyle: 'italic' },
  sectionCopy: { flex: 1 },
  sectionTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 21, lineHeight: 25 },
  sectionNote: { color: palette.muted, fontSize: 7, letterSpacing: 1.1, marginTop: 4 },
  sectionArrow: { color: palette.olive, fontSize: 15 },
  emptyPaper: { alignItems: 'center', backgroundColor: '#EAE0CE', marginHorizontal: spacing.screen, paddingHorizontal: 18, paddingTop: 20, paddingBottom: 17 },
  savedPlaceList: { gap: 10, paddingHorizontal: spacing.screen },
  savedPlace: { backgroundColor: palette.sheet, borderColor: '#E7DCC9', borderWidth: 1, padding: 9 },
  savedPlaceMain: { alignItems: 'center', flexDirection: 'row', gap: 10 },
  savedPlaceImage: { height: 92, width: 88 },
  savedPlaceCopy: { flex: 1 },
  savedPlaceCategory: { color: palette.olive, fontSize: 6, fontWeight: '700', letterSpacing: 0.7 },
  savedPlaceTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 16, lineHeight: 20, marginTop: 5 },
  savedPlaceDescription: { color: palette.muted, fontSize: 9, lineHeight: 14, marginTop: 4 },
  savedActions: { alignItems: 'center', borderTopColor: palette.rule, borderTopWidth: StyleSheet.hairlineWidth, flexDirection: 'row', justifyContent: 'space-between', marginTop: 9, paddingTop: 8 },
  savedAction: { paddingVertical: 3 },
  savedActionText: { color: palette.walnut, fontSize: 8, fontWeight: '700' },
  removeAction: { paddingVertical: 3 },
  removeText: { color: palette.cinnamon, fontSize: 7, fontWeight: '700', letterSpacing: 0.6 },
  savedQuestList: { gap: 8, paddingHorizontal: spacing.screen },
  savedQuest: { backgroundColor: palette.sheet, borderColor: palette.rule, borderWidth: 1, padding: 12 },
  savedQuestTop: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  savedQuestLabel: { color: palette.olive, fontSize: 6, fontWeight: '700', letterSpacing: 0.7 },
  savedQuestPoints: { color: palette.cinnamon, fontSize: 7, fontWeight: '700' },
  savedQuestTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 17, marginTop: 7 },
  savedQuestLocation: { color: palette.muted, fontSize: 8, marginTop: 4 },
  savedQuestBottom: { alignItems: 'center', borderTopColor: palette.rule, borderTopWidth: StyleSheet.hairlineWidth, flexDirection: 'row', justifyContent: 'space-between', marginTop: 9, paddingTop: 7 },
  savedQuestStatus: { color: palette.olive, fontSize: 7, fontWeight: '700', letterSpacing: 0.6 },
  smallEmpty: { backgroundColor: '#EAE0CE', marginHorizontal: spacing.screen, padding: 13 },
  smallEmptyTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 15 },
  smallEmptyCopy: { color: palette.muted, fontSize: 9, lineHeight: 14, marginTop: 4 },
  tape: { backgroundColor: 'rgba(190,160,113,0.68)', height: 15, position: 'absolute', right: 35, top: -5, transform: [{ rotate: '5deg' }], width: 61, zIndex: 2 },
  polaroid: { backgroundColor: palette.sheet, elevation: 2, padding: 8, shadowColor: '#5B412C', shadowOffset: { height: 2, width: 0 }, shadowOpacity: 0.13, shadowRadius: 4, transform: [{ rotate: '-1.2deg' }], width: '82%' },
  photoArea: { backgroundColor: '#DCDCCF', height: 171, overflow: 'hidden', position: 'relative' },
  sun: { backgroundColor: '#D9B38E', borderRadius: 22, height: 44, position: 'absolute', right: '19%', top: '13%', width: 44 },
  hillFar: { backgroundColor: '#BDC4AF', borderTopLeftRadius: 120, borderTopRightRadius: 90, bottom: -36, height: '66%', left: '-12%', position: 'absolute', transform: [{ rotate: '-8deg' }], width: '80%' },
  hillNear: { backgroundColor: '#929D7D', borderTopLeftRadius: 105, borderTopRightRadius: 115, bottom: -56, height: '57%', position: 'absolute', right: '-18%', transform: [{ rotate: '11deg' }], width: '93%' },
  path: { backgroundColor: '#E9DFC9', borderTopLeftRadius: 30, borderTopRightRadius: 30, bottom: -23, height: 74, left: '41%', position: 'absolute', transform: [{ rotate: '-15deg' }], width: 34 },
  photoStamp: { alignItems: 'center', borderColor: 'rgba(101,67,47,0.58)', borderRadius: 28, borderWidth: 1, height: 56, justifyContent: 'center', position: 'absolute', right: 10, top: 10, transform: [{ rotate: '8deg' }], width: 56 },
  photoStampText: { color: palette.walnut, fontSize: 6, fontWeight: '700', letterSpacing: 0.7, lineHeight: 9, textAlign: 'center' },
  polaroidCaption: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 3, paddingTop: 10, paddingBottom: 4 },
  captionHand: { color: palette.walnut, fontFamily: 'Georgia', fontSize: 13, fontStyle: 'italic' },
  captionMark: { color: palette.cinnamon, fontSize: 12 },
  emptyTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 20, marginTop: 19, textAlign: 'center' },
  emptyCopy: { color: palette.muted, fontSize: 12, lineHeight: 19, marginTop: 8, maxWidth: 285, textAlign: 'center' },
  emptyRule: { backgroundColor: palette.rule, height: StyleSheet.hairlineWidth, marginTop: 16, width: '83%' },
  emptyFootnote: { color: palette.walnut, fontSize: 7, letterSpacing: 1, marginTop: 11, textAlign: 'center' },
  divider: { backgroundColor: palette.rule, height: StyleSheet.hairlineWidth, marginHorizontal: spacing.screen, marginTop: 26 },
  collectionCover: { backgroundColor: '#8B6245', elevation: 2, marginHorizontal: spacing.screen, padding: 7, shadowColor: '#5B412C', shadowOffset: { height: 2, width: 0 }, shadowOpacity: 0.12, shadowRadius: 4 },
  coverInset: { borderColor: 'rgba(251,246,236,0.52)', borderWidth: 1, minHeight: 174, padding: 16, paddingLeft: 21 },
  coverSpine: { backgroundColor: 'rgba(52,36,26,0.2)', bottom: 8, left: 10, position: 'absolute', top: 8, width: 3 },
  coverTop: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  coverSeries: { color: '#F2E5D2', fontSize: 7, letterSpacing: 1.2 },
  coverFlower: { color: '#E7C59F', fontSize: 16 },
  coverTitle: { color: '#FBF3E6', fontFamily: 'Georgia', fontSize: 27, lineHeight: 31, marginTop: 17 },
  coverBottom: { alignItems: 'center', borderTopColor: 'rgba(251,246,236,0.4)', borderTopWidth: StyleSheet.hairlineWidth, flexDirection: 'row', justifyContent: 'space-between', marginTop: 14, paddingTop: 9 },
  coverNote: { color: '#F2E5D2', fontFamily: 'Georgia', fontSize: 11, fontStyle: 'italic' },
  coverArrow: { color: '#E7C59F', fontSize: 15 },
  collectionNote: { color: palette.muted, fontSize: 11, lineHeight: 17, marginHorizontal: spacing.screen, marginTop: 10 },
  footer: { alignItems: 'center', marginHorizontal: spacing.screen, marginTop: 28 },
  footerRule: { backgroundColor: palette.rule, height: StyleSheet.hairlineWidth, marginBottom: 13, width: '100%' },
  footerText: { color: palette.muted, fontSize: 7, letterSpacing: 1.3 },
  footerMark: { color: palette.cinnamon, fontSize: 13, marginTop: 7 },
});

export default SavedScreen;
