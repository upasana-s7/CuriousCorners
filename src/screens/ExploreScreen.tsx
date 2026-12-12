import { useMemo, useRef, useState } from 'react';
import type { ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing } from '../assets/theme';
import DestinationCard from '../components/DestinationCard';
import DestinationImage from '../components/DestinationImage';
import { categories, Destination } from '../data/destinations';
import { Quest } from '../data/quests';

const journal = {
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
  destinations: Destination[];
  quests: Quest[];
  catalogLoading: boolean;
  catalogError: string | null;
  detailDestinationId: string | null;
  savedPlaceIds: string[];
  onCloseDetails: () => void;
  onOpenDetails: (destination: Destination) => void;
  onExploreMap: (destinationId: string) => void;
  onOpenQuest: (questId: string) => void;
  onToggleSaved: (destinationId: string) => void;
};

function ExploreScreen({ destinations, quests, catalogLoading, catalogError, detailDestinationId, savedPlaceIds, onCloseDetails, onOpenDetails, onExploreMap, onOpenQuest, onToggleSaved }: Props) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const lastSurpriseIdRef = useRef<string | null>(null);
  const today = new Date();
  const todayKey = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
  const daySeed = Number(todayKey.replace(/-/g, ''));
  const dailyDestination = destinations.length ? destinations[daySeed % destinations.length] : undefined;
  const surpriseMe = () => {
    if (!destinations.length) return;
    const alternatives = destinations.filter((place) => place.id !== lastSurpriseIdRef.current);
    const options = alternatives.length ? alternatives : destinations;
    const choice = options[Math.floor(Math.random() * options.length)];
    lastSurpriseIdRef.current = choice.id;
    onOpenDetails(choice);
  };
  const filtered = useMemo(() => destinations.filter((place) => {
    const matchesQuery = `${place.name} ${place.area} ${place.category}`.toLowerCase().includes(query.toLowerCase());
    const normalizedCategory = category.trim().toLowerCase().replace(/\s+/g, ' ');
    const normalizedPlaceCategory = place.category.trim().toLowerCase().replace(/\s+/g, ' ');
    const matchesCategory = normalizedCategory === 'all'
      || normalizedCategory === normalizedPlaceCategory
      || (normalizedCategory === 'culture' && normalizedPlaceCategory.split(' ').includes('culture'));
    return matchesQuery && matchesCategory;
  }), [category, destinations, query]);
  const featured = filtered.slice(0, 3);
  const lesserKnown = filtered.slice(3);
  const detailDestination = destinations.find((place) => place.id === detailDestinationId);
  const linkedQuest = detailDestination && quests.find((quest) => quest.destinationId === detailDestination.id);

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {(catalogLoading || catalogError) && <Text accessibilityLiveRegion="polite" style={{ color: journal.muted, fontSize: 9, marginHorizontal: 18, marginTop: 8 }}>{catalogLoading ? 'Updating the city guide…' : `${catalogError} Your saved guide is shown.`}</Text>}
        <View style={styles.header}>
          <View style={styles.brand}>
            <View style={styles.brandSeal}><Text style={styles.brandLetter}>C</Text></View>
            <View><Text style={styles.brandName}>CURIOUSCORNERS</Text><Text style={styles.brandCaption}>A CITY EXPLORATION JOURNAL</Text></View>
          </View>
          <View style={styles.issueStamp}><Text style={styles.issueTop}>FIELD NOTES</Text><Text style={styles.issueCity}>BLR · 01</Text></View>
        </View>

        {detailDestination ? <DestinationDetail
          destination={detailDestination}
          quest={linkedQuest}
          saved={savedPlaceIds.includes(detailDestination.id)}
          onBack={onCloseDetails}
          onExploreMap={() => onExploreMap(detailDestination.id)}
          onOpenQuest={linkedQuest ? () => onOpenQuest(linkedQuest.id) : undefined}
          onToggleSaved={() => onToggleSaved(detailDestination.id)}
        /> : <>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>BENGALURU, INDIA  ·  12°58′ N</Text>
          <Text style={styles.headline}>The city has{ '\n' }another side.</Text>
          <View style={styles.heroBottom}>
            <Text style={styles.intro}>A few notes for finding your own corner of Bengaluru.</Text>
            <Text style={styles.handNote}>take the{ '\n' }long way ↗</Text>
          </View>
        </View>

        <View style={styles.search}>
          <Text style={styles.searchGlyph}>⌕</Text>
          <TextInput accessibilityLabel="Search Bengaluru places" placeholder="Search places, streets, little detours" placeholderTextColor={journal.muted} value={query} onChangeText={setQuery} style={styles.searchInput} returnKeyType="search" />
          {query.length > 0 && <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setQuery('')}><Text style={styles.clear}>×</Text></Pressable>}
        </View>

        <Text style={styles.categoryLabel}>LOOKING FOR A PARTICULAR KIND OF DAY?</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
          {categories.map((item) => <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected: category === item }} onPress={() => setCategory(item)} style={[styles.category, category === item && styles.categoryActive]}><Text style={[styles.categoryText, category === item && styles.categoryTextActive]}>{item}</Text></Pressable>)}
        </ScrollView>

        <View style={styles.discoveryActions}>
          <Pressable accessibilityRole="button" accessibilityLabel="Surprise me with a destination" onPress={surpriseMe} style={styles.surpriseButton}><Text style={styles.surpriseText}>✳  Surprise me</Text></Pressable>
          <Text style={styles.actionHint}>A random corner from this city guide</Text>
        </View>

        {dailyDestination && <Pressable accessibilityRole="button" accessibilityLabel={`Open today's corner: ${dailyDestination.name}`} onPress={() => onOpenDetails(dailyDestination)} style={styles.dailyPick}>
          <View style={styles.dailyImageFrame}><DestinationImage label={dailyDestination.name} uri={dailyDestination.image} style={styles.dailyImage} /></View>
          <View style={styles.dailyCopy}><Text style={styles.dailyLabel}>TODAY’S CORNER  ·  {todayKey}</Text><Text style={styles.dailyTitle}>{dailyDestination.name}</Text><Text style={styles.dailyMeta}>{dailyDestination.area}  ·  {dailyDestination.category}</Text><Text numberOfLines={2} style={styles.dailyDescription}>{dailyDestination.description}</Text></View>
          <Text style={styles.dailyArrow}>↗</Text>
        </Pressable>}

        <SectionHeading number="01" title="Start with a favourite" note="A FEW CITY CLASSICS" />
        {featured.length ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.carousel}>{featured.map((place, index) => <DestinationCard key={place.id} destination={place} onExplore={(destination) => onExploreMap(destination.id)} onOpenDetails={onOpenDetails} saved={savedPlaceIds.includes(place.id)} onToggleSaved={onToggleSaved} index={index} />)}</ScrollView> : <Text style={styles.empty}>No places found in these notes. Try another search.</Text>}

        {lesserKnown.length > 0 && <>
          <View style={styles.sectionDivider} />
          <SectionHeading number="02" title="Turn down another street" note="SMALL FINDS, WORTH THE DETOUR" />
          <View style={styles.listings}>
            {lesserKnown.map((place, index) => (
              <View key={place.id} style={styles.listing}>
                <Pressable accessibilityRole="button" accessibilityLabel={`Open details for ${place.name}`} onPress={() => onOpenDetails(place)} style={styles.listMain}>
                  <View style={styles.thumbFrame}><DestinationImage label={place.name} uri={place.image} style={styles.listImage} /><Text style={styles.thumbNumber}>0{index + 1}</Text></View>
                  <View style={styles.listCopy}><Text style={styles.listCategory}>{place.category.toUpperCase()}  ·  {place.area.toUpperCase()}</Text><Text style={styles.listName}>{place.name}</Text><Text style={styles.listNote}>{place.note}</Text></View>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={savedPlaceIds.includes(place.id) ? 'Remove saved place' : 'Save place'} onPress={() => onToggleSaved(place.id)} style={styles.listAction}><Text style={styles.saveMark}>{savedPlaceIds.includes(place.id) ? '♥' : '♡'}</Text></Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel="Explore on map" onPress={() => onExploreMap(place.id)} style={styles.listAction}><Text style={styles.listArrow}>↗</Text></Pressable>
              </View>
            ))}
          </View>
        </>}

        <View style={styles.sectionDivider} />
        <SectionHeading number="03" title="Choose your kind of day" note="FILTER THE PLACES ABOVE" />
        <View style={styles.moodRow}>
          {[{ label: 'Green pause', value: 'Outdoors & Nature' }, { label: 'Art & history', value: 'Culture & Heritage' }, { label: 'Coffee stop', value: 'Cafes & Hangout Spots' }, { label: 'Neighbourhood walk', value: 'Streets & Neighbourhoods' }].map((mood) => <Pressable key={mood.value} accessibilityRole="button" onPress={() => { setCategory(mood.value); scrollRef.current?.scrollTo({ y: 0, animated: true }); }} style={styles.moodChip}><Text style={styles.moodText}>{mood.label}  ↗</Text></Pressable>)}
        </View>
        <View style={styles.footer}><View style={styles.footerRule} /><Text style={styles.footerText}>COLLECT MOMENTS, NOT MILESTONES</Text><Text style={styles.footerMark}>✳</Text></View>
        </>}
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionHeading({ number, title, note }: { number: string; title: string; note: string }) {
  return <View style={styles.sectionHeading}><Text style={styles.sectionNumber}>{number}</Text><View style={styles.sectionCopy}><Text style={styles.sectionTitle}>{title}</Text><Text style={styles.sectionNote}>{note}</Text></View><Text style={styles.sectionArrow}>↘</Text></View>;
}

