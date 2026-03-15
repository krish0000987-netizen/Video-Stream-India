import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '@/constants/colors';
import { fonts } from '@/constants/typography';

interface AvatarProps {
  initials: string;
  size?: number;
  gradient?: 'saffron' | 'green' | 'navy';
}

const gradients = {
  saffron: [colors.saffron, colors.navy],
  green: [colors.saffron, colors.green],
  navy: [colors.navy, colors.saffron],
};

export function Avatar({ initials, size = 32, gradient = 'saffron' }: AvatarProps) {
  const g = gradients[gradient];
  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: g[0],
        },
      ]}
    >
      <Text style={[styles.text, { fontSize: size * 0.38 }]}>{initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontFamily: fonts.bold,
    color: colors.white,
  },
});
