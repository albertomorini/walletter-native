import React, { useState } from 'react'
import { ScrollView } from 'react-native'
import { Button, Card, Text, XStack, YStack } from 'tamagui'
import { Ionicons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import type { RootStackParamList, WidgetKind } from '../navigation/AppNavigator'
import { useWalletter } from '../context/WalletterContext'
import { colors } from '../theme'
import ListTransactions from '../components/widgets/ListTransactions'
import MonthlyCalendar from '../components/widgets/MonthlyCalendar'
import MonthlyRecap from '../components/widgets/MonthlyRecap'
import GroupReference from '../components/widgets/GroupReference'
import Sankey from '../components/widgets/Sankey'
import TransactionSheet from '../components/TransactionSheet'
import ProfileSheet from '../components/ProfileSheet'
import ProfilePopover from '../components/ProfileSheet'

type Nav = NativeStackNavigationProp<RootStackParamList, 'Dashboard'>

function WidgetCard({
  title,
  widget,
  children,
}: {
  title: string
  widget?: { kind: WidgetKind; title: string }
  children: React.ReactNode
}) {
  const navigation = useNavigation<Nav>()
  return (
    <Card bordered padding="$3" gap="$3" backgroundColor="$background">
      <Button
        backgroundColor={colors.dark}
        color="#fff"
        justifyContent="space-between"
        iconAfter={<Ionicons name="chevron-forward" size={18} color="#fff" />}
        onPress={widget ? () => navigation.navigate('Fullscreen', { widget: widget.kind, title: widget.title }) : undefined}
      >
        {title}
      </Button>
      {children}
    </Card>
  )
}

export default function DashboardScreen() {
  const [profileOpen, setProfileOpen] = useState(false)
  const insets = useSafeAreaInsets()

  return (
    <YStack flex={1} backgroundColor="$background" paddingTop={insets.top}>
      {/* header */}
      <XStack backgroundColor={colors.dark} padding="$3" alignItems="center" justifyContent="space-between">
        <Text color="#fff" fontSize="$8" fontWeight="bold">
          Walletter
        </Text>
        <Button
          chromeless
          icon={<Ionicons name="person-circle" size={30} color="#fff" />}
          onPress={() => setProfileOpen(true)}
        />
      </XStack>

      {/* <ScrollView contentContainerStyle={{ padding: 12, gap: 12, paddingBottom: 110 }}>
        <WidgetCard title="Last transactions" widget={{ kind: 'list', title: 'List transaction' }}>
          <ListTransactions fullscreen={false} />
        </WidgetCard>

        <WidgetCard title="Monthly calendar" widget={{ kind: 'calendar', title: 'Monthly calendar' }}>
          <MonthlyCalendar fullscreen={false} />
        </WidgetCard>

        <WidgetCard title="Monthly recap">
          <MonthlyRecap />
        </WidgetCard>

        <WidgetCard title="Group reference" widget={{ kind: 'group', title: 'Group reference' }}>
          <GroupReference fullscreen={false} />
        </WidgetCard>

        <WidgetCard title="Sankey" widget={{ kind: 'sankey', title: 'Sankey' }}>
          <Sankey fullscreen={false} />
        </WidgetCard>
      </ScrollView> */}

      {/* FAB: add a transaction */}
      <Button
        position="absolute"
        bottom={24}
        right={24}
        size="$5"
        borderRadius={999}
        backgroundColor={colors.dark}
        icon={<Ionicons name="add" size={30} color="#fff" />}
        onPress={() => openTransactionSheet(null)}
      />

      <TransactionSheet />
      {/* <ProfileSheet open={profileOpen} onOpenChange={setProfileOpen} /> */}
      <ProfilePopover>
        <Button circular  />
      </ProfilePopover>
    </YStack>
  )
}