function DestinationDetail({ destination, quest, saved, onBack, onExploreMap, onOpenQuest, onToggleSaved }: {
  destination: Destination;
  quest: Quest | undefined;
  saved: boolean;
  onBack: () => void;
  onExploreMap: () => void;
  onOpenQuest?: () => void;
  onToggleSaved: () => void;
}) {
  return <View style={styles.destinationDetail}>
    <Pressable accessibilityRole="button" accessibilityLabel="Back to previous screen" onPress={onBack} style={styles.backButton}><Text style={styles.backText}>←  BACK TO YOUR FIELD NOTES</Text></Pressable>
    <View style={styles.detailPhotoFrame}><DestinationImage label={destination.name} uri={destination.image} style={styles.detailImage} /><View style={styles.detailTape} /></View>
    <Text style={styles.detailStamp}>{destination.category.toUpperCase()}  ·  BENGALURU</Text>
    <Text style={styles.detailTitle}>{destination.name}</Text>
    <Text style={styles.detailArea}>{destination.area}</Text>
    <Text style={styles.detailDescription}>{destination.description}</Text>
    <View style={styles.detailNote}><Text style={styles.detailNoteLabel}>A NOTE FOR YOUR DAY</Text><Text style={styles.detailNoteText}>{destination.note}</Text></View>
    <Pressable accessibilityRole="button" accessibilityLabel={saved ? 'Remove saved place' : 'Save place'} onPress={onToggleSaved} style={styles.detailSave}><Text style={styles.detailSaveText}>{saved ? '♥  Saved in your journal  ·  Remove' : '♡  Save this place'}</Text></Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel={`Explore ${destination.name} on map`} onPress={onExploreMap} style={styles.detailMap}><Text style={styles.detailMapText}>Explore on map  ↗</Text></Pressable>
    {quest && onOpenQuest && <Pressable accessibilityRole="button" accessibilityLabel="Open associated quest" onPress={onOpenQuest} style={styles.linkedQuest}><Text style={styles.linkedQuestLabel}>A QUEST FOR THIS CORNER</Text><Text style={styles.linkedQuestTitle}>{quest.title}  ↗</Text><Text style={styles.linkedQuestMeta}>{quest.points} points  ·  {quest.difficulty}</Text></Pressable>}
  </View>;
}

