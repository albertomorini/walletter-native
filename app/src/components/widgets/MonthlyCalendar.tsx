import React, { useMemo, useState } from 'react'
import { ScrollView } from 'react-native'
import { Calendar } from 'react-native-calendars'
import { Sheet, Text, YStack } from 'tamagui'
import dayjs from 'dayjs'

import { useWalletter } from '../../context/WalletterContext'
import { colors } from '../../theme'
import { Transaction } from '../../types'
import ListItem from './ListItem'

// Monthly calendar with multi-dot marking; tapping a day opens its transactions
export default function MonthlyCalendar({ fullscreen = false }: { fullscreen?: boolean }) {
  const { AllTransactions } = useWalletter()
  const [dayTransactions, setDayTransactions] = useState<Transaction[]>([])
  const [sheetOpen, setSheetOpen] = useState(false)

  const markedDates = useMemo(() => {
    const m: Record<string, { marked: boolean; dots: { color: string }[] }> = {}
    AllTransactions.forEach((s) => {
      const d = dayjs(s.Date).format('YYYY-MM-DD')
      m[d] = { marked: true, dots: [{ color: colors.primary }] }
    })
    return m
  }, [AllTransactions])

  function onDayPress(day: { dateString: string }) {
    const txs = AllTransactions.filter((s) => s.Date === day.dateString)
    if (txs.length > 0) {
      setDayTransactions(txs)
      setSheetOpen(true)
    }
  }

  return (
    <YStack>
      <Calendar
        markingType="multi-dot"
        markedDates={markedDates}
        onDayPress={onDayPress}
        firstDayOfWeek={1}
        theme={{
          todayTextColor: colors.primary,
          arrowColor: colors.dark,
          monthTextColor: colors.dark,
          textDayFontWeight: '400',
        }}
        style={{ borderRadius: 12 }}
      />

      <Sheet modal open={sheetOpen} onOpenChange={setSheetOpen} snapPoints={['60%']} dismissOnSnapToBottom>
        <Sheet.Overlay />
        <Sheet.Frame padding="$4" gap="$3" backgroundColor="$background">
          <Sheet.Handle />
          <Text fontSize="$6" fontWeight="bold">
            {dayTransactions[0] ? dayjs(dayTransactions[0].Date).format('DD MMMM YYYY') : ''}
          </Text>
          <ScrollView>
            <YStack gap="$2">
              {dayTransactions.map((s, i) => (
                <ListItem key={'transactionItem' + i} sTransaction={s} />
              ))}
            </YStack>
          </ScrollView>
        </Sheet.Frame>
      </Sheet>
    </YStack>
  )
}
