import React from 'react';
import { useColorScheme } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/theme';

import { useAuthStore } from '../stores/useAuthStore';
import AuthScreen from '../screens/AuthScreen';
import ListsScreen from '../screens/ListsScreen';
import ItemsScreen from '../screens/ItemsScreen';
import HistoryScreen from '../screens/HistoryScreen';
import HouseholdScreen from '../screens/HouseholdScreen';
import ReceiptScreen from '../screens/ReceiptScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function ListsStack() {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? colors.dark : colors.light;

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.surface },
        headerTintColor: theme.text,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen
        name="ListsHome"
        component={ListsScreen}
        options={{ title: 'Shopping Lists' }}
      />
      <Stack.Screen
        name="Items"
        component={ItemsScreen}
        options={({ route }: any) => ({
          title: route.params?.listName || 'Items',
        })}
      />
      <Stack.Screen
        name="Receipt"
        component={ReceiptScreen}
        options={{ title: 'Receipts' }}
      />
    </Stack.Navigator>
  );
}

function HistoryStack() {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? colors.dark : colors.light;

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.surface },
        headerTintColor: theme.text,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen
        name="HistoryHome"
        component={HistoryScreen}
        options={{ title: 'History' }}
      />
      <Stack.Screen
        name="Items"
        component={ItemsScreen}
        options={({ route }: any) => ({
          title: route.params?.listName || 'Items',
        })}
      />
    </Stack.Navigator>
  );
}

function MainTabs() {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? colors.dark : colors.light;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string = 'cart';

          if (route.name === 'Lists') {
            iconName = focused ? 'cart' : 'cart-outline';
          } else if (route.name === 'History') {
            iconName = focused ? 'time' : 'time-outline';
          } else if (route.name === 'Household') {
            iconName = focused ? 'people' : 'people-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textTertiary,
        tabBarStyle: {
          backgroundColor: theme.surface,
          borderTopColor: theme.border,
          borderTopWidth: 0.5,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Lists" component={ListsStack} />
      <Tab.Screen name="History" component={HistoryStack} />
      <Tab.Screen
        name="Household"
        component={HouseholdScreen}
        options={{
          headerShown: true,
          headerStyle: { backgroundColor: theme.surface },
          headerTintColor: theme.text,
          headerShadowVisible: false,
          title: 'Household',
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const scheme = useColorScheme();
  const { session } = useAuthStore();

  const lightTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: colors.light.background,
      card: colors.light.surface,
      text: colors.light.text,
      border: colors.light.border,
      primary: colors.light.primary,
    },
  };

  const darkTheme = {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      background: colors.dark.background,
      card: colors.dark.surface,
      text: colors.dark.text,
      border: colors.dark.border,
      primary: colors.dark.primary,
    },
  };

  return (
    <NavigationContainer theme={scheme === 'dark' ? darkTheme : lightTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {session ? (
          <Stack.Screen name="Main" component={MainTabs} />
        ) : (
          <Stack.Screen
            name="Auth"
            component={AuthScreen}
            options={{ animationTypeForReplace: 'pop' }}
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
