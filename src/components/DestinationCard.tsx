import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Destination } from '../data/destinations';
import DestinationImage from './DestinationImage';

const palette = {
  paper: '#FFFCF4',
  ink: '#3D2B20',
  walnut: '#65432F',
  cinnamon: '#A75D3E',
  olive: '#747858',
  muted: '#897660',
  rule: '#E5D8C5',
};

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
    <View style={[styles.card, index % 2 === 0 ? styles.tiltLeft : styles.tiltRight]}>
      {index === 0 && <View style={styles.tape} />}
      <View style={styles.photoFrame}>
        <DestinationImage label={destination.name} uri={destination.image} style={styles.image} />
        <View style={styles.photoLabel}><Text style={styles.photoLabelText}>BENGALURU  /  0{index + 1}</Text></View>
        {index === 0 && <View style={styles.postageSeal}><Text style={styles.sealStar}>✳</Text><Text style={styles.sealText}>LOCAL{ '\n' }FIND</Text></View>}
      </View>
      <View style={styles.copy}>
        <View style={styles.placeMeta}>
          <View style={styles.categoryTag}><Text style={styles.category}>{destination.category.toUpperCase()}</Text></View>
          <View style={styles.locationTag}><Text style={styles.area}>⌖  {destination.area}</Text></View>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={`Open details for ${destination.name}`} onPress={() => onOpenDetails(destination)}><Text style={styles.name}>{destination.name}  ↗</Text></Pressable>
        <Text style={styles.description}>{destination.description}</Text>
        <View style={styles.bottom}>
          <View style={styles.highlight}><Text style={styles.highlightLabel}>FIELD HIGHLIGHT</Text><Text numberOfLines={2} style={styles.note}>{destination.note}</Text></View>
          <View style={styles.actions}>
            <Pressable accessibilityRole="button" accessibilityLabel={saved ? 'Remove saved place' : 'Save place'} onPress={() => onToggleSaved(destination.id)} style={styles.saveButton}><Text style={styles.saveText}>{saved ? '♥' : '♡'}</Text></Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={`Explore ${destination.name} on map`} onPress={() => onExplore(destination)} style={styles.button}><Text style={styles.buttonText}>Map  ↗</Text></Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: palette.paper, borderColor: '#F7F0E3', borderWidth: 1, elevation: 2, marginHorizontal: 4, marginTop: 6, marginBottom: 8, padding: 9, shadowColor: '#5B412C', shadowOffset: { height: 2, width: 0 }, shadowOpacity: 0.12, shadowRadius: 5, width: 302 },
  tiltLeft: { transform: [{ rotate: '-0.6deg' }] },
  tiltRight: { transform: [{ rotate: '0.6deg' }] },
  tape: { alignSelf: 'center', backgroundColor: 'rgba(190,160,113,0.68)', height: 15, position: 'absolute', top: -4, transform: [{ rotate: '2deg' }], width: 62, zIndex: 2 },
  photoFrame: { borderColor: '#E9DDCB', borderWidth: 2, height: 206, overflow: 'hidden', position: 'relative', width: '100%' },
  image: { height: '100%', width: '100%' },
  photoLabel: { backgroundColor: 'rgba(255,252,244,0.92)', bottom: 8, left: 8, paddingHorizontal: 7, paddingVertical: 4, position: 'absolute' },
  photoLabelText: { color: palette.walnut, fontSize: 7, fontWeight: '700', letterSpacing: 1 },
  postageSeal: { alignItems: 'center', backgroundColor: 'rgba(255,252,244,0.9)', borderColor: 'rgba(101,67,47,0.72)', borderRadius: 25, borderWidth: 1, height: 49, justifyContent: 'center', position: 'absolute', right: 10, top: 10, transform: [{ rotate: '8deg' }], width: 49 },
  sealStar: { color: palette.cinnamon, fontSize: 11, lineHeight: 12 },
  sealText: { color: palette.walnut, fontSize: 5, fontWeight: '700', letterSpacing: 0.7, lineHeight: 7, textAlign: 'center' },
  copy: { paddingHorizontal: 5, paddingTop: 12, paddingBottom: 3 },
  placeMeta: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  categoryTag: { backgroundColor: '#E7E8DD', paddingHorizontal: 6, paddingVertical: 4 },
  category: { color: palette.olive, fontSize: 7, fontWeight: '700', letterSpacing: 0.8 },
  locationTag: { backgroundColor: '#F1E8D8', paddingHorizontal: 6, paddingVertical: 4 },
  area: { color: palette.walnut, fontFamily: 'Georgia', fontSize: 9, fontStyle: 'italic' },
  name: { color: palette.ink, fontFamily: 'Georgia', fontSize: 22, lineHeight: 27, marginTop: 6 },
  description: { color: palette.muted, fontSize: 11, lineHeight: 17, marginTop: 5, minHeight: 34 },
  bottom: { alignItems: 'center', borderTopColor: palette.rule, borderTopWidth: StyleSheet.hairlineWidth, flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, paddingTop: 9 },
  actions: { alignItems: 'center', flexDirection: 'row', gap: 6 },
  highlight: { flex: 1, marginRight: 5 },
  highlightLabel: { color: palette.cinnamon, fontSize: 6, fontWeight: '700', letterSpacing: 0.7 },
  note: { color: palette.walnut, fontFamily: 'Georgia', fontSize: 9, fontStyle: 'italic', lineHeight: 12, marginTop: 3 },
  saveButton: { alignItems: 'center', borderColor: palette.rule, borderWidth: 1, height: 30, justifyContent: 'center', width: 30 },
  saveText: { color: palette.cinnamon, fontSize: 16 },
  button: { backgroundColor: palette.walnut, borderRadius: 2, paddingHorizontal: 9, paddingVertical: 8 },
  buttonText: { color: palette.paper, fontSize: 9, fontWeight: '600' },
});

export default DestinationCard;
