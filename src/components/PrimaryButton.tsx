import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '../assets/theme';

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
};

function PrimaryButton({ label, onPress }: PrimaryButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Text style={styles.label}>{label}</Text>
      <Text accessibilityElementsHidden style={styles.arrow}>
        →
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: colors.forest,
    borderRadius: 18,
    flexDirection: 'row',
    height: 60,
    justifyContent: 'center',
    marginTop: 26,
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.99 }],
  },
  label: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  arrow: {
    color: colors.surface,
    fontSize: 19,
    marginLeft: 12,
  },
});

export default PrimaryButton;
