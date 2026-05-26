import { useCallback, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, space, radius, typo, shadow, gradients } from '../../src/theme';
import { api } from '../../src/api';

export default function Profile() {
  const [profile, setProfile] = useState<any>(null);
  const [emergency, setEmergency] = useState<any>(null);

  useFocusEffect(useCallback(() => {
    api.getProfile().then(setProfile).catch(() => {});
    api.emergency().then(setEmergency).catch(() => {});
  }, []));

  const reset = () => {
    Alert.alert('Reset profile?', 'This clears local data and restarts onboarding.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: async () => { await AsyncStorage.clear(); router.replace('/onboarding'); } },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={typo.eyebrow}>The traveller</Text>
        <Text style={[typo.h1, { marginTop: 4 }]}>You</Text>

        {/* Ticket-stub style profile card */}
        <View style={[styles.ticket, shadow.lift]}>
          <LinearGradient colors={gradients.sunset} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.ticketTop}>
            <Text style={{ color: '#1A0F0A', fontSize: 10, fontWeight: '800', letterSpacing: 2 }}>WINGMAN · PASSPORT</Text>
            <Text style={[typo.h1, { color: '#1A0F0A', marginTop: 6 }]}>{profile?.name || '—'}</Text>
            <Text style={{ color: '#1A0F0A', opacity: 0.7, marginTop: 2 }}>{profile?.age ? `${profile.age} yrs · ${profile.travel_style}` : ''}</Text>
            <Text style={{ color: '#1A0F0A', opacity: 0.7, marginTop: 2 }}>{profile?.travel_with ? `usually with ${profile.travel_with.toLowerCase()}` : ''}</Text>
          </LinearGradient>
          <View style={styles.perforation}>
            {Array.from({ length: 20 }).map((_, i) => <View key={i} style={styles.perfDot} />)}
          </View>
          <View style={styles.ticketBottom}>
            <Text style={typo.caption}>Stamped interests</Text>
            <View style={styles.chipWrap}>
              {(profile?.interests || []).map((i: string) => (
                <View key={i} style={styles.stamp}>
                  <Text style={styles.stampText}>{i}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Emergency card */}
        <View style={[styles.card, { borderColor: 'rgba(255,122,92,0.4)' }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, marginBottom: space.sm }}>
            <Feather name="alert-circle" size={18} color={colors.primary} />
            <Text style={typo.h4}>Emergency · India</Text>
          </View>
          {emergency && (
            <View style={{ gap: 6 }}>
              <Row label="Police" value={emergency.police} />
              <Row label="Ambulance" value={emergency.ambulance} />
              <Row label="Women helpline" value={emergency.women} />
              <Row label="Tourist help" value={emergency.tourist} />
            </View>
          )}
        </View>

        <View style={styles.card}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            <Feather name="cloud-off" size={18} color={colors.sage} />
            <Text style={typo.h4}>Offline first</Text>
          </View>
          <Text style={[typo.bodyMuted, { marginTop: 6 }]}>Your trips are auto-saved locally — works in tunnels, planes, basements.</Text>
        </View>

        <TouchableOpacity testID="profile-reset-btn" style={styles.resetBtn} onPress={reset}>
          <Feather name="log-out" size={18} color={colors.error} />
          <Text style={{ color: colors.error, fontWeight: '700' }}>Reset profile</Text>
        </TouchableOpacity>

        <Text style={[typo.caption, { textAlign: 'center', marginTop: space.lg }]}>WINGMAN AI · v0.1 · MVP</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const Row = ({ label, value }: { label: string; value: string }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: colors.border }}>
    <Text style={typo.bodyMuted}>{label}</Text>
    <Text style={[typo.h4, { color: colors.primary, fontFamily: typo.h2.fontFamily }]}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: space.lg, gap: space.md, paddingBottom: space.xxl },
  ticket: { borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.surface, marginTop: space.md },
  ticketTop: { padding: space.lg },
  perforation: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 6, backgroundColor: colors.bg, height: 12, alignItems: 'center' },
  perfDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.bgSoft },
  ticketBottom: { padding: space.lg, paddingTop: space.md, backgroundColor: colors.surface },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: space.sm },
  stamp: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6, borderWidth: 1.5, borderColor: colors.primary, backgroundColor: 'transparent' },
  stampText: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1.5, textTransform: 'uppercase' },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: space.lg, borderWidth: 1, borderColor: colors.border, ...shadow.card },
  resetBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, padding: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: 'rgba(233,117,98,0.4)' },
});
