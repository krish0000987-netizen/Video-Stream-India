import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '@/constants/colors';

export function TricolorBar() {
  return (
    <View style={styles.container}>
      <View style={[styles.bar, { backgroundColor: colors.saffron }]} />
      <View style={[styles.bar, { backgroundColor: colors.white }]} />
      <View style={[styles.bar, { backgroundColor: colors.green }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    height: 3,
  },
  bar: {
    flex: 1,
  },
});
