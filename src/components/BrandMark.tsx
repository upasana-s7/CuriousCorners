import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../assets/theme';

function BrandMark() {
  return (
    <View style={styles.container}>
      <Text style={styles.letter}>C</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: colors.forest,
    borderRadius: 18,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  letter: {
    color: colors.background,
    fontFamily: 'Georgia',
    fontSize: 27,
    lineHeight: 30,
  },
});

export default BrandMark;
