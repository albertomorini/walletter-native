import React, { useMemo } from 'react'
import { Text, XStack, YStack } from 'tamagui'

import { useWalletter } from '../../context/WalletterContext'
import { colors } from '../../theme'

// Ranking of references by total amount (outcome negative, income positive)
export default function GroupReference({ fullscreen = false }: { fullscreen?: boolean }) {
  const { AllTransactions } = useWalletter()

  const ranking = useMemo(() => {
    const grouped: Record<string, number> = {}
    AllTransactions.forEach((s) => {
      if (isNaN(grouped[s.Reference])) grouped[s.Reference] = 0
      grouped[s.Reference] += s.IsOutcome ? -parseFloat(String(s.Amount)) : parseFloat(String(s.Amount))
    })
    // biggest absolute amount first
    return Object.keys(grouped)
      .sort((a, b) => (Math.abs(grouped[a]) > Math.abs(grouped[b]) ? -1 : 1))
      .map((s) => ({ reference: s, sum: grouped[s] }))
  }, [AllTransactions])

  return (
    <YStack gap="$1">
      <XStack padding="$1">
        <XStack flex={1}>
          <Text fontWeight="bold" fontSize="$5">
            Reference
          </Text>
        </XStack>
        <XStack flex={1}>
          <Text fontWeight="bold" fontSize="$5">
            Total
          </Text>
        </XStack>
      </XStack>
      {ranking.map((s, index) => {
        if (!fullscreen && index >= 5) return null // preview: only the top 5
        return (
          <XStack key={'goupItem' + index} backgroundColor={colors.light} borderRadius="$3" padding="$2">
            <XStack flex={1}>
              <Text fontWeight="bold">{s.reference}</Text>
            </XStack>
            <XStack flex={1}>
              <Text fontWeight="bold" color={s.sum > 0 ? colors.success : colors.danger}>
                {s.sum}€
              </Text>
            </XStack>
          </XStack>
        )
      })}
    </YStack>
  )
}
