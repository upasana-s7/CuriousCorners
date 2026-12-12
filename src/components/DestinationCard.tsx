import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Destination } from '../data/destinations';
import DestinationImage from './DestinationImage';

const palette = { paper: '#FFFCF4', ink: '#3D2B20', walnut: '#65432F', cinnamon: '#A75D3E', olive: '#747858', muted: '#897660', rule: '#E5D8C5' };

type Props = {
  destination: Destination;
  onExplore: (destination: Destination) => void;
  onOpenDetails: (destination: Destination) => void;
  saved: boolean;
  onToggleSaved: (destinationId: string) => void;
  index: number;
};

function DestinationCard({ destination, onExplore, onOpenDetails, saved, onToggleSaved, index }: Props) {
  return (
    <View style={[styles.card, index % 3 === 1 && styles.cardOffset]}>
      <View style={styles.photoFrame}>
        <DestinationImage label={destination.name} uri={destination.image} style={styles.image} />
        <View style={styles.photoTag}><Text style={styles.photoTagText}>BLR FIELD NOTE · {String(index + 1).padStart(2, '0')}</Text></View>
        <Pressable accessibilityRole="button" accessibilityLabel={saved ? 'Remove saved place' : 'Save place'} onPress={() => onToggleSaved(destination.id)} style={styles.saveButton}><Text style={styles.saveText}>{saved ? '♥' : '♡'}</Text></Pressable>
      </View>
      <View style={styles.copy}>
        <Text style={styles.category}>{destination.category.toUpperCase()}  ·  {destination.area.toUpperCase()}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={`Open details for ${destination.name}`} onPress={() => onOpenDetails(destination)}>
          <Text numberOfLines={2} style={styles.name}>{destination.name}  ↗</Text>
        </Pressable>
        <Text numberOfLines={3} style={styles.description}>{destination.description}</Text>
        <View style={styles.note}><Text style={styles.noteLabel}>A LITTLE PLAN</Text><Text numberOfLines={2} style={styles.noteText}>{destination.note}</Text></View>
        {destination.imageCredit ? <Text numberOfLines={1} style={styles.credit}>PHOTO · {destination.imageCredit}</Text> : null}
        <Pressable accessibilityRole="button" onPress={() => onExplore(destination)} style={styles.mapButton}><Text style={styles.mapText}>Find on map  ↗</Text></Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: palette.paper, borderColor: '#E7DCCB', borderWidth: 1, marginBottom: 12, padding: 7, width: '48%' },
  cardOffset: { marginTop: 13 },
  photoFrame: { backgroundColor: '#E8DDCC', padding: 3, position: 'relative' },
  image: { height: 126, width: '100%' },
  photoTag: { backgroundColor: 'rgba(255,252,244,0.94)', bottom: 7, left: 7, paddingHorizontal: 6, paddingVertical: 4, position: 'absolute' },
  photoTagText: { color: palette.walnut, fontSize: 6, fontWeight: '700', letterSpacing: 0.7 },
  saveButton: { alignItems: 'center', backgroundColor: palette.paper, borderRadius: 16, height: 29, justifyContent: 'center', position: 'absolute', right: 7, top: 7, width: 29 },
  saveText: { color: palette.cinnamon, fontSize: 16 },
  copy: { paddingHorizontal: 3, paddingTop: 9, paddingBottom: 3 },
  category: { color: palette.olive, fontSize: 6, fontWeight: '700', letterSpacing: 0.55, lineHeight: 10 },
  name: { color: palette.ink, fontFamily: 'Georgia', fontSize: 16, lineHeight: 19, marginTop: 5 },
  description: { color: palette.muted, fontSize: 9, lineHeight: 13, marginTop: 5, minHeight: 39 },
  note: { backgroundColor: '#F0E8D9', borderLeftColor: palette.cinnamon, borderLeftWidth: 2, marginTop: 8, paddingHorizontal: 7, paddingVertical: 6 },
  noteLabel: { color: palette.cinnamon, fontSize: 6, fontWeight: '700', letterSpacing: 0.7 },
  noteText: { color: palette.walnut, fontFamily: 'Georgia', fontSize: 9, fontStyle: 'italic', lineHeight: 12, marginTop: 3 },
  credit: { color: palette.muted, fontSize: 5, lineHeight: 8, marginTop: 6 },
  mapButton: { alignItems: 'center', backgroundColor: palette.walnut, marginTop: 8, paddingVertical: 8 },
  mapText: { color: palette.paper, fontSize: 8, fontWeight: '700' },
});

export default DestinationCard;
