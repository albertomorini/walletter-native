import React from 'react'
import { Button, Card, Text, XStack, YStack } from 'tamagui'
import { Ionicons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import type { RootStackParamList, WidgetKind } from '../navigation/AppNavigator'
import { useWalletter } from '../context/WalletterContext'
import { colors } from '../theme'
import TransactionSheet from '../components/TransactionSheet'
import ProfilePopover from '../components/ProfileSheet'
import EnvironmentSelector from '../components/EnvironmentsSelector'
import ListTransactions from '../components/widgets/ListTransactions'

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
  const insets = useSafeAreaInsets()
  const { openTransactionSheet } = useWalletter()

  return (
    <>
    <YStack flex={1} backgroundColor="$background" paddingTop={insets.top}>
      {/* header */}
      <XStack backgroundColor={colors.dark} padding="$3" alignItems="center" justifyContent="space-between">
        <Text color="#fff" fontSize="$8" fontWeight="bold">
          Walletter
        </Text>
        <XStack alignItems="center" gap="$2">
          <EnvironmentSelector />

          <ProfilePopover>
            <Button circular icon={<Ionicons name="person" size={25} color="#86a190" />} />
          </ProfilePopover>
        </XStack>
      </XStack>

      <WidgetCard
        title='Last transactions' widget={{ "kind": "list", title: "List" }}
      // TITLE="LAST TRANSACTIONS" WIDGET={{ KIND: 'LIST', TITLE: 'LIST TRANSACTION' }}
      >
        <ListTransactions fullscreen={false} />
      </WidgetCard>
      {/* <SCROLLVIEW CONTENTCONTAINERSTYLE={{ PADDING: 12, GAP: 12, PADDINGBOTTOM: 110 }}>

        <WIDGETCARD TITLE="MONTHLY CALENDAR" WIDGET={{ KIND: 'CALENDAR', TITLE: 'MONTHLY CALENDAR' }}>
          <MONTHLYCALENDAR FULLSCREEN={FALSE} />
        </WIDGETCARD>

        <WIDGETCARD TITLE="MONTHLY RECAP">
          <MONTHLYRECAP />
        </WIDGETCARD>

        <WIDGETCARD TITLE="GROUP REFERENCE" WIDGET={{ KIND: 'GROUP', TITLE: 'GROUP REFERENCE' }}>
          <GROUPREFERENCE FULLSCREEN={FALSE} />
        </WIDGETCARD>

        <WIDGETCARD TITLE="SANKEY" WIDGET={{ KIND: 'SANKEY', TITLE: 'SANKEY' }}>
          <SANKEY FULLSCREEN={FALSE} />
        </WIDGETCARD>
      </SCROLLVIEW> */}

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

      {/* <ProfileSheet open={profileOpen} onOpenChange={setProfileOpen} /> */}

    </YStack>

    {/* Global transaction sheet — rendered at root level so the modal portals correctly */}
    <TransactionSheet />
    </>
  )
}
