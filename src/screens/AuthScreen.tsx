import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  useColorScheme,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../constants/theme';
import { useAuthStore } from '../stores/useAuthStore';
import Button from '../components/Button';
import Input from '../components/Input';

export default function AuthScreen() {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? colors.dark : colors.light;

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');

  const { signIn, signUp, loading, error, clearError } = useAuthStore();

  const handleSubmit = async () => {
    if (isSignUp) {
      await signUp(email.trim(), password, displayName.trim());
    } else {
      await signIn(email.trim(), password);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={[styles.iconCircle, { backgroundColor: theme.primaryLight }]}>
            <Ionicons name="cart" size={40} color={theme.primary} />
          </View>
          <Text style={[styles.title, { color: theme.text }]}>GrocerySync</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            {isSignUp
              ? 'Create an account to get started'
              : 'Welcome back! Sign in to continue'}
          </Text>
        </View>

        {/* Form */}
        <View style={[styles.form, { backgroundColor: theme.surface }]}>
          {isSignUp && (
            <Input
              label="Display Name"
              placeholder="e.g., John"
              value={displayName}
              onChangeText={setDisplayName}
              autoCapitalize="words"
            />
          )}
          <Input
            label="Email"
            placeholder="you@example.com"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (error) clearError();
            }}
            keyboardType="email-address"
          />
          <Input
            label="Password"
            placeholder="••••••••"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (error) clearError();
            }}
            secureTextEntry
          />

          {error && (
            <View style={[styles.errorBox, { backgroundColor: theme.dangerLight }]}>
              <Ionicons name="alert-circle" size={16} color={theme.danger} />
              <Text style={[styles.errorText, { color: theme.danger }]}>{error}</Text>
            </View>
          )}

          <Button
            title={isSignUp ? 'Create Account' : 'Sign In'}
            onPress={handleSubmit}
            loading={loading}
            disabled={!email || !password || (isSignUp && !displayName)}
            size="lg"
            style={{ marginTop: spacing.sm }}
          />
        </View>

        {/* Toggle */}
        <TouchableOpacity
          onPress={() => {
            setIsSignUp(!isSignUp);
            clearError();
          }}
          style={styles.toggle}
        >
          <Text style={[styles.toggleText, { color: theme.textSecondary }]}>
            {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
          </Text>
          <Text style={[styles.toggleLink, { color: theme.primary }]}>
            {isSignUp ? 'Sign In' : 'Sign Up'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.xxl,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xxxl,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.largeTitle,
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.subheadline,
    textAlign: 'center',
  },
  form: {
    padding: spacing.xxl,
    borderRadius: borderRadius.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.sm,
    marginBottom: spacing.md,
  },
  errorText: {
    ...typography.footnote,
    marginLeft: spacing.sm,
    flex: 1,
  },
  toggle: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.xxl,
  },
  toggleText: {
    ...typography.subheadline,
  },
  toggleLink: {
    ...typography.subheadline,
    fontWeight: '600',
  },
});
