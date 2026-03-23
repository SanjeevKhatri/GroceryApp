import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  useColorScheme,
} from 'react-native';
import { colors, typography, borderRadius, spacing } from '../constants/theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  style,
  textStyle,
}: ButtonProps) {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? colors.dark : colors.light;

  const bgColors = {
    primary: theme.primary,
    secondary: theme.surfaceSecondary,
    danger: theme.danger,
    ghost: 'transparent',
  };

  const textColors = {
    primary: '#FFFFFF',
    secondary: theme.primary,
    danger: '#FFFFFF',
    ghost: theme.primary,
  };

  const sizes = {
    sm: { paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, fontSize: 14 },
    md: { paddingVertical: spacing.md, paddingHorizontal: spacing.xl, fontSize: 16 },
    lg: { paddingVertical: spacing.lg, paddingHorizontal: spacing.xxl, fontSize: 17 },
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      style={[
        styles.base,
        {
          backgroundColor: bgColors[variant],
          paddingVertical: sizes[size].paddingVertical,
          paddingHorizontal: sizes[size].paddingHorizontal,
          opacity: disabled ? 0.5 : 1,
          borderWidth: variant === 'ghost' ? 0 : variant === 'secondary' ? 1 : 0,
          borderColor: variant === 'secondary' ? theme.border : 'transparent',
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColors[variant]} size="small" />
      ) : (
        <>
          {icon}
          <Text
            style={[
              styles.text,
              {
                color: textColors[variant],
                fontSize: sizes[size].fontSize,
                marginLeft: icon ? spacing.sm : 0,
              },
              textStyle,
            ]}
          >
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.md,
  },
  text: {
    fontWeight: '600',
    letterSpacing: -0.3,
  },
});
