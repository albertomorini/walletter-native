import React, { useState } from 'react'
import { Button, Text, XStack, YStack } from 'tamagui'
import dayjs from 'dayjs'

import { useWalletter } from '../../context/WalletterContext'
import { colors } from '../../theme'

// Income vs outcome of the current month or of the whole year
export default function MonthlyRecap() {
  const { AllTransactions } = useWalletter()
  const [monthly, setMonthly] = useState(true)

  const now = dayjs()
  const filtered = AllTransactions.filter((s) =>
    monthly ? dayjs(s.Date).format('MMYY') === now.format('MMYY') : dayjs(s.Date).format('YY') === now.format('YY')
  )
  const income = filtered.reduce((sum, a) => sum + (a.IsOutcome ? 0 : parseFloat(String(a.Amount))), 0)
  const outcome = filtered.reduce((sum, a) => sum - (a.IsOutcome ? parseFloat(String(a.Amount)) : 0), 0)

  return (
    <YStack gap="$3">
      <XStack borderWidth={1} borderColor={colors.dark} borderRadius="$4" overflow="hidden">
        <Button
          flex={1}
          borderRadius={0}
          backgroundColor={monthly ? colors.dark : '$background'}
          color={monthly ? '#fff' : colors.dark}
          onPress={() => setMonthly(true)}
        >
          Monthly
        </Button>
        <Button
          flex={1}
          borderRadius={0}
          backgroundColor={!monthly ? colors.dark : '$background'}
          color={!monthly ? '#fff' : colors.dark}
          onPress={() => setMonthly(false)}
        >
          All year
        </Button>
      </XStack>

      <XStack>
        <YStack flex={1} alignItems="center" gap="$1">
          <Text color={colors.success} fontWeight="bold">
            Income
          </Text>
          <Text fontSize="$8" fontWeight="bold" color={colors.success}>
            {income}€
          </Text>
        </YStack>
        <YStack flex={1} alignItems="center" gap="$1">
          <Text color={colors.danger} fontWeight="bold">
            Outcome
          </Text>
          <Text fontSize="$8" fontWeight="bold" color={colors.danger}>
            {outcome}€
          </Text>
        </YStack>
      </XStack>
    </YStack>
  )
}
