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
          <Text style={styles.mark}>PHOTO NOTE</Text>
          <Text numberOfLines={2} style={styles.label}>{label}</Text>
          <Text style={styles.hint}>Image unavailable</Text>
        </View>
      ) : (
        <Image accessibilityLabel={`Photograph of ${label}`} onError={() => setFailed(true)} source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { backgroundColor: colors.line, overflow: 'hidden' },
  fallback: { alignItems: 'center', backgroundColor: '#F0E8D9', borderColor: '#D8C9B4', borderStyle: 'dashed', borderWidth: 1, flex: 1, justifyContent: 'center', padding: 9 },
  mark: { color: '#A75D3E', fontSize: 7, fontWeight: '700', letterSpacing: 1.2 },
  label: { color: '#3D2B20', fontFamily: 'Georgia', fontSize: 12, marginTop: 7, textAlign: 'center' },
  hint: { color: '#897660', fontSize: 7, marginTop: 5 },
});

export default DestinationImage;
