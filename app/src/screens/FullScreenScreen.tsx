import React from 'react'
import { ScrollView } from 'react-native'
import { YStack } from 'tamagui'
import { RouteProp } from '@react-navigation/native'

import type { RootStackParamList } from '../navigation/AppNavigator'
import ListTransactions from '../components/widgets/ListTransactions'
import MonthlyCalendar from '../components/widgets/MonthlyCalendar'
import GroupReference from '../components/widgets/GroupReference'
import Sankey from '../components/widgets/Sankey'
import TransactionSheet from '../components/TransactionSheet'

// Fullscreen view of a dashboard widget (like the original MiddlewareFullScreen + IonNav)
export default function FullScreenScreen({ route }: { route: RouteProp<RootStackParamList, 'Fullscreen'> }) {
  const { widget } = route.params

  return (
    // <YStack flex={1} backgroundColor="$background" padding="$3">
    //   <ScrollView contentContainerStyle={{ gap: 8, paddingBottom: 40 }}>
    //     {widget === 'list' && <ListTransactions fullscreen />}
    //     {widget === 'calendar' && <MonthlyCalendar fullscreen />}
    //     {widget === 'group' && <GroupReference fullscreen />}
    //     {widget === 'sankey' && <Sankey fullscreen />}
    //   </ScrollView>
    //   <TransactionSheet />
    // </YStack>
    <>
    hoy
    </>
  )
}
