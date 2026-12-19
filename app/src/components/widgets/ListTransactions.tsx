import React, { useContext, useEffect, useState } from 'react'
import { Button, Text, XStack, YStack } from 'tamagui'
import { Ionicons } from '@expo/vector-icons'
import dayjs from 'dayjs'

import { useWalletter, WalletterProvider } from '../../context/WalletterContext'
import { colors } from '../../theme'
import ListItem from './ListItem'
import { movementsGetMovementsGet } from '../../api/generated'

export default function ListTransactions({ fullscreen = false }: { fullscreen?: boolean }) {

  const [listTransactions, setListTransactions] = useState([]);
  const ctx = useWalletter()

  async function get_all_transactions(env_id: number) {
    let dummy = await movementsGetMovementsGet({env_id:env_id}) // ENV

  }

  useEffect(() => {

    if (ctx?.EnvSelected != null) {
      get_all_transactions(
        ctx.EnvSelected, ctx?.User?.id
      );
    } else {
      //TODO: flash
    }

  }, [ctx.EnvSelected])


  return (
    <YStack gap="$2">
      {fullscreen && (
        <XStack justifyContent="center" alignItems="center" gap="$4">
          <Button
            size="$3"
            backgroundColor={colors.dark}
            disabled={monthSelected === '01'}
            icon={<Ionicons name="arrow-back" size={18} color="#fff" />}
            onPress={() => setMonthSelected(String(parseInt(monthSelected) - 1).padStart(2, '0'))}
          />
          <Text fontWeight="bold" fontSize="$5">
            {dayjs().month(parseInt(monthSelected) - 1).format('MMMM')}
          </Text>
          <Button
            size="$3"
            backgroundColor={colors.dark}
            disabled={monthSelected === '12'}
            icon={<Ionicons name="arrow-forward" size={18} color="#fff" />}
            onPress={() => setMonthSelected(String(parseInt(monthSelected) + 1).padStart(2, '0'))}
          />
        </XStack>
      )}

      {/* header */}
      <XStack backgroundColor={colors.light} borderRadius="$3" padding="$2">
        <XStack flex={1}>
          <Text fontWeight="bold">AMOUNT</Text>
        </XStack>
        <XStack flex={1}>
          <Text fontWeight="bold">REFERENCE</Text>
        </XStack>
        <XStack flex={1}>
          <Text fontWeight="bold">DATE</Text>
        </XStack>
        <XStack width={76} />
      </XStack>

      {listTransactions.map((s, index) => {
        if (!fullscreen && index >= 5) return null // preview: only the last 5
        return <ListItem key={'itemTransaction' + index} sTransaction={s} />
      })}

      {/* footer: earning of the selected month */}
      <XStack backgroundColor={colors.dark} borderRadius="$3" padding="$2" alignItems="center">
        <XStack flex={1}>
          <Text color="#fff" fontWeight="bold">
            Earning:
          </Text>
        </XStack>
        <XStack flex={2}>
          {/* <Text fontWeight="bold" color={earning > 0 ? colors.success : colors.danger}>
            €{earning.toFixed(2)}
          </Text> */}
        </XStack>
      </XStack>
    </YStack>
  )
}
