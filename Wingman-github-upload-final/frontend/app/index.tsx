import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { api } from '../src/api';
import { colors } from '../src/theme';

export default function Index() {
  useEffect(() => {
    (async () => {
      try {
        const p = await api.getProfile();
        if (p && p.name) {
          router.replace('/(tabs)');
        } else {
          router.replace('/onboarding');
        }
      } catch {
        router.replace('/onboarding');
      }
    })();
  }, []);
  return (
    <View style={styles.c}>
      <ActivityIndicator color={colors.primary} size="large" />
    </View>
  );
}
const styles = StyleSheet.create({ c: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg } });
