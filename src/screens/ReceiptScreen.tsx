import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  useColorScheme,
  Alert,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../constants/theme';
import { useReceiptStore } from '../stores/useReceiptStore';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';

export default function ReceiptScreen({ route }: any) {
  const { listId, listName } = route.params;
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? colors.dark : colors.light;

  const {
    receipts,
    receiptItems,
    processing,
    loading,
    error,
    pickImage,
    uploadReceipt,
    fetchReceipts,
    fetchReceiptItems,
    addReceiptItem,
    updateReceiptItem,
    deleteReceiptItem,
  } = useReceiptStore();

  const [selectedReceiptId, setSelectedReceiptId] = useState<string | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');

  useEffect(() => {
    fetchReceipts(listId);
  }, [listId]);

  useEffect(() => {
    if (receipts.length > 0 && !selectedReceiptId) {
      setSelectedReceiptId(receipts[0].id);
    }
  }, [receipts]);

  useEffect(() => {
    if (selectedReceiptId) {
      fetchReceiptItems(selectedReceiptId);
    }
  }, [selectedReceiptId]);

  const handleUpload = async () => {
    const uri = await pickImage();
    if (uri) {
      const receipt = await uploadReceipt(listId, uri);
      if (receipt) {
        setSelectedReceiptId(receipt.id);
        Alert.alert(
          'Receipt Uploaded!',
          'You can now manually add items from the receipt below.',
        );
      }
    }
  };

  const handleAddReceiptItem = async () => {
    if (selectedReceiptId && newItemName.trim()) {
      const price = newItemPrice ? parseFloat(newItemPrice) : null;
      await addReceiptItem(selectedReceiptId, newItemName.trim(), price);
      setNewItemName('');
      setNewItemPrice('');
    }
  };

  const total = receiptItems.reduce((sum, item) => sum + (item.price || 0), 0);

  const selectedReceipt = receipts.find((r) => r.id === selectedReceiptId);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Upload Button */}
      <Button
        title="Upload Receipt Photo"
        onPress={handleUpload}
        loading={loading}
        icon={<Ionicons name="camera" size={18} color="#FFF" />}
        style={{ marginBottom: spacing.lg }}
      />

      {receipts.length === 0 ? (
        <EmptyState
          icon="receipt-outline"
          title="No Receipts"
          subtitle={`Upload a receipt photo for "${listName}" to track your spending.`}
        />
      ) : (
        <>
          {/* Receipt Tabs */}
          {receipts.length > 1 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabs}>
              {receipts.map((r, i) => (
                <TouchableOpacity
                  key={r.id}
                  style={[
                    styles.tab,
                    {
                      backgroundColor:
                        r.id === selectedReceiptId ? theme.primary : theme.surfaceSecondary,
                      borderColor:
                        r.id === selectedReceiptId ? theme.primary : theme.border,
                    },
                  ]}
                  onPress={() => setSelectedReceiptId(r.id)}
                >
                  <Text
                    style={[
                      styles.tabText,
                      {
                        color: r.id === selectedReceiptId ? '#FFF' : theme.textSecondary,
                      },
                    ]}
                  >
                    Receipt {i + 1}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}

          {/* Receipt Image */}
          {selectedReceipt && (
            <View style={[styles.imageContainer, { backgroundColor: theme.surface }]}>
              <Image
                source={{ uri: selectedReceipt.image_url }}
                style={styles.receiptImage}
                resizeMode="contain"
              />
            </View>
          )}

          {/* Items List */}
          <View style={[styles.section, { backgroundColor: theme.surface }]}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Items</Text>
              <Text style={[styles.totalText, { color: theme.success }]}>
                Total: ${total.toFixed(2)}
              </Text>
            </View>

            {receiptItems.map((item) => (
              <View key={item.id} style={[styles.receiptItem, { borderBottomColor: theme.borderLight }]}>
                <View style={styles.itemInfo}>
                  <Text style={[styles.itemName, { color: theme.text }]}>{item.name}</Text>
                </View>
                <Text style={[styles.itemPrice, { color: theme.textSecondary }]}>
                  {item.price !== null ? `$${Number(item.price).toFixed(2)}` : '—'}
                </Text>
                <TouchableOpacity
                  onPress={() => deleteReceiptItem(item.id)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="close-circle" size={18} color={theme.textTertiary} />
                </TouchableOpacity>
              </View>
            ))}

            {/* Add Item */}
            <View style={styles.addRow}>
              <TextInput
                style={[styles.addNameInput, { color: theme.text, borderColor: theme.border }]}
                placeholder="Item name"
                placeholderTextColor={theme.textTertiary}
                value={newItemName}
                onChangeText={setNewItemName}
              />
              <TextInput
                style={[styles.addPriceInput, { color: theme.text, borderColor: theme.border }]}
                placeholder="$0.00"
                placeholderTextColor={theme.textTertiary}
                value={newItemPrice}
                onChangeText={setNewItemPrice}
                keyboardType="decimal-pad"
              />
              <TouchableOpacity
                style={[
                  styles.addBtn,
                  { backgroundColor: newItemName.trim() ? theme.primary : theme.border },
                ]}
                onPress={handleAddReceiptItem}
                disabled={!newItemName.trim()}
              >
                <Ionicons name="add" size={20} color="#FFF" />
              </TouchableOpacity>
            </View>
          </View>
        </>
      )}

      {error && (
        <View style={[styles.errorBox, { backgroundColor: theme.dangerLight }]}>
          <Text style={{ color: theme.danger, ...typography.footnote }}>{error}</Text>
        </View>
      )}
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
  tabs: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  tab: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    marginRight: spacing.sm,
  },
  tabText: {
    ...typography.caption1,
    fontWeight: '600',
  },
  imageContainer: {
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    marginBottom: spacing.lg,
  },
  receiptImage: {
    width: '100%',
    height: 300,
    borderRadius: borderRadius.md,
  },
  section: {
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.headline,
  },
  totalText: {
    ...typography.headline,
    fontWeight: '700',
  },
  receiptItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    ...typography.body,
  },
  itemPrice: {
    ...typography.body,
    fontWeight: '500',
    marginRight: spacing.sm,
    minWidth: 60,
    textAlign: 'right',
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  addNameInput: {
    flex: 1,
    ...typography.body,
    borderWidth: 1,
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    marginRight: spacing.sm,
  },
  addPriceInput: {
    width: 70,
    ...typography.body,
    borderWidth: 1,
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    marginRight: spacing.sm,
    textAlign: 'right',
  },
  addBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBox: {
    padding: spacing.md,
    borderRadius: borderRadius.sm,
    marginTop: spacing.sm,
  },
});
