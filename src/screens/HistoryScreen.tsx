import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  useColorScheme,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../constants/theme';
import { useAuthStore } from '../stores/useAuthStore';
import { useListStore } from '../stores/useListStore';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import { GroceryList } from '../types/database.types';

export default function HistoryScreen({ navigation }: any) {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? colors.dark : colors.light;

  const { profile } = useAuthStore();
  const { lists, fetchLists } = useListStore();

  const completedLists = lists
    .filter((l) => l.completed_at)
    .sort(
      (a, b) =>
        new Date(b.completed_at!).getTime() - new Date(a.completed_at!).getTime()
    );

  useEffect(() => {
    if (profile?.household_id) {
      fetchLists(profile.household_id);
    }
  }, [profile?.household_id]);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const renderItem = ({ item }: { item: GroceryList }) => (
    <Card
      title={item.name}
      subtitle={`Created ${formatDate(item.created_at)}`}
      icon="checkmark-circle"
      iconColor={theme.success}
      rightText={item.completed_at ? formatDate(item.completed_at) : undefined}
      rightSubtext={item.completed_at ? formatTime(item.completed_at) : undefined}
      onPress={() =>
        navigation.navigate('Items', { listId: item.id, listName: `${item.name} (Past)` })
      }
    />
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {completedLists.length === 0 ? (
        <EmptyState
          icon="time-outline"
          title="No History Yet"
          subtitle="Completed shopping lists will appear here so you can reference past trips."
        />
      ) : (
        <>
          <Text style={[styles.header, { color: theme.textSecondary }]}>
            {completedLists.length} completed {completedLists.length === 1 ? 'list' : 'lists'}
          </Text>
          <FlatList
            data={completedLists}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    ...typography.footnote,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  list: {
    padding: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: 100,
  },
});
