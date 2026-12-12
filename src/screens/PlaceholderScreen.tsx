import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../assets/theme';

type Kind = 'Quests' | 'Saved' | 'Profile';
const content: Record<Kind, { eyebrow: string; title: string; description: string; mark: string; note: string }> = {
  Quests: { eyebrow: 'A REASON TO ROAM', title: 'Little missions.\nNew perspectives.', description: 'Follow a trail through the city, notice the details, and make an ordinary afternoon memorable.', mark: '↗', note: 'CITY QUESTS ARE ON THEIR WAY' },
  Saved: { eyebrow: 'KEEP THE GOOD ONES CLOSE', title: 'Your someday\nstarts here.', description: 'Save the places that catch your eye and bring them along for your next wander.', mark: '♡', note: 'YOUR COLLECTION WILL LIVE HERE' },
  Profile: { eyebrow: 'YOUR CITY, YOUR WAY', title: 'A curious local\nin the making.', description: 'Your discoveries, favourite corners and future city notes—all in one place.', mark: 'CC', note: 'YOUR PROFILE IS COMING SOON' },
};

function PlaceholderScreen({ kind }: { kind: Kind }) {
  const item = content[kind];
  return <SafeAreaView style={styles.safe}><View style={styles.content}>
    <Text style={styles.eyebrow}>{item.eyebrow}</Text>
    <Text style={styles.title}>{item.title}</Text>
    <Text style={styles.description}>{item.description}</Text>
    <View style={styles.art}><View style={styles.ring}><Text style={styles.mark}>{item.mark}</Text></View><View style={styles.artLine} /><Text style={styles.cityLabel}>BENGALURU · EST. TODAY</Text></View>
    <View style={styles.footer}><Text style={styles.footerText}>{item.note}</Text><View style={styles.footerRule} /></View>
  </View></SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { backgroundColor: colors.background, flex: 1 },
  content: { flex: 1, justifyContent: 'center', paddingHorizontal: spacing.screen, paddingTop: 18 },
  eyebrow: { color: colors.accent, fontSize: 9, fontWeight: '700', letterSpacing: 1.7 },
  title: { color: colors.ink, fontFamily: 'Georgia', fontSize: 39, lineHeight: 44, marginTop: 14 },
  description: { color: colors.muted, fontSize: 14, lineHeight: 22, marginTop: 14, maxWidth: 315 },
  art: { alignItems: 'center', backgroundColor: '#E9E5D9', height: 255, justifyContent: 'center', marginTop: 34, overflow: 'hidden' },
  ring: { alignItems: 'center', borderColor: '#C9C6B8', borderRadius: 100, borderWidth: 1, height: 145, justifyContent: 'center', width: 145 },
  mark: { color: colors.forest, fontFamily: 'Georgia', fontSize: 54 },
  artLine: { backgroundColor: colors.accent, height: 1, left: '15%', position: 'absolute', top: '51%', transform: [{ rotate: '-28deg' }], width: '70%' },
  cityLabel: { bottom: 15, color: colors.muted, fontSize: 8, letterSpacing: 1.3, position: 'absolute' },
  footer: { marginTop: 24 },
  footerText: { color: colors.forest, fontSize: 9, fontWeight: '700', letterSpacing: 1.2 },
  footerRule: { backgroundColor: colors.line, height: 1, marginTop: 12, width: '100%' },
});

export default PlaceholderScreen;
