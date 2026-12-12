import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing } from '../assets/theme';
import DestinationImage from '../components/DestinationImage';
import LeafletMap from '../components/LeafletMap';
import { Destination } from '../data/destinations';

const palette = {
  paper: '#F1E8D8', sheet: '#FBF6EC', ink: '#3D2B20', walnut: '#65432F',
  cinnamon: '#A75D3E', olive: '#747858', muted: '#897660', rule: '#D8C9B4',
};
const categories = ['All', 'Cafes', 'Nature', 'Heritage', 'Art & Culture', 'Hidden Gems'] as const;
type Category = (typeof categories)[number];
const placeCategory: Record<string, Exclude<Category, 'All'>> = {
  'cubbon-park': 'Nature',
  'tipu-palace': 'Heritage',
  lalbagh: 'Nature',
  'blr-museum': 'Art & Culture',
  'sankey-tank': 'Nature',
  'indiranagar-lanes': 'Hidden Gems',
  'third-wave-coffee': 'Cafes',
};
function mapCategoryFor(place: Destination): Exclude<Category, 'All'> | undefined {
  if (placeCategory[place.id]) return placeCategory[place.id];
  const value = place.category.toLowerCase();
  if (value.includes('food') || value.includes('cafe')) return 'Cafes';
  if (value.includes('outdoor') || value.includes('nature') || value.includes('lake')) return 'Nature';
  if (value.includes('heritage')) return 'Heritage';
  if (value.includes('culture') || value.includes('art')) return 'Art & Culture';
  if (value.includes('neighbour') || value.includes('hidden')) return 'Hidden Gems';
  return undefined;
}

type Props = {
  destinations: Destination[];
  completedDestinationIds: string[];
  catalogLoading: boolean;
  catalogError: string | null;
  destination: Destination | null;
  isVisible: boolean;
  onSelectDestination: (destination: Destination | null) => void;
  onOpenDetails: (destinationId: string) => void;
};