const styles = StyleSheet.create({
  safe: { backgroundColor: journal.paper, flex: 1 },
  content: { paddingBottom: 34 },
  header: { alignItems: 'center', borderBottomColor: journal.rule, borderBottomWidth: StyleSheet.hairlineWidth, flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: spacing.screen, paddingBottom: 14, paddingTop: 8 },
  brand: { alignItems: 'center', flexDirection: 'row', gap: 10 },
  brandSeal: { alignItems: 'center', borderColor: journal.walnut, borderRadius: 20, borderWidth: 1, height: 39, justifyContent: 'center', transform: [{ rotate: '-5deg' }], width: 39 },
  brandLetter: { color: journal.walnut, fontFamily: 'Georgia', fontSize: 25, fontStyle: 'italic' },
  brandName: { color: journal.ink, fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  brandCaption: { color: journal.muted, fontSize: 7, letterSpacing: 1.2, marginTop: 4 },
  issueStamp: { alignItems: 'center', borderColor: journal.cinnamon, borderRadius: 2, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 5, transform: [{ rotate: '3deg' }] },
  issueTop: { color: journal.cinnamon, fontSize: 7, fontWeight: '700', letterSpacing: 1 },
  issueCity: { color: journal.cinnamon, fontFamily: 'Georgia', fontSize: 10, marginTop: 2 },
  hero: { paddingHorizontal: spacing.screen, paddingTop: 28 },
  eyebrow: { color: journal.cinnamon, fontSize: 8, fontWeight: '700', letterSpacing: 1.5 },
  headline: { color: journal.ink, fontFamily: 'Georgia', fontSize: 43, lineHeight: 47, marginTop: 11 },
  heroBottom: { alignItems: 'flex-end', flexDirection: 'row', justifyContent: 'space-between', marginTop: 9 },
  intro: { color: journal.muted, flex: 1, fontSize: 13, lineHeight: 20, maxWidth: 240 },
  handNote: { backgroundColor: '#E9DFC9', color: journal.olive, fontFamily: 'Georgia', fontSize: 15, fontStyle: 'italic', lineHeight: 18, marginBottom: 1, marginLeft: 8, paddingHorizontal: 5, paddingVertical: 3, textAlign: 'right', transform: [{ rotate: '-5deg' }] },
  search: { alignItems: 'center', backgroundColor: journal.sheet, borderColor: journal.rule, borderRadius: 3, borderWidth: 1, flexDirection: 'row', height: 50, marginHorizontal: spacing.screen, marginTop: 23, paddingHorizontal: 13 },
  searchGlyph: { color: journal.cinnamon, fontSize: 25, lineHeight: 29, marginRight: 8 },
  searchInput: { color: journal.ink, flex: 1, fontSize: 12, paddingVertical: 0 },
  clear: { color: journal.walnut, fontSize: 22, paddingLeft: 10 },
  categoryLabel: { color: journal.muted, fontSize: 7, letterSpacing: 1.1, marginLeft: spacing.screen, marginTop: 17 },
  categories: { gap: 8, paddingHorizontal: spacing.screen, paddingTop: 9, paddingBottom: 5 },
  category: { backgroundColor: 'rgba(251,246,236,0.48)', borderColor: journal.rule, borderRadius: 2, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 8 },
  categoryActive: { backgroundColor: journal.walnut, borderColor: journal.walnut },
  categoryText: { color: journal.walnut, fontSize: 10 },
  categoryTextActive: { color: journal.sheet, fontWeight: '600' },
  discoveryActions: { alignItems: 'center', flexDirection: 'row', gap: 10, marginHorizontal: spacing.screen, marginTop: 13 },
  surpriseButton: { backgroundColor: journal.walnut, paddingHorizontal: 12, paddingVertical: 9 },
  surpriseText: { color: journal.sheet, fontSize: 9, fontWeight: '700' },
  actionHint: { color: journal.muted, flex: 1, fontFamily: 'Georgia', fontSize: 10, fontStyle: 'italic' },
  dailyPick: { alignItems: 'center', backgroundColor: journal.sheet, borderColor: journal.rule, borderWidth: 1, flexDirection: 'row', gap: 11, marginHorizontal: spacing.screen, marginTop: 14, padding: 8 },
  dailyImageFrame: { backgroundColor: journal.paper, padding: 4 },
  dailyImage: { height: 75, width: 82 },
  dailyCopy: { flex: 1 },
  dailyLabel: { color: journal.cinnamon, fontSize: 6, fontWeight: '700', letterSpacing: 0.8 },
  dailyTitle: { color: journal.ink, fontFamily: 'Georgia', fontSize: 16, marginTop: 4 },
  dailyMeta: { color: journal.olive, fontSize: 8, marginTop: 3 },
  dailyDescription: { color: journal.muted, fontSize: 8, lineHeight: 12, marginTop: 4 },
  dailyArrow: { color: journal.cinnamon, fontSize: 15 },
  sectionHeading: { alignItems: 'center', flexDirection: 'row', gap: 11, marginBottom: 13, marginHorizontal: spacing.screen, marginTop: 23 },
  sectionNumber: { color: journal.cinnamon, fontFamily: 'Georgia', fontSize: 17, fontStyle: 'italic' },
  sectionCopy: { flex: 1 },
  sectionTitle: { color: journal.ink, fontFamily: 'Georgia', fontSize: 21, lineHeight: 26 },
  sectionNote: { color: journal.muted, fontSize: 7, letterSpacing: 1.2, marginTop: 4 },
  sectionArrow: { color: journal.olive, fontSize: 16 },
  carousel: { paddingHorizontal: spacing.screen, paddingBottom: 2 },
  destinationDetail: { paddingHorizontal: spacing.screen, paddingTop: 19 },
  backButton: { alignSelf: 'flex-start', borderBottomColor: journal.rule, borderBottomWidth: 1, paddingBottom: 6 },
  backText: { color: journal.walnut, fontSize: 8, fontWeight: '700', letterSpacing: 0.8 },
  detailPhotoFrame: { backgroundColor: journal.sheet, marginTop: 16, padding: 7, position: 'relative' },
  detailImage: { height: 235, width: '100%' },
  detailTape: { backgroundColor: 'rgba(190,160,113,0.68)', height: 14, position: 'absolute', right: '43%', top: 1, transform: [{ rotate: '-3deg' }], width: 60 },
  detailStamp: { color: journal.olive, fontSize: 7, fontWeight: '700', letterSpacing: 1, marginTop: 15 },
  detailTitle: { color: journal.ink, fontFamily: 'Georgia', fontSize: 30, lineHeight: 35, marginTop: 7 },
  detailArea: { color: journal.muted, fontFamily: 'Georgia', fontSize: 13, fontStyle: 'italic', marginTop: 5 },
  detailDescription: { color: journal.walnut, fontSize: 12, lineHeight: 19, marginTop: 12 },
  detailNote: { backgroundColor: '#EAE0CE', borderLeftColor: journal.cinnamon, borderLeftWidth: 2, marginTop: 15, padding: 12 },
  detailNoteLabel: { color: journal.cinnamon, fontSize: 7, fontWeight: '700', letterSpacing: 0.8 },
  detailNoteText: { color: journal.walnut, fontFamily: 'Georgia', fontSize: 12, fontStyle: 'italic', marginTop: 5 },
  detailSave: { alignSelf: 'flex-start', borderBottomColor: journal.rule, borderBottomWidth: 1, marginTop: 15, paddingBottom: 5 },
  detailSaveText: { color: journal.walnut, fontSize: 10, fontWeight: '600' },
  detailMap: { alignItems: 'center', backgroundColor: journal.walnut, marginTop: 12, paddingVertical: 13 },
  detailMapText: { color: journal.sheet, fontSize: 10, fontWeight: '700' },
  linkedQuest: { backgroundColor: journal.sheet, borderColor: journal.rule, borderWidth: 1, marginTop: 13, padding: 12 },
  linkedQuestLabel: { color: journal.cinnamon, fontSize: 7, fontWeight: '700', letterSpacing: 0.8 },
  linkedQuestTitle: { color: journal.ink, fontFamily: 'Georgia', fontSize: 16, marginTop: 6 },
  linkedQuestMeta: { color: journal.muted, fontSize: 9, marginTop: 4 },
  empty: { color: journal.muted, fontFamily: 'Georgia', fontSize: 15, fontStyle: 'italic', marginHorizontal: spacing.screen, paddingVertical: 24 },
  sectionDivider: { backgroundColor: journal.rule, height: StyleSheet.hairlineWidth, marginHorizontal: spacing.screen, marginTop: 26 },
  listings: { paddingHorizontal: spacing.screen },
  listing: { alignItems: 'center', borderBottomColor: journal.rule, borderBottomWidth: StyleSheet.hairlineWidth, flexDirection: 'row', gap: 4, paddingVertical: 12 },
  listMain: { alignItems: 'center', flex: 1, flexDirection: 'row', gap: 10 },
  thumbFrame: { backgroundColor: journal.sheet, padding: 4, transform: [{ rotate: '-2deg' }] },
  listImage: { height: 70, width: 78 },
  thumbNumber: { backgroundColor: journal.sheet, bottom: 0, color: journal.cinnamon, fontFamily: 'Georgia', fontSize: 8, paddingHorizontal: 4, position: 'absolute', right: 1 },
  listCopy: { flex: 1 },
  listCategory: { color: journal.olive, fontSize: 7, fontWeight: '700', letterSpacing: 0.8 },
  listName: { color: journal.ink, fontFamily: 'Georgia', fontSize: 16, lineHeight: 20, marginTop: 5 },
  listNote: { color: journal.muted, fontSize: 9, marginTop: 4 },
  listAction: { alignItems: 'center', height: 36, justifyContent: 'center', width: 28 },
  saveMark: { color: journal.cinnamon, fontSize: 15 },
  listArrow: { color: journal.cinnamon, fontSize: 17 },
  moodRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: spacing.screen },
  moodChip: { backgroundColor: '#EAE0CE', borderColor: journal.rule, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 8 },
  moodText: { color: journal.walnut, fontSize: 9 },
  footer: { alignItems: 'center', marginHorizontal: spacing.screen, marginTop: 27 },
  footerRule: { backgroundColor: journal.rule, height: StyleSheet.hairlineWidth, marginBottom: 13, width: '100%' },
  footerText: { color: journal.muted, fontSize: 7, letterSpacing: 1.4 },
  footerMark: { color: journal.cinnamon, fontSize: 13, marginTop: 7 },
});

export default ExploreScreen;
