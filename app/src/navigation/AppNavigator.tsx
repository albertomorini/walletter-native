import React from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'

import { useWalletter } from '../context/WalletterContext'
import LoginScreen from '../screens/LoginScreen'
import DashboardScreen from '../screens/DashboardScreen'
import FullScreenScreen from '../screens/FullScreenScreen'

export type WidgetKind = 'list' | 'calendar' | 'group' | 'sankey'

export type RootStackParamList = {
  Dashboard: undefined
  Fullscreen: { widget: WidgetKind; title: string }
}

const Stack = createNativeStackNavigator<RootStackParamList>()

export default function AppNavigator() {
  const { User } = useWalletter()

  return (
    <NavigationContainer>
      {User == null ? (
        <LoginScreen />
      ) : (
        <Stack.Navigator>
          <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ headerShown: false }} />
          <Stack.Screen
            name="Fullscreen"
            component={FullScreenScreen}
            options={({ route }) => ({ title: route.params.title })}
          />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  )
}