function MapScreen({ destinations, completedDestinationIds, catalogLoading, catalogError, destination, isVisible, onSelectDestination, onOpenDetails }: Props) {
  const [category, setCategory] = useState<Category>('All');
  const [detailsOpen, setDetailsOpen] = useState(false);
  useEffect(() => setDetailsOpen(false), [destination?.id]);

  const visiblePlaces = useMemo(
    () => destinations.filter((place) => category === 'All' || mapCategoryFor(place) === category || place.id === destination?.id),
    [category, destination?.id, destinations],
  );
  const selectedArea = destination?.area.trim().toLocaleLowerCase();
  const nearbyPlaces = destination
    ? visiblePlaces.filter((place) => place.id !== destination.id && place.area.trim().toLocaleLowerCase() === selectedArea)
    : [];
  const destinationHasCoordinates = !!destination
    && Number.isFinite(destination.latitude) && destination.latitude! >= -90 && destination.latitude! <= 90
    && Number.isFinite(destination.longitude) && destination.longitude! >= -180 && destination.longitude! <= 180;

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {(catalogLoading || catalogError) && <Text accessibilityLiveRegion="polite" style={{ color: palette.muted, fontSize: 9, marginHorizontal: spacing.screen, marginTop: 8 }}>{catalogLoading ? 'Updating map places…' : `${catalogError} Saved places are shown.`}</Text>}
        <View style={styles.masthead}>
          <View><Text style={styles.kicker}>A CITY ATLAS  ·  VOLUME 01</Text><Text style={styles.wordmark}>BENGALURU, INDIA</Text></View>
          <View style={styles.stamp}><Text style={styles.stampTop}>FIELD</Text><Text style={styles.stampBottom}>MAP</Text></View>
        </View>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>FOLLOW A HUNCH, FIND A CORNER</Text>
          <Text style={styles.title}>The explorer’s{ '\n' }map.</Text>
          <Text style={styles.intro}>A few familiar landmarks to help you find your bearings around Bengaluru.</Text>
        </View>

        <Text style={styles.filterLabel}>BROWSE BY THE FEEL OF THE PLACE</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {categories.map((item) => <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected: category === item }} onPress={() => setCategory(item)} style={[styles.filter, category === item && styles.filterActive]}><Text style={[styles.filterText, category === item && styles.filterTextActive]}>{item}</Text></Pressable>)}
        </ScrollView>

        <View style={styles.mapHeading}><Text style={styles.mapHeadingTitle}>Bengaluru</Text><Text style={styles.mapHeadingNote}>OPENSTREETMAP  ·  TAP A PIN</Text></View>
        <View style={styles.cityProgress}>
          <View style={styles.cityProgressTop}><Text style={styles.cityProgressLabel}>YOUR CITY FOOTPRINT</Text><Text style={styles.cityProgressCount}>{completedDestinationIds.length} / {destinations.length}</Text></View>
          <View style={styles.cityProgressTrack}><View style={[styles.cityProgressFill, { width: `${destinations.length ? Math.min(100, completedDestinationIds.length / destinations.length * 100) : 0}%` }]} /></View>
          <Text style={styles.cityProgressNote}>Places linked to completed quests are marked as explored. Other places remain open to discover; visiting is self-reported, not GPS verified.</Text>
        </View>
        <LeafletMap
          destinations={visiblePlaces}
          selectedDestinationId={destination?.id ?? null}
          isVisible={isVisible}
          onSelectDestination={(destinationId) => {
            const selectedPlace = destinations.find((place) => place.id === destinationId);
            if (selectedPlace) onSelectDestination(selectedPlace);
          }}
          style={styles.map}
        />
        {destination && !destinationHasCoordinates && <Text style={styles.unmappedNote}>This place has no verified map coordinates yet. Its field note is shown below without placing an estimated pin.</Text>}

        {destination ? <>
          <View style={styles.selectedHeader}><Text style={styles.sectionNumber}>01</Text><View style={styles.sectionCopy}><Text style={styles.sectionTitle}>Your selected corner</Text><Text style={styles.sectionNote}>A PLACE FROM YOUR FIELD NOTES</Text></View><Pressable accessibilityRole="button" accessibilityLabel="Clear selected destination" onPress={() => onSelectDestination(null)}><Text style={styles.clearSelection}>CLEAR ×</Text></Pressable></View>
          <View style={styles.preview}>
            <DestinationImage label={destination.name} uri={destination.image} style={styles.previewImage} />
            <View style={styles.previewCopy}>
              <Text style={styles.previewCategory}>{(placeCategory[destination.id] ?? destination.category).toUpperCase()}  ·  {destination.area.toUpperCase()}</Text>
              <Text style={styles.previewTitle}>{destination.name}</Text>
              {completedDestinationIds.includes(destination.id) ? <Text style={styles.exploredLabel}>✳  EXPLORED · QUEST COMPLETED</Text> : null}
              <Text numberOfLines={3} style={styles.previewDescription}>{destination.description}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel={detailsOpen ? 'Close field note' : 'Read field note'} onPress={() => setDetailsOpen((open) => !open)} style={styles.detailsButton}><Text style={styles.detailsButtonText}>{detailsOpen ? 'Close field note  ↑' : 'Read field note  ↗'}</Text></Pressable>
            </View>
          </View>
          {detailsOpen && <View style={styles.detailNote}><Text style={styles.detailEyebrow}>{destination.category.toLowerCase().includes('neighbour') ? 'A NEIGHBOURHOOD FIELD NOTE' : 'A NOTE TO YOUR FUTURE SELF'}</Text><Text style={styles.detailTitle}>{destination.name}</Text><Text style={styles.detailDescription}>{destination.description}</Text><Text style={styles.detailVisit}>{destination.note}  ·  {destination.area}</Text><Text style={styles.detailDisclaimer}>Place details come from the Bengaluru sample collection.</Text><Pressable accessibilityRole="button" accessibilityLabel="Open selected place details" onPress={() => onOpenDetails(destination.id)} style={styles.openPlaceButton}><Text style={styles.openPlaceText}>Open place details  ↗</Text></Pressable></View>}
        </> : <View style={styles.emptySelected}><View style={styles.emptyStamp}><Text style={styles.emptyStampText}>PICK A{ '\n' }CORNER</Text></View><View style={styles.emptyCopy}><Text style={styles.emptyTitle}>Where shall we begin?</Text><Text style={styles.emptyDescription}>Choose a marker or explore a place below to see its field note here.</Text></View></View>}

        <View style={styles.divider} />
        <View style={styles.sectionHeading}><Text style={styles.sectionNumber}>02</Text><View style={styles.sectionCopy}><Text style={styles.sectionTitle}>Nearby discoveries</Text><Text style={styles.sectionNote}>{destination ? `FROM ${destination.area.toUpperCase()} · SAME-AREA GUIDE` : 'SELECT A PLACE TO SEE SAME-AREA DISCOVERIES'}</Text></View><Text style={styles.sectionArrow}>↘</Text></View>
        {nearbyPlaces.length ? <View style={styles.placeList}>{nearbyPlaces.slice(0, 5).map((place, index) => <Pressable key={place.id} accessibilityRole="button" accessibilityLabel={`Select ${place.name} from same-area discoveries`} onPress={() => onSelectDestination(place)} style={styles.placeRow}>
          <View style={styles.placeThumbFrame}><DestinationImage label={place.name} uri={place.image} style={styles.placeThumb} /><Text style={styles.placeIndex}>0{index + 1}</Text></View>
          <View style={styles.placeCopy}><Text style={styles.placeCategory}>{(placeCategory[place.id] ?? place.category).toUpperCase()}  ·  {place.area.toUpperCase()}</Text><Text style={styles.placeName}>{place.name}</Text>
          {completedDestinationIds.includes(place.id) ? <Text style={styles.exploredLabel}>✳  EXPLORED</Text> : null}<Text style={styles.placeDescription}>{place.description}</Text></View>
          <Text style={styles.placeArrow}>↗</Text>
        </Pressable>)}</View> : <Text style={styles.noPlaces}>{destination ? `No other catalogued places in ${destination.area} yet.` : 'Select a destination above to see places listed in the same area.'}</Text>}
        <Text style={styles.disclaimer}>OPENSTREETMAP  ·  NO GPS DATA</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  exploredLabel: { color: palette.olive, fontSize: 7, fontWeight: '700', letterSpacing: 0.5, marginTop: 4 },
  cityProgress: { backgroundColor: palette.sheet, borderColor: palette.rule, borderWidth: 1, marginHorizontal: spacing.screen, marginBottom: 12, padding: 12 },
  cityProgressTop: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  cityProgressLabel: { color: palette.cinnamon, fontSize: 7, fontWeight: '700', letterSpacing: 1 },
  cityProgressCount: { color: palette.ink, fontFamily: 'Georgia', fontSize: 15 },
  cityProgressTrack: { backgroundColor: '#EAE0CE', height: 6, marginTop: 8, overflow: 'hidden' },
  cityProgressFill: { backgroundColor: palette.olive, height: '100%' },
  cityProgressNote: { color: palette.muted, fontSize: 8, lineHeight: 13, marginTop: 7 },
  safe: { backgroundColor: palette.paper, flex: 1 },
  content: { paddingBottom: 32 },
  masthead: { alignItems: 'center', borderBottomColor: palette.rule, borderBottomWidth: StyleSheet.hairlineWidth, flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: spacing.screen, paddingBottom: 13, paddingTop: 9 },
  kicker: { color: palette.muted, fontSize: 7, letterSpacing: 1 },
  wordmark: { color: palette.ink, fontSize: 10, fontWeight: '800', letterSpacing: 1.2, marginTop: 4 },
  stamp: { alignItems: 'center', borderColor: palette.cinnamon, borderStyle: 'dashed', borderWidth: 1, paddingHorizontal: 8, paddingVertical: 5, transform: [{ rotate: '3deg' }] },
  stampTop: { color: palette.cinnamon, fontSize: 7, fontWeight: '700', letterSpacing: 1 },
  stampBottom: { color: palette.cinnamon, fontFamily: 'Georgia', fontSize: 9, marginTop: 2 },
  hero: { paddingHorizontal: spacing.screen, paddingTop: 25 },
  eyebrow: { color: palette.cinnamon, fontSize: 8, fontWeight: '700', letterSpacing: 1.2 },
  title: { color: palette.ink, fontFamily: 'Georgia', fontSize: 39, lineHeight: 43, marginTop: 9 },
  intro: { color: palette.muted, fontSize: 12, lineHeight: 18, marginTop: 7, maxWidth: 300 },
  filterLabel: { color: palette.muted, fontSize: 7, letterSpacing: 1, marginHorizontal: spacing.screen, marginTop: 18 },
  filters: { gap: 7, paddingHorizontal: spacing.screen, paddingTop: 8, paddingBottom: 3 },
  filter: { backgroundColor: 'rgba(251,246,236,0.5)', borderColor: palette.rule, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 8 },
  filterActive: { backgroundColor: palette.walnut, borderColor: palette.walnut },
  filterText: { color: palette.walnut, fontSize: 9 },
  filterTextActive: { color: palette.sheet, fontWeight: '600' },
  mapHeading: { alignItems: 'flex-end', flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: spacing.screen, marginTop: 17 },
  mapHeadingTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 20 },
  mapHeadingNote: { color: palette.muted, fontSize: 6, letterSpacing: 0.8 },
  map: { backgroundColor: '#E8E3D5', borderColor: '#D7CCB8', borderWidth: 1, height: 280, marginHorizontal: spacing.screen, marginTop: 9, overflow: 'hidden', position: 'relative' },
  unmappedNote: { color: palette.muted, fontSize: 8, lineHeight: 12, marginHorizontal: spacing.screen, marginTop: 7 },
  selectedHeader: { alignItems: 'center', flexDirection: 'row', gap: 10, marginHorizontal: spacing.screen, marginTop: 21, marginBottom: 10 },
  sectionNumber: { color: palette.cinnamon, fontFamily: 'Georgia', fontSize: 16, fontStyle: 'italic' },
  sectionCopy: { flex: 1 },
  sectionTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 19, lineHeight: 24 },
  sectionNote: { color: palette.muted, fontSize: 6, letterSpacing: 0.9, marginTop: 3 },
  clearSelection: { color: palette.cinnamon, fontSize: 7, fontWeight: '700', letterSpacing: 0.7 },
  preview: { backgroundColor: palette.sheet, borderColor: '#E7DCC9', borderWidth: 1, flexDirection: 'row', marginHorizontal: spacing.screen, overflow: 'hidden' },
  previewImage: { height: 154, width: 112 },
  previewCopy: { flex: 1, justifyContent: 'center', padding: 11 },
  previewCategory: { color: palette.olive, fontSize: 6, fontWeight: '700', letterSpacing: 0.7 },
  previewTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 17, lineHeight: 21, marginTop: 5 },
  previewDescription: { color: palette.muted, fontSize: 9, lineHeight: 14, marginTop: 5 },
  detailsButton: { alignSelf: 'flex-start', borderBottomColor: palette.rule, borderBottomWidth: 1, marginTop: 8, paddingBottom: 3 },
  detailsButtonText: { color: palette.walnut, fontSize: 8, fontWeight: '700' },
  detailNote: { backgroundColor: '#EAE0CE', marginHorizontal: spacing.screen, marginTop: 8, padding: 14 },
  detailEyebrow: { color: palette.cinnamon, fontSize: 7, fontWeight: '700', letterSpacing: 1 },
  detailTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 18, marginTop: 6 },
  detailDescription: { color: palette.muted, fontSize: 11, lineHeight: 17, marginTop: 5 },
  detailVisit: { color: palette.walnut, fontFamily: 'Georgia', fontSize: 10, fontStyle: 'italic', marginTop: 8 },
  detailDisclaimer: { color: palette.muted, fontSize: 8, marginTop: 8 },
  openPlaceButton: { alignSelf: 'flex-start', borderBottomColor: palette.rule, borderBottomWidth: 1, marginTop: 10, paddingBottom: 4 },
  openPlaceText: { color: palette.walnut, fontSize: 8, fontWeight: '700' },
  emptySelected: { alignItems: 'center', backgroundColor: '#EAE0CE', flexDirection: 'row', gap: 13, marginHorizontal: spacing.screen, marginTop: 21, padding: 14 },
  emptyStamp: { alignItems: 'center', borderColor: palette.cinnamon, borderRadius: 23, borderWidth: 1, height: 47, justifyContent: 'center', transform: [{ rotate: '-5deg' }], width: 47 },
  emptyStampText: { color: palette.cinnamon, fontSize: 6, fontWeight: '700', letterSpacing: 0.6, lineHeight: 9, textAlign: 'center' },
  emptyCopy: { flex: 1 },
  emptyTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 16 },
  emptyDescription: { color: palette.muted, fontSize: 9, lineHeight: 14, marginTop: 4 },
  divider: { backgroundColor: palette.rule, height: StyleSheet.hairlineWidth, marginHorizontal: spacing.screen, marginTop: 23 },
  sectionHeading: { alignItems: 'center', flexDirection: 'row', gap: 10, marginHorizontal: spacing.screen, marginTop: 17, marginBottom: 7 },
  sectionArrow: { color: palette.olive, fontSize: 15 },
  placeList: { paddingHorizontal: spacing.screen },
  placeRow: { alignItems: 'center', borderBottomColor: palette.rule, borderBottomWidth: StyleSheet.hairlineWidth, flexDirection: 'row', gap: 10, paddingVertical: 10 },
  placeThumbFrame: { backgroundColor: palette.sheet, padding: 3, transform: [{ rotate: '-1deg' }] },
  placeThumb: { height: 57, width: 66 },
  placeIndex: { backgroundColor: palette.sheet, bottom: 0, color: palette.cinnamon, fontFamily: 'Georgia', fontSize: 7, paddingHorizontal: 3, position: 'absolute', right: 0 },
  placeCopy: { flex: 1 },
  placeCategory: { color: palette.olive, fontSize: 6, fontWeight: '700', letterSpacing: 0.7 },
  placeName: { color: palette.ink, fontFamily: 'Georgia', fontSize: 14, lineHeight: 18, marginTop: 3 },
  placeDescription: { color: palette.muted, fontSize: 8, lineHeight: 12, marginTop: 3 },
  placeArrow: { color: palette.cinnamon, fontSize: 15 },
  noPlaces: { color: palette.muted, fontFamily: 'Georgia', fontSize: 13, fontStyle: 'italic', marginHorizontal: spacing.screen, paddingVertical: 18 },
  disclaimer: { color: palette.muted, fontSize: 6, letterSpacing: 0.8, marginHorizontal: spacing.screen, marginTop: 18, textAlign: 'center' },
});

export default MapScreen;
