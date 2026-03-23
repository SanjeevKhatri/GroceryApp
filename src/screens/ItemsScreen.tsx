import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  useColorScheme,
  TouchableOpacity,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  SectionList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius, categories } from '../constants/theme';
import { useAuthStore } from '../stores/useAuthStore';
import { useItemStore } from '../stores/useItemStore';
import { useListStore } from '../stores/useListStore';
import EmptyState from '../components/EmptyState';
import { GroceryItem } from '../types/database.types';

export default function ItemsScreen({ route, navigation }: any) {
  const { listId, listName } = route.params;
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? colors.dark : colors.light;

  const { user } = useAuthStore();
  const { items, loading, fetchItems, addItem, toggleItem, deleteItem, subscribeToItems, clearItems } =
    useItemStore();
  const { completeList } = useListStore();

  const [newItemName, setNewItemName] = useState('');
  const [newItemQty, setNewItemQty] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Other');
  const [showCategories, setShowCategories] = useState(false);

  useEffect(() => {
    navigation.setOptions({
      title: listName,
      headerRight: () => (
        <TouchableOpacity
          onPress={() =>
            navigation.navigate('Receipt', { listId, listName })
          }
          style={{ marginRight: spacing.lg }}
        >
          <Ionicons name="receipt-outline" size={22} color={theme.primary} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, listName, theme]);

  useEffect(() => {
    fetchItems(listId);
    subscribeToItems(listId);
    return () => {
      useItemStore.getState().unsubscribe();
    };
  }, [listId]);

  const handleAddItem = async () => {
    if (newItemName.trim() && user?.id) {
      await addItem(listId, newItemName.trim(), newItemQty || null, selectedCategory, user.id);
      setNewItemName('');
      setNewItemQty('');
    }
  };

  const handleDeleteItem = (item: GroceryItem) => {
    Alert.alert('Delete Item', `Remove "${item.name}" from list?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteItem(item.id) },
    ]);
  };

  const pendingItems = items.filter((i) => i.status === 'pending');
  const boughtItems = items.filter((i) => i.status === 'bought');

  const pendingCount = pendingItems.length;
  const totalCount = items.length;

  // Group pending items by category
  const groupedPending = categories
    .map((cat) => ({
      title: `${cat.icon} ${cat.key}`,
      data: pendingItems.filter((i) => (i.category || 'Other') === cat.key),
    }))
    .filter((section) => section.data.length > 0);

  const sections = [
    ...groupedPending,
    ...(boughtItems.length > 0
      ? [{ title: '✅ Bought', data: boughtItems }]
      : []),
  ];

  const renderItem = ({ item }: { item: GroceryItem }) => {
    const isBought = item.status === 'bought';
    return (
      <TouchableOpacity
        style={[styles.itemRow, { backgroundColor: theme.surface }]}
        onPress={() => toggleItem(item.id, item.status)}
        onLongPress={() => handleDeleteItem(item)}
        activeOpacity={0.7}
      >
        <View
          style={[
            styles.checkbox,
            {
              borderColor: isBought ? theme.success : theme.border,
              backgroundColor: isBought ? theme.success : 'transparent',
            },
          ]}
        >
          {isBought && <Ionicons name="checkmark" size={14} color="#FFF" />}
        </View>
        <View style={styles.itemContent}>
          <Text
            style={[
              styles.itemName,
              {
                color: isBought ? theme.bought : theme.text,
                textDecorationLine: isBought ? 'line-through' : 'none',
              },
            ]}
          >
            {item.name}
          </Text>
          {item.quantity && (
            <Text style={[styles.itemQty, { color: theme.textSecondary }]}>
              Qty: {item.quantity}
            </Text>
          )}
        </View>
        <TouchableOpacity onPress={() => handleDeleteItem(item)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="trash-outline" size={16} color={theme.textTertiary} />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  const renderSectionHeader = ({ section }: any) => (
    <Text style={[styles.sectionHeader, { color: theme.textSecondary }]}>{section.title}</Text>
  );

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      {/* Progress */}
      {totalCount > 0 && (
        <View style={[styles.progressBar, { backgroundColor: theme.surface }]}>
          <View style={styles.progressRow}>
            <Text style={[styles.progressText, { color: theme.textSecondary }]}>
              {boughtItems.length}/{totalCount} items
            </Text>
            <Text style={[styles.progressPercent, { color: theme.primary }]}>
              {totalCount > 0 ? Math.round((boughtItems.length / totalCount) * 100) : 0}%
            </Text>
          </View>
          <View style={[styles.progressTrack, { backgroundColor: theme.borderLight }]}>
            <View
              style={[
                styles.progressFill,
                {
                  backgroundColor: theme.success,
                  width: `${totalCount > 0 ? (boughtItems.length / totalCount) * 100 : 0}%`,
                },
              ]}
            />
          </View>
        </View>
      )}

      {/* Items */}
      {items.length === 0 && !loading ? (
        <EmptyState
          icon="bag-outline"
          title="Empty List"
          subtitle="Add items using the input below. Both you and your partner can add items!"
        />
      ) : (
        <SectionList
          sections={sections}
          renderItem={renderItem}
          renderSectionHeader={renderSectionHeader}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          stickySectionHeadersEnabled={false}
          refreshing={loading}
          onRefresh={() => fetchItems(listId)}
        />
      )}

      {/* Category Selector */}
      {showCategories && (
        <View style={[styles.categoryBar, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
          <FlatList
            horizontal
            data={categories}
            keyExtractor={(c) => c.key}
            showsHorizontalScrollIndicator={false}
            renderItem={({ item: cat }) => (
              <TouchableOpacity
                style={[
                  styles.categoryChip,
                  {
                    backgroundColor:
                      selectedCategory === cat.key ? cat.color + '22' : theme.surfaceSecondary,
                    borderColor: selectedCategory === cat.key ? cat.color : theme.border,
                  },
                ]}
                onPress={() => {
                  setSelectedCategory(cat.key);
                  setShowCategories(false);
                }}
              >
                <Text style={styles.categoryEmoji}>{cat.icon}</Text>
                <Text
                  style={[
                    styles.categoryLabel,
                    { color: selectedCategory === cat.key ? cat.color : theme.textSecondary },
                  ]}
                >
                  {cat.key}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}

      {/* Add Item Bar */}
      <View style={[styles.addBar, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
        <TouchableOpacity
          onPress={() => setShowCategories(!showCategories)}
          style={styles.catButton}
        >
          <Text style={{ fontSize: 18 }}>
            {categories.find((c) => c.key === selectedCategory)?.icon || '📦'}
          </Text>
        </TouchableOpacity>
        <TextInput
          style={[styles.addInput, { color: theme.text }]}
          placeholder="Add item..."
          placeholderTextColor={theme.textTertiary}
          value={newItemName}
          onChangeText={setNewItemName}
          onSubmitEditing={handleAddItem}
          returnKeyType="done"
        />
        <TextInput
          style={[styles.qtyInput, { color: theme.text, borderColor: theme.border }]}
          placeholder="Qty"
          placeholderTextColor={theme.textTertiary}
          value={newItemQty}
          onChangeText={setNewItemQty}
          keyboardType="default"
        />
        <TouchableOpacity
          style={[
            styles.addButton,
            { backgroundColor: newItemName.trim() ? theme.primary : theme.border },
          ]}
          onPress={handleAddItem}
          disabled={!newItemName.trim()}
        >
          <Ionicons name="arrow-up" size={20} color="#FFF" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  progressBar: {
    padding: spacing.lg,
    paddingBottom: spacing.md,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  progressText: {
    ...typography.caption1,
  },
  progressPercent: {
    ...typography.caption1,
    fontWeight: '600',
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  sectionHeader: {
    ...typography.caption1,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.sm,
    marginBottom: spacing.xs,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  itemContent: {
    flex: 1,
  },
  itemName: {
    ...typography.body,
  },
  itemQty: {
    ...typography.caption1,
    marginTop: 1,
  },
  categoryBar: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderTopWidth: 1,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    marginRight: spacing.sm,
  },
  categoryEmoji: {
    fontSize: 14,
    marginRight: spacing.xs,
  },
  categoryLabel: {
    ...typography.caption1,
    fontWeight: '500',
  },
  addBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    paddingBottom: Platform.OS === 'ios' ? spacing.xxl : spacing.md,
    borderTopWidth: 1,
  },
  catButton: {
    marginRight: spacing.sm,
  },
  addInput: {
    flex: 1,
    ...typography.body,
    paddingVertical: spacing.sm,
  },
  qtyInput: {
    width: 50,
    ...typography.body,
    textAlign: 'center',
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderRadius: borderRadius.sm,
    marginHorizontal: spacing.sm,
  },
  addButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
