import { useCallback, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ImageBackground, ActivityIndicator, Alert, Modal, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, space, radius, typo, shadow, gradients } from '../../../src/theme';
import { api } from '../../../src/api';

type Mode = 'cab' | 'public' | 'walk';

export default function TripDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [trip, setTrip] = useState<any>(null);
  const [dayIdx, setDayIdx] = useState(0);
  const [mode, setMode] = useState<Mode>('public');
  const [tab, setTab] = useState<'plan' | 'group' | 'split' | 'today'>('plan');
  const [loading, setLoading] = useState(true);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [customName, setCustomName] = useState('');
  const [balances, setBalances] = useState<any>(null);
  const [expDesc, setExpDesc] = useState('');
  const [expAmt, setExpAmt] = useState('');
  const [expPayer, setExpPayer] = useState('You');
  const [members, setMembers] = useState<string[]>(['You']);
  const [newMember, setNewMember] = useState('');

  const load = useCallback(async () => {
    if (!id) return;
    try {
      const t = await api.getTrip(id as string);
      setTrip(t);
      if (t.group_members && t.group_members.length) {
        setMembers(Array.from(new Set(['You', ...t.group_members])));
      }
      if (t.destination_id) {
        const s = await api.getSuggestions(t.destination_id);
        setSuggestions(s);
      }
      try { setBalances(await api.getBalances(t.id)); } catch {}
    } catch (e: any) {
      Alert.alert('Could not load', e.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  if (loading || !trip) {
    return <View style={styles.center}><ActivityIndicator color={colors.primary} size="large" /></View>;
  }

  const day = trip.days[dayIdx] || { day: 1, places: [] };
  const costKey = `cost_${mode}` as const;
  const dayCost = (day.places || []).reduce((s: number, p: any) => s + (p[costKey] || 0), 0);
  const tripCost = (trip.days || []).reduce((s: number, d: any) => s + (d.places || []).reduce((a: number, p: any) => a + (p[costKey] || 0), 0), 0);

  const vote = async (placeId: string, dir: 'up' | 'down') => {
    try {
      const res = await api.vote(trip.id, placeId, dir);
      setTrip({ ...trip, votes: res.votes });
    } catch {}
  };
  const remove = async (placeId: string) => {
    try { const t = await api.removePlace(trip.id, day.day, placeId); setTrip(t); } catch {}
  };
  const move = async (placeId: string, delta: -1 | 1) => {
    const ids = day.places.map((p: any) => p.id);
    const idx = ids.indexOf(placeId);
    const target = idx + delta;
    if (target < 0 || target >= ids.length) return;
    [ids[idx], ids[target]] = [ids[target], ids[idx]];
    try { const t = await api.reorderPlaces(trip.id, day.day, ids); setTrip(t); } catch {}
  };
  const addSuggestion = async (place: any) => {
    try { const t = await api.addPlace(trip.id, day.day, place); setTrip(t); } catch {}
  };
  const addCustom = async () => {
    if (!customName.trim()) return;
    try {
      const t = await api.addPlace(trip.id, day.day, { id: '', name: customName.trim(), category: 'custom', tags: [], popularity: 60, time_spent_hr: 1.5, best_time: 'Anytime', real_pop: false, cost_cab: 200, cost_public: 50, cost_walk: 0, description: 'Added by you' });
      setTrip(t);
      setCustomName('');
      setShowAdd(false);
    } catch {}
  };
  const toggleInTrip = async () => {
    try {
      if (trip.in_trip_mode) { await api.stopTrip(trip.id); setTrip({ ...trip, in_trip_mode: false }); }
      else { await api.startTrip(trip.id); setTrip({ ...trip, in_trip_mode: true }); setTab('today'); }
    } catch {}
  };

  const refreshBalances = async () => { try { setBalances(await api.getBalances(trip.id)); } catch {} };
  const addExpense = async () => {
    const amt = parseFloat(expAmt);
    if (!expDesc.trim() || !amt || amt <= 0) return;
    try {
      const t = await api.addExpense(trip.id, { description: expDesc.trim(), amount: amt, paid_by: expPayer, participants: members });
      setTrip(t); setExpDesc(''); setExpAmt(''); await refreshBalances();
    } catch {}
  };
  const removeExpense = async (eid: string) => {
    try { const t = await api.deleteExpense(trip.id, eid); setTrip(t); await refreshBalances(); } catch {}
  };
  const addMember = () => {
    const n = newMember.trim();
    if (n && !members.includes(n)) { setMembers([...members, n]); setNewMember(''); }
  };

  return (
    <View style={styles.safe}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} stickyHeaderIndices={[1]}>
        {/* Hero */}
        <ImageBackground source={{ uri: trip.destination_image }} style={styles.hero}>
          <LinearGradient colors={['rgba(14,11,8,0.25)', 'rgba(14,11,8,0.95)']} style={StyleSheet.absoluteFill} />
          <SafeAreaView edges={['top']} style={{ flex: 1, justifyContent: 'space-between', padding: space.lg }}>
            <TouchableOpacity testID="trip-back-btn" onPress={() => router.back()} style={styles.heroBack}>
              <Feather name="arrow-left" size={20} color={colors.textPrimary} />
            </TouchableOpacity>
            <View>
              <Text style={typo.eyebrow}>{trip.num_days} days {trip.start_date ? `· ${trip.start_date}` : '· unscheduled'}</Text>
              <Text style={[typo.display, { color: '#fff', marginTop: 4 }]}>{trip.destination_name}</Text>
            </View>
          </SafeAreaView>
        </ImageBackground>

        {/* Sticky tabs */}
        <View style={styles.tabs}>
          {(['plan', 'group', 'split', 'today'] as const).map((k) => (
            <TouchableOpacity key={k} testID={`tab-${k}`} onPress={() => setTab(k)} style={[styles.tabBtn, tab === k && styles.tabBtnActive]}>
              <Text style={[styles.tabText, tab === k && { color: colors.primary }]}>{k === 'plan' ? 'Plan' : k === 'group' ? 'Group' : k === 'split' ? 'Split' : 'Today'}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {tab !== 'today' && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dayPills}>
            {trip.days.map((d: any, i: number) => (
              <TouchableOpacity key={d.day} testID={`day-pill-${d.day}`} onPress={() => setDayIdx(i)} style={[styles.pill, dayIdx === i && styles.pillActive]}>
                <Text style={[styles.pillNumber, dayIdx === i && { color: colors.bg }]}>{String(d.day).padStart(2, '0')}</Text>
                <Text style={[styles.pillLabel, dayIdx === i && { color: colors.bg }]}>DAY</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {tab === 'plan' && (
          <View style={styles.costBar}>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {(['walk', 'public', 'cab'] as Mode[]).map((m) => (
                <TouchableOpacity key={m} testID={`mode-${m}`} onPress={() => setMode(m)} style={[styles.modeBtn, mode === m && styles.modeBtnActive]}>
                  <Feather name={m === 'walk' ? 'navigation' : m === 'public' ? 'truck' : 'navigation-2'} size={13} color={mode === m ? colors.bg : colors.textSecondary} />
                  <Text style={[styles.modeText, mode === m && { color: colors.bg }]}>{m}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={typo.caption}>Today</Text>
              <Text style={{ ...typo.h3, color: colors.primary }}>₹{dayCost}</Text>
            </View>
          </View>
        )}

        {tab === 'plan' && (
          <View style={{ padding: space.lg, paddingTop: space.md }}>
            {day.places.length === 0 && (
              <Text style={typo.bodyMuted}>No stops yet. Add one below.</Text>
            )}
            {day.places.map((p: any, i: number) => (
              <View key={p.id} testID={`place-card-${p.id}`} style={[styles.placeCard, shadow.card]}>
                <View style={styles.placeIndex}>
                  <Text style={styles.placeIndexText}>{String(i + 1).padStart(2, '0')}</Text>
                </View>
                <View style={{ flex: 1, paddingLeft: space.md }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <View style={{ flex: 1 }}>
                      <Text style={typo.h4}>{p.name}</Text>
                      <Text style={typo.small}>{p.category} · {p.time_spent_hr}h · {p.best_time.toLowerCase()}</Text>
                    </View>
                    <Text style={{ ...typo.h3, color: colors.accent, fontSize: 18 }}>₹{p[costKey]}</Text>
                  </View>
                  <Text style={[typo.small, { marginTop: 8, color: colors.textSecondary }]}>{p.description}</Text>
                  <View style={styles.badgeRow}>
                    {p.real_pop && (
                      <View style={[styles.badge, styles.realBadge]}>
                        <View style={styles.realDot} />
                        <Text style={styles.realBadgeText}>People actually go here</Text>
                      </View>
                    )}
                    <View style={styles.badgeMuted}>
                      <Feather name="trending-up" size={10} color={colors.accent} />
                      <Text style={styles.badgeMutedText}>{p.popularity}%</Text>
                    </View>
                  </View>
                  <View style={styles.actionRow}>
                    <TouchableOpacity testID={`move-up-${p.id}`} onPress={() => move(p.id, -1)} disabled={i === 0} style={[styles.iconBtn, i === 0 && { opacity: 0.3 }]}>
                      <Feather name="arrow-up" size={14} color={colors.textPrimary} />
                    </TouchableOpacity>
                    <TouchableOpacity testID={`move-down-${p.id}`} onPress={() => move(p.id, 1)} disabled={i === day.places.length - 1} style={[styles.iconBtn, i === day.places.length - 1 && { opacity: 0.3 }]}>
                      <Feather name="arrow-down" size={14} color={colors.textPrimary} />
                    </TouchableOpacity>
                    <View style={{ flex: 1 }} />
                    <TouchableOpacity testID={`remove-${p.id}`} onPress={() => remove(p.id)} style={[styles.iconBtn, { backgroundColor: 'rgba(233,117,98,0.15)' }]}>
                      <Feather name="trash-2" size={14} color={colors.error} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))}
            <TouchableOpacity testID="add-place-btn" onPress={() => setShowAdd(true)} style={styles.addBtn}>
              <Feather name="plus" size={18} color={colors.primary} />
              <Text style={{ color: colors.primary, fontWeight: '700' }}>Add place to Day {day.day}</Text>
            </TouchableOpacity>

            <Text style={[typo.eyebrow, { marginTop: space.xl }]}>You might like</Text>
            {suggestions.filter((s) => !day.places.find((p: any) => p.id === s.id)).slice(0, 3).map((s) => (
              <TouchableOpacity key={s.id} testID={`suggest-${s.id}`} onPress={() => addSuggestion(s)} style={styles.suggestCard}>
                <View style={{ flex: 1 }}>
                  <Text style={typo.h4}>{s.name}</Text>
                  <Text style={typo.small}>{s.popularity}% popular · ₹{s[costKey]}</Text>
                </View>
                <Feather name="plus" size={20} color={colors.primary} />
              </TouchableOpacity>
            ))}

            <View style={[styles.tripTotalCard, shadow.lift]}>
              <LinearGradient colors={['#231D17', '#1A1612']} style={styles.totalInner}>
                <View style={{ flex: 1 }}>
                  <Text style={typo.eyebrow}>Total trip · {mode}</Text>
                  <Text style={[typo.display, { fontSize: 38, marginTop: 4 }]}>₹{tripCost.toLocaleString('en-IN')}</Text>
                  <Text style={typo.small}>≈ ₹{Math.round(tripCost / trip.num_days).toLocaleString('en-IN')}/day · split easy</Text>
                </View>
                <Feather name="trending-up" size={32} color={colors.accent} />
              </LinearGradient>
            </View>
          </View>
        )}

        {tab === 'group' && (
          <View style={{ padding: space.lg }}>
            <View style={styles.groupBanner}>
              <Feather name="users" size={20} color={colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={typo.h4}>Group vote</Text>
                <Text style={typo.small}>Tap 👍 / 👎 on every spot — top picks float up.</Text>
              </View>
              <TouchableOpacity testID="invite-btn" style={styles.inviteBtn}>
                <Feather name="link" size={13} color={colors.bg} />
                <Text style={{ color: colors.bg, fontWeight: '800', fontSize: 12, letterSpacing: 0.5 }}>INVITE</Text>
              </TouchableOpacity>
            </View>
            {trip.days.flatMap((d: any) => d.places).map((p: any) => {
              const v = trip.votes?.[p.id] || { up: 0, down: 0 };
              return (
                <View key={p.id} style={styles.groupCard}>
                  <View style={{ flex: 1 }}>
                    <Text style={typo.h4}>{p.name}</Text>
                    <Text style={typo.small}>{v.up} up · {v.down} down</Text>
                  </View>
                  <TouchableOpacity testID={`vote-up-${p.id}`} onPress={() => vote(p.id, 'up')} style={[styles.voteBtn, { borderColor: colors.sage }]}>
                    <Feather name="thumbs-up" size={15} color={colors.sage} />
                  </TouchableOpacity>
                  <TouchableOpacity testID={`vote-down-${p.id}`} onPress={() => vote(p.id, 'down')} style={[styles.voteBtn, { borderColor: colors.error }]}>
                    <Feather name="thumbs-down" size={15} color={colors.error} />
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}

        {tab === 'split' && (
          <View style={{ padding: space.lg }}>
            {/* Summary card */}
            <View style={[styles.tripTotalCard, shadow.lift]}>
              <LinearGradient colors={['#231D17', '#1A1612']} style={styles.totalInner}>
                <View style={{ flex: 1 }}>
                  <Text style={typo.eyebrow}>Group spent · {trip.expenses?.length || 0} tx</Text>
                  <Text style={[typo.display, { fontSize: 36, marginTop: 4 }]}>₹{(balances?.total ?? 0).toLocaleString('en-IN')}</Text>
                  <Text style={typo.small}>{members.length} people on this trip</Text>
                </View>
                <Feather name="pie-chart" size={32} color={colors.accent} />
              </LinearGradient>
            </View>

            {/* Members manager */}
            <Text style={[typo.eyebrow, { marginTop: space.lg }]}>Who's in the group</Text>
            <View style={styles.chipWrap2}>
              {members.map((m) => (
                <View key={m} style={styles.memberChip}>
                  <Text style={styles.memberChipText}>{m}</Text>
                  {m !== 'You' && (
                    <TouchableOpacity onPress={() => setMembers(members.filter((x) => x !== m))} style={{ marginLeft: 6 }}>
                      <Feather name="x" size={12} color={colors.textSecondary} />
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </View>
            <View style={{ flexDirection: 'row', gap: space.sm, marginTop: space.sm }}>
              <TextInput testID="member-name-input" value={newMember} onChangeText={setNewMember} placeholder="Add a friend" placeholderTextColor={colors.textTertiary} style={[styles.input, { flex: 1, marginTop: 0 }]} />
              <TouchableOpacity testID="add-member-btn" onPress={addMember} style={styles.smallBtn}>
                <Feather name="user-plus" size={16} color={colors.primary} />
              </TouchableOpacity>
            </View>

            {/* Add expense */}
            <Text style={[typo.eyebrow, { marginTop: space.lg }]}>Add expense</Text>
            <TextInput testID="exp-desc-input" value={expDesc} onChangeText={setExpDesc} placeholder="e.g. Dinner at shack" placeholderTextColor={colors.textTertiary} style={styles.input} />
            <View style={{ flexDirection: 'row', gap: space.sm, marginTop: space.sm }}>
              <TextInput testID="exp-amt-input" value={expAmt} onChangeText={setExpAmt} keyboardType="numeric" placeholder="₹ amount" placeholderTextColor={colors.textTertiary} style={[styles.input, { flex: 1, marginTop: 0 }]} />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, alignItems: 'center' }}>
                {members.map((m) => (
                  <TouchableOpacity key={m} testID={`payer-${m}`} onPress={() => setExpPayer(m)} style={[styles.payerChip, expPayer === m && styles.payerChipActive]}>
                    <Text style={[styles.payerChipText, expPayer === m && { color: colors.bg }]}>{m === 'You' ? 'You' : m}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
            <TouchableOpacity testID="add-expense-btn" onPress={addExpense} activeOpacity={0.85} style={{ marginTop: space.md, borderRadius: radius.md, overflow: 'hidden' }}>
              <LinearGradient colors={gradients.sunset} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.modalBtnInner, { height: 50 }]}>
                <Text style={{ color: '#1A0F0A', fontWeight: '800' }}>Add expense</Text>
              </LinearGradient>
            </TouchableOpacity>

            {/* Settlements */}
            {!!balances?.settlements?.length && (
              <>
                <Text style={[typo.eyebrow, { marginTop: space.xl }]}>Settle up</Text>
                <View style={[styles.card, { marginTop: space.sm, padding: 0, overflow: 'hidden' }]}>
                  {balances.settlements.map((s: any, i: number) => (
                    <View key={i} style={[styles.settleRow, i < balances.settlements.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
                      <View style={styles.settleDot}><Text style={{ color: colors.bg, fontWeight: '800', fontSize: 11 }}>{s.from[0]?.toUpperCase()}</Text></View>
                      <Text style={typo.body}><Text style={{ fontWeight: '700' }}>{s.from}</Text> owes <Text style={{ fontWeight: '700' }}>{s.to}</Text></Text>
                      <View style={{ flex: 1 }} />
                      <Text style={[typo.h4, { color: colors.primary, fontFamily: typo.h2.fontFamily }]}>₹{s.amount.toLocaleString('en-IN')}</Text>
                    </View>
                  ))}
                </View>
              </>
            )}

            {/* Expense ledger */}
            <Text style={[typo.eyebrow, { marginTop: space.xl }]}>Ledger</Text>
            {(trip.expenses?.length ?? 0) === 0 ? (
              <Text style={[typo.bodyMuted, { marginTop: space.sm }]}>No expenses yet. Log your first split above.</Text>
            ) : (
              [...(trip.expenses || [])].reverse().map((e: any) => (
                <View key={e.id} style={[styles.placeCard, { marginTop: space.sm, marginBottom: 0 }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={typo.h4}>{e.description}</Text>
                    <Text style={typo.small}>{e.paid_by} paid · split {e.participants.length} ways</Text>
                  </View>
                  <Text style={{ ...typo.h3, color: colors.accent, fontSize: 18, marginRight: space.sm }}>₹{e.amount}</Text>
                  <TouchableOpacity testID={`del-exp-${e.id}`} onPress={() => removeExpense(e.id)} style={[styles.iconBtn, { backgroundColor: 'rgba(233,117,98,0.15)' }]}>
                    <Feather name="trash-2" size={14} color={colors.error} />
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        )}

        {tab === 'today' && (
          <View style={{ padding: space.lg }}>
            <View style={[styles.todayBanner, shadow.lift]}>
              <LinearGradient colors={gradients.sunset} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.todayInner}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: '#1A0F0A', fontSize: 10, fontWeight: '800', letterSpacing: 2 }}>
                    {trip.in_trip_mode ? '● LIVE · IN-TRIP MODE' : 'PREVIEW'}
                  </Text>
                  <Text style={[typo.h2, { color: '#1A0F0A', marginTop: 4 }]}>Today's plan</Text>
                </View>
                <TouchableOpacity testID="toggle-trip-btn" onPress={toggleInTrip} style={[styles.startBtn, trip.in_trip_mode && { backgroundColor: '#1A0F0A' }]}>
                  <Text style={{ color: trip.in_trip_mode ? '#fff' : '#1A0F0A', fontWeight: '800', fontSize: 12, letterSpacing: 0.8 }}>{trip.in_trip_mode ? 'END TRIP' : 'START TRIP'}</Text>
                </TouchableOpacity>
              </LinearGradient>
            </View>

            <View style={styles.timeline}>
              {(trip.days[0]?.places || []).map((p: any, i: number) => (
                <View key={p.id} style={styles.timelineItem}>
                  <View style={styles.timeCol}>
                    <Text style={[typo.eyebrow, { fontSize: 10 }]}>{['09:00', '12:00', '15:00', '18:00', '21:00'][i] || '—'}</Text>
                    <View style={[styles.dot, i === 0 && trip.in_trip_mode && { backgroundColor: colors.primary, transform: [{ scale: 1.2 }] }]} />
                    {i < (trip.days[0]?.places.length - 1) && <View style={styles.line} />}
                  </View>
                  <View style={[styles.timeBody, shadow.card]}>
                    <Text style={typo.h4}>{p.name}</Text>
                    <Text style={typo.small}>{p.time_spent_hr}h · best at {p.best_time.toLowerCase()}</Text>
                    <TouchableOpacity testID={`audio-${p.id}`} style={styles.audioBtn}>
                      <Feather name="headphones" size={13} color={colors.primary} />
                      <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 0.5 }}>AUDIO STORY</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
            <View style={styles.freeTimeCard}>
              <Feather name="clock" size={18} color={colors.accent} />
              <View style={{ flex: 1 }}>
                <Text style={[typo.eyebrow, { color: colors.accent }]}>Free 2 hours?</Text>
                <Text style={[typo.h4, { marginTop: 4 }]}>Sneak in a chai stop</Text>
                <Text style={[typo.small, { marginTop: 2 }]}>Local café 5 min away — perfect before sunset.</Text>
              </View>
            </View>

            {/* Hands-free CTA */}
            <TouchableOpacity
              testID="handsfree-btn"
              activeOpacity={0.85}
              onPress={() => router.push(`/trip/${trip.id}/handsfree` as any)}
              style={{ marginTop: space.lg, borderRadius: radius.lg, overflow: 'hidden' }}
            >
              <LinearGradient colors={['#1A1612', '#231D17']} style={styles.handsfreeCta}>
                <View style={styles.handsfreeIcon}>
                  <Feather name="headphones" size={26} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={typo.eyebrow}>Hands-free</Text>
                  <Text style={[typo.h3, { marginTop: 2 }]}>Walking-tour mode</Text>
                  <Text style={typo.small}>Phone stays in pocket. Stories play themselves.</Text>
                </View>
                <Feather name="arrow-right" size={22} color={colors.primary} />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      <Modal transparent visible={showAdd} animationType="slide" onRequestClose={() => setShowAdd(false)}>
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <View style={styles.modalHandle} />
            <Text style={typo.h3}>Add a place</Text>
            <TextInput testID="custom-place-input" style={styles.input} placeholder="e.g. Sunset Café" placeholderTextColor={colors.textTertiary} value={customName} onChangeText={setCustomName} />
            <View style={{ flexDirection: 'row', gap: space.sm, marginTop: space.md }}>
              <TouchableOpacity testID="cancel-add-btn" onPress={() => setShowAdd(false)} style={[styles.modalBtn, { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }]}>
                <Text style={{ fontWeight: '700', color: colors.textPrimary }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity testID="confirm-add-btn" onPress={addCustom} style={{ flex: 1, borderRadius: radius.md, overflow: 'hidden' }}>
                <LinearGradient colors={gradients.sunset} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.modalBtnInner}>
                  <Text style={{ color: '#1A0F0A', fontWeight: '800' }}>Add place</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  hero: { width: '100%', height: 320 },
  heroBack: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(245,233,211,0.15)', alignItems: 'center', justifyContent: 'center' },
  tabs: { flexDirection: 'row', backgroundColor: colors.bg, borderBottomWidth: 1, borderBottomColor: colors.border },
  tabBtn: { flex: 1, paddingVertical: 16, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabBtnActive: { borderBottomColor: colors.primary },
  tabText: { fontSize: 13, fontWeight: '700', color: colors.textSecondary, letterSpacing: 1, textTransform: 'uppercase' },
  dayPills: { paddingHorizontal: space.lg, paddingTop: space.md, gap: 10 },
  pill: { width: 60, height: 64, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, gap: 2 },
  pillActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  pillNumber: { fontFamily: typo.h2.fontFamily, fontSize: 22, color: colors.textPrimary, fontWeight: '700' },
  pillLabel: { fontSize: 8, color: colors.textSecondary, fontWeight: '800', letterSpacing: 1.2 },
  costBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: space.lg, paddingTop: space.md, paddingBottom: 4 },
  modeBtn: { flexDirection: 'row', gap: 5, alignItems: 'center', paddingHorizontal: 12, height: 32, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  modeBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  modeText: { fontSize: 11, fontWeight: '800', color: colors.textSecondary, letterSpacing: 1, textTransform: 'uppercase' },
  placeCard: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.lg, padding: space.md, borderWidth: 1, borderColor: colors.border, marginBottom: space.md },
  placeIndex: { width: 32, alignItems: 'center' },
  placeIndexText: { fontFamily: typo.h2.fontFamily, fontSize: 24, color: colors.primary, fontWeight: '700' },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: space.sm },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.pill },
  realBadge: { backgroundColor: 'rgba(156,175,122,0.18)', borderWidth: 1, borderColor: 'rgba(156,175,122,0.5)' },
  realDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.sage },
  realBadgeText: { color: colors.sage, fontSize: 10, fontWeight: '800', letterSpacing: 0.4 },
  badgeMuted: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.pill, backgroundColor: 'rgba(244,184,96,0.15)', borderWidth: 1, borderColor: 'rgba(244,184,96,0.3)' },
  badgeMutedText: { color: colors.accent, fontSize: 10, fontWeight: '800' },
  actionRow: { flexDirection: 'row', gap: 6, marginTop: space.md },
  iconBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  addBtn: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.primary, borderRadius: radius.md, height: 50, borderStyle: 'dashed', backgroundColor: 'rgba(255,122,92,0.06)' },
  suggestCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.md, padding: space.md, marginTop: space.sm, borderWidth: 1, borderColor: colors.border },
  tripTotalCard: { borderRadius: radius.lg, overflow: 'hidden', marginTop: space.xl, borderWidth: 1, borderColor: colors.borderStrong },
  totalInner: { flexDirection: 'row', alignItems: 'center', padding: space.lg, gap: space.md },
  groupBanner: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: colors.surface, padding: space.md, borderRadius: radius.md, marginBottom: space.md, borderWidth: 1, borderColor: colors.border },
  inviteBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, height: 34, borderRadius: 17, backgroundColor: colors.primary },
  groupCard: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.surface, padding: space.md, borderRadius: radius.md, marginBottom: space.sm, borderWidth: 1, borderColor: colors.border },
  voteBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  todayBanner: { borderRadius: radius.lg, overflow: 'hidden', marginBottom: space.lg },
  todayInner: { flexDirection: 'row', alignItems: 'center', padding: space.lg, gap: space.md },
  startBtn: { paddingHorizontal: 14, height: 40, borderRadius: 20, backgroundColor: 'rgba(26,15,10,0.18)', alignItems: 'center', justifyContent: 'center' },
  timeline: {},
  timelineItem: { flexDirection: 'row', gap: space.md, marginBottom: space.md, position: 'relative' },
  timeCol: { width: 56, alignItems: 'center', paddingTop: 4 },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.borderStrong, marginTop: 8 },
  line: { position: 'absolute', left: 26, top: 38, bottom: -10, width: 2, backgroundColor: colors.border },
  timeBody: { flex: 1, backgroundColor: colors.surface, borderRadius: radius.md, padding: space.md, borderWidth: 1, borderColor: colors.border },
  audioBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8, alignSelf: 'flex-start', paddingHorizontal: 10, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,122,92,0.12)', borderWidth: 1, borderColor: 'rgba(255,122,92,0.3)' },
  freeTimeCard: { flexDirection: 'row', gap: space.md, backgroundColor: 'rgba(244,184,96,0.1)', borderRadius: radius.md, padding: space.md, marginTop: space.md, borderWidth: 1, borderColor: 'rgba(244,184,96,0.3)', alignItems: 'flex-start' },
  modalBg: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.7)' },
  modalCard: { backgroundColor: colors.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: space.lg, paddingBottom: 40, gap: space.sm },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, alignSelf: 'center', marginBottom: space.md },
  input: { backgroundColor: colors.bgSoft, borderRadius: radius.md, padding: space.md, fontSize: 16, color: colors.textPrimary, marginTop: space.sm, borderWidth: 1, borderColor: colors.border },
  modalBtn: { flex: 1, height: 50, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  modalBtnInner: { height: 50, alignItems: 'center', justifyContent: 'center' },
  // Split tab additions
  chipWrap2: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: space.sm },
  memberChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, height: 32, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  memberChipText: { color: colors.textPrimary, fontWeight: '700', fontSize: 13 },
  smallBtn: { width: 50, height: 50, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  payerChip: { paddingHorizontal: 14, height: 36, borderRadius: 18, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  payerChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  payerChipText: { color: colors.textPrimary, fontWeight: '700', fontSize: 12 },
  settleRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: space.md },
  settleDot: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border },
  // Hands-free CTA
  handsfreeCta: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderWidth: 1, borderColor: 'rgba(255,122,92,0.3)', borderRadius: radius.lg },
  handsfreeIcon: { width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(255,122,92,0.12)', borderWidth: 1, borderColor: 'rgba(255,122,92,0.4)', alignItems: 'center', justifyContent: 'center' },
});
