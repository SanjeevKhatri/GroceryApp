import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, borderRadius, spacing } from '../constants/theme';

interface CardProps {
  title: string;
  subtitle?: string;
  rightText?: string;
  rightSubtext?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  onPress?: () => void;
  onLongPress?: () => void;
  badge?: number;
  children?: React.ReactNode;
}

export default function Card({
  title,
  subtitle,
  rightText,
  rightSubtext,
  icon,
  iconColor,
  onPress,
  onLongPress,
  badge,
  children,
}: CardProps) {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? colors.dark : colors.light;

  return (
    <TouchableOpacity
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={onPress ? 0.7 : 1}
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          shadowColor: scheme === 'dark' ? '#000' : '#8E8E93',
        },
      ]}
    >
      <View style={styles.row}>
        {icon && (
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: (iconColor || theme.primary) + '18' },
            ]}
          >
            <Ionicons
              name={icon}
              size={20}
              color={iconColor || theme.primary}
            />
          </View>
        )}
        <View style={styles.content}>
          <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
            {title}
          </Text>
          {subtitle && (
            <Text style={[styles.subtitle, { color: theme.textSecondary }]} numberOfLines={1}>
              {subtitle}
            </Text>
          )}
        </View>
        <View style={styles.right}>
          {badge !== undefined && badge > 0 && (
            <View style={[styles.badge, { backgroundColor: theme.primary }]}>
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          )}
          {rightText && (
            <Text style={[styles.rightText, { color: theme.textSecondary }]}>
              {rightText}
            </Text>
          )}
          {rightSubtext && (
            <Text style={[styles.rightSubtext, { color: theme.textTertiary }]}>
              {rightSubtext}
            </Text>
          )}
          {onPress && (
            <Ionicons
              name="chevron-forward"
              size={16}
              color={theme.textTertiary}
              style={{ marginLeft: spacing.sm }}
            />
          )}
        </View>
      </View>
      {children}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  content: {
    flex: 1,
  },
  title: {
    ...typography.headline,
  },
  subtitle: {
    ...typography.footnote,
    marginTop: 2,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rightText: {
    ...typography.subheadline,
  },
  rightSubtext: {
    ...typography.caption1,
    marginLeft: spacing.xs,
  },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    marginRight: spacing.sm,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
});
