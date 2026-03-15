import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '@/constants/colors';
import { fonts } from '@/constants/typography';

interface BadgeProps {
  text: string;
  variant?: 'live' | 'duration' | 'new';
}

export function Badge({ text, variant = 'duration' }: BadgeProps) {
  return (
    <View style={[styles.container, styles[variant]]}>
      <Text style={[styles.text, variant === 'live' && styles.liveText]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  text: {
    fontFamily: fonts.semiBold,
    fontSize: 10,
    color: colors.white,
  },
  liveText: {
    letterSpacing: 0.8,
  },
  live: {
    backgroundColor: colors.live,
  },
  duration: {
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  new: {
    backgroundColor: colors.saffron,
  },
});
