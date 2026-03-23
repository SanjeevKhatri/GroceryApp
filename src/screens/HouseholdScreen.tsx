import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  useColorScheme,
  Alert,
  TouchableOpacity,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../constants/theme';
import { useAuthStore } from '../stores/useAuthStore';
import { useHouseholdStore } from '../stores/useHouseholdStore';
import Button from '../components/Button';
import Input from '../components/Input';
import Card from '../components/Card';

export default function HouseholdScreen() {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? colors.dark : colors.light;

  const { profile, user, signOut, fetchProfile } = useAuthStore();
  const {
    household,
    members,
    inviteCode,
    loading,
    error,
    fetchHousehold,
    fetchMembers,
    generateInviteCode,
    joinHousehold,
    updateHouseholdName,
    clearError,
  } = useHouseholdStore();

  const [joinCode, setJoinCode] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    if (profile?.household_id) {
      fetchHousehold(profile.household_id);
      fetchMembers(profile.household_id);
    }
  }, [profile?.household_id]);

  const handleGenerateCode = async () => {
    if (profile?.household_id && user?.id) {
      const code = await generateInviteCode(profile.household_id, user.id);
      if (code) {
        await Clipboard.setStringAsync(code);
        Alert.alert('Invite Code Copied!', `Share this code: ${code}\n\nExpires in 7 days.`);
      }
    }
  };

  const handleJoinHousehold = async () => {
    if (joinCode && user?.id) {
      await joinHousehold(joinCode, user.id);
      await fetchProfile();
      setJoinCode('');
    }
  };

  const handleSaveName = async () => {
    if (household && newName.trim()) {
      await updateHouseholdName(household.id, newName.trim());
      setEditingName(false);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Profile */}
      <View style={[styles.section, { backgroundColor: theme.surface }]}>
        <View style={styles.profileRow}>
          <View style={[styles.avatar, { backgroundColor: theme.primaryLight }]}>
            <Text style={[styles.avatarText, { color: theme.primary }]}>
              {(profile?.display_name || '?')[0].toUpperCase()}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, { color: theme.text }]}>
              {profile?.display_name || 'User'}
            </Text>
            <Text style={[styles.profileEmail, { color: theme.textSecondary }]}>
              {profile?.email || user?.email}
            </Text>
          </View>
        </View>
      </View>

      {/* Household */}
      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>HOUSEHOLD</Text>
      <View style={[styles.section, { backgroundColor: theme.surface }]}>
        {household ? (
          <>
            {editingName ? (
              <View style={styles.editRow}>
                <Input
                  value={newName}
                  onChangeText={setNewName}
                  placeholder="Household name"
                  autoFocus
                  style={{ flex: 1, marginBottom: 0, marginRight: spacing.sm }}
                />
                <Button title="Save" onPress={handleSaveName} size="sm" />
              </View>
            ) : (
              <TouchableOpacity
                onPress={() => {
                  setNewName(household.name);
                  setEditingName(true);
                }}
                style={styles.householdNameRow}
              >
                <Ionicons name="home" size={20} color={theme.primary} />
                <Text style={[styles.householdName, { color: theme.text }]}>
                  {household.name}
                </Text>
                <Ionicons name="pencil" size={14} color={theme.textTertiary} />
              </TouchableOpacity>
            )}
          </>
        ) : (
          <Text style={[styles.noHousehold, { color: theme.textSecondary }]}>
            No household yet
          </Text>
        )}
      </View>

      {/* Members */}
      {members.length > 0 && (
        <>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>MEMBERS</Text>
          <View style={[styles.section, { backgroundColor: theme.surface }]}>
            {members.map((member) => (
              <View key={member.id} style={styles.memberRow}>
                <View style={[styles.memberAvatar, { backgroundColor: theme.successLight }]}>
                  <Text style={{ color: theme.success, fontWeight: '600' }}>
                    {(member.display_name || '?')[0].toUpperCase()}
                  </Text>
                </View>
                <View>
                  <Text style={[styles.memberName, { color: theme.text }]}>
                    {member.display_name || 'Unknown'}
                  </Text>
                  <Text style={[styles.memberEmail, { color: theme.textSecondary }]}>
                    {member.email}
                  </Text>
                </View>
                {member.id === user?.id && (
                  <View style={[styles.youBadge, { backgroundColor: theme.primaryLight }]}>
                    <Text style={{ ...typography.caption2, color: theme.primary, fontWeight: '600' }}>
                      You
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        </>
      )}

      {/* Invite */}
      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>INVITE PARTNER</Text>
      <View style={[styles.section, { backgroundColor: theme.surface }]}>
        <Button
          title="Generate Invite Code"
          onPress={handleGenerateCode}
          loading={loading}
          icon={<Ionicons name="link" size={18} color="#FFF" />}
          style={{ marginBottom: spacing.lg }}
        />
        <View style={styles.divider}>
          <View style={[styles.dividerLine, { backgroundColor: theme.border }]} />
          <Text style={[styles.dividerText, { color: theme.textTertiary }]}>OR</Text>
          <View style={[styles.dividerLine, { backgroundColor: theme.border }]} />
        </View>
        <Input
          label="Join with Code"
          placeholder="Enter 6-character code"
          value={joinCode}
          onChangeText={setJoinCode}
          autoCapitalize="characters"
        />
        <Button
          title="Join Household"
          onPress={handleJoinHousehold}
          variant="secondary"
          disabled={joinCode.length < 6}
        />
      </View>

      {error && (
        <View style={[styles.errorBox, { backgroundColor: theme.dangerLight }]}>
          <Text style={{ color: theme.danger, ...typography.footnote }}>{error}</Text>
        </View>
      )}

      {/* Sign Out */}
      <Button
        title="Sign Out"
        onPress={() => signOut()}
        variant="ghost"
        style={{ marginTop: spacing.xxl }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: 100,
  },
  section: {
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.caption1,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
    marginTop: spacing.md,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '700',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    ...typography.headline,
  },
  profileEmail: {
    ...typography.footnote,
    marginTop: 2,
  },
  householdNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  householdName: {
    ...typography.headline,
    flex: 1,
    marginLeft: spacing.sm,
  },
  editRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  noHousehold: {
    ...typography.body,
    textAlign: 'center',
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  memberAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  memberName: {
    ...typography.subheadline,
    fontWeight: '500',
  },
  memberEmail: {
    ...typography.caption1,
    marginTop: 1,
  },
  youBadge: {
    marginLeft: 'auto',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    ...typography.caption1,
    marginHorizontal: spacing.md,
  },
  errorBox: {
    padding: spacing.md,
    borderRadius: borderRadius.sm,
    marginTop: spacing.sm,
  },
});
