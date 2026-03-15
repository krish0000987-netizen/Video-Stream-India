import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { colors } from '@/constants/colors';
import { fonts } from '@/constants/typography';
import { TricolorBar } from '@/components/layout/TricolorBar';

export default function MainLayout() {
  const isWeb = Platform.OS === 'web';

  return (
    <View style={styles.container}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.saffron,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarLabelStyle: {
            fontFamily: fonts.semiBold,
            fontSize: 9,
          },
          tabBarStyle: {
            backgroundColor: 'rgba(7,9,15,0.97)',
            borderTopWidth: 1,
            borderTopColor: colors.border,
            height: isWeb ? 84 : 80,
            paddingTop: 8,
            paddingBottom: isWeb ? 34 : 20,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="home" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="shorts"
          options={{
            title: 'Shorts',
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons name="play-box-outline" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="upload"
          options={{
            title: '',
            tabBarIcon: ({ focused }) => (
              <View style={styles.uploadBtn}>
                <Ionicons name="add" size={26} color={colors.white} />
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="library"
          options={{
            title: 'Library',
            tabBarIcon: ({ color, size }) => (
              <Feather name="folder" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="person" size={size} color={color} />
            ),
          }}
        />
      </Tabs>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
  uploadBtn: {
    width: 44,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.saffron,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
});
