import { useEffect, useState } from 'react';
import { Image, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors } from '../assets/theme';

type Props = { uri: string; label: string; style: StyleProp<ViewStyle> };

function DestinationImage({ uri, label, style }: Props) {
  const [failed, setFailed] = useState(false);

  useEffect(() => setFailed(false), [uri]);

  return (
    <View accessibilityLabel={label} style={[styles.frame, style]}>
      {failed ? (
        <View style={styles.fallback}>
          <View style={styles.sun} />
          <View style={styles.hillBack} />
          <View style={styles.hillFront} />
          <Text numberOfLines={1} style={styles.label}>{label}</Text>
        </View>
      ) : (
        <Image accessibilityLabel={label} onError={() => setFailed(true)} source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { backgroundColor: colors.line, overflow: 'hidden' },
  fallback: { backgroundColor: '#E5E2D6', flex: 1, justifyContent: 'flex-end', overflow: 'hidden', padding: 12 },
  sun: { backgroundColor: '#D8A887', borderRadius: 28, height: 56, position: 'absolute', right: '14%', top: '15%', width: 56 },
  hillBack: { backgroundColor: '#C6D0BD', borderTopLeftRadius: 110, borderTopRightRadius: 90, bottom: -35, height: '68%', left: '-18%', position: 'absolute', transform: [{ rotate: '-9deg' }], width: '88%' },
  hillFront: { backgroundColor: '#AAB9A4', borderTopLeftRadius: 100, borderTopRightRadius: 120, bottom: -48, height: '55%', position: 'absolute', right: '-20%', transform: [{ rotate: '12deg' }], width: '88%' },
  label: { color: colors.ink, fontSize: 9, fontWeight: '700', letterSpacing: 0.6, zIndex: 1 },
});

export default DestinationImage;
