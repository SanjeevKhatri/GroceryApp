import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  useColorScheme,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../constants/theme';
import { useAuthStore } from '../stores/useAuthStore';
import { useListStore } from '../stores/useListStore';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import EmptyState from '../components/EmptyState';
import { GroceryList } from '../types/database.types';

export default function ListsScreen({ navigation }: any) {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? colors.dark : colors.light;

  const { profile } = useAuthStore();
  const { lists, loading, fetchLists, createList, completeList, deleteList, subscribeToLists } =
    useListStore();

  const [showModal, setShowModal] = useState(false);
  const [newListName, setNewListName] = useState('');

  const activeLists = lists.filter((l) => !l.completed_at);

  useEffect(() => {
    if (profile?.household_id) {
      fetchLists(profile.household_id);
      subscribeToLists(profile.household_id);
    }
    return () => {
      useListStore.getState().unsubscribe();
    };
  }, [profile?.household_id]);

  const handleCreate = async () => {
    if (newListName.trim() && profile?.household_id) {
      const list = await createList(profile.household_id, newListName.trim());
      setShowModal(false);
      setNewListName('');
      if (list) {
        navigation.navigate('Items', { listId: list.id, listName: list.name });
      }
    }
  };

  const handleLongPress = (list: GroceryList) => {
    Alert.alert(list.name, 'Choose an action', [
      {
        text: 'Mark Complete',
        onPress: () => completeList(list.id),
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          Alert.alert('Delete List?', 'This will permanently delete the list and all items.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => deleteList(list.id) },
          ]),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const formatDate = (date: string) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return d.toLocaleDateString();
  };

  const renderItem = ({ item }: { item: GroceryList }) => (
    <Card
      title={item.name}
      subtitle={`Created ${formatDate(item.created_at)}`}
      icon="cart-outline"
      iconColor={theme.primary}
      onPress={() => navigation.navigate('Items', { listId: item.id, listName: item.name })}
      onLongPress={() => handleLongPress(item)}
    />
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {activeLists.length === 0 ? (
        <EmptyState
          icon="cart-outline"
          title="No Active Lists"
          subtitle="Create a shopping list to get started. Your partner can see and edit it in real-time!"
          action={
            <Button
              title="Create List"
              onPress={() => setShowModal(true)}
              icon={<Ionicons name="add" size={18} color="#FFF" />}
            />
          }
        />
      ) : (
        <FlatList
          data={activeLists}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshing={loading}
          onRefresh={() => profile?.household_id && fetchLists(profile.household_id)}
        />
      )}

      {/* FAB */}
      {activeLists.length > 0 && (
        <TouchableOpacity
          style={[styles.fab, { backgroundColor: theme.primary }]}
          onPress={() => setShowModal(true)}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={28} color="#FFF" />
        </TouchableOpacity>
      )}

      {/* Create List Modal */}
      <Modal visible={showModal} transparent animationType="fade">
        <View style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}>
          <View style={[styles.modalContent, { backgroundColor: theme.surface }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>New Shopping List</Text>
            <Input
              placeholder='e.g., "Walmart Trip"'
              value={newListName}
              onChangeText={setNewListName}
              autoFocus
              onSubmitEditing={handleCreate}
              returnKeyType="done"
              autoCapitalize="words"
            />
            <View style={styles.modalButtons}>
              <Button
                title="Cancel"
                onPress={() => {
                  setShowModal(false);
                  setNewListName('');
                }}
                variant="ghost"
                style={{ flex: 1, marginRight: spacing.sm }}
              />
              <Button
                title="Create"
                onPress={handleCreate}
                disabled={!newListName.trim()}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    padding: spacing.lg,
    paddingBottom: 100,
  },
  fab: {
    position: 'absolute',
    right: spacing.xxl,
    bottom: spacing.xxxl,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xxl,
  },
  modalContent: {
    borderRadius: borderRadius.lg,
    padding: spacing.xxl,
  },
  modalTitle: {
    ...typography.title3,
    marginBottom: spacing.xl,
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    marginTop: spacing.sm,
  },
});
