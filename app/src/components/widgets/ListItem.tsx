import React from 'react'
import { Alert } from 'react-native'
import { Button, Text, XStack } from 'tamagui'
import { Ionicons } from '@expo/vector-icons'
import dayjs from 'dayjs'

import { doRequest } from '../../api/client'
import { getToken } from '../../api/authStore'
import { useWalletter } from '../../context/WalletterContext'
import { colors } from '../../theme'
import { Transaction } from '../../types'

// One transaction row (the old sliding item now has explicit edit/delete buttons)
export default function ListItem({ sTransaction }: { sTransaction: Transaction }) {
  const { loadAllTransactions, openTransactionSheet } = useWalletter()

  function deleteTransaction() {
    Alert.alert('Delete transaction', 'Confirm the deletion?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'OK',
        style: 'destructive',
        onPress: async () => {
          try {
            await doRequest('deleteTransaction', { idTransaction: sTransaction._id }, { 
              method: 'POST',
              token: getToken() 
            })
            await loadAllTransactions()
          } catch (err) {
            console.log(err)
          }
        },
      },
    ])
  }

  const bg = sTransaction.IsOutcome ? colors.danger : colors.success

  return (
    <XStack backgroundColor={bg} borderRadius="$3" padding="$2" alignItems="center" gap="$2">
      <XStack flex={1}>
        <Text color="#fff" fontWeight="bold">
          {sTransaction.IsOutcome ? '-' : '+'}
          {sTransaction.Amount}€
        </Text>
      </XStack>
      <XStack flex={1}>
        <Text color="#fff">{sTransaction.Title}</Text>
      </XStack>
      <XStack flex={1}>
        <Text color="#fff">{dayjs(sTransaction.Date).format('DD/MM/YYYY')}</Text>
      </XStack>
      <XStack gap="$1">
        <Button
          size="$2"
          padding="$2"
          backgroundColor={colors.warning}
          icon={<Ionicons name="create-outline" size={16} color="#000" />}
          onPress={() => openTransactionSheet(sTransaction)}
        />
        <Button
          size="$2"
          padding="$2"
          backgroundColor={colors.danger}
          borderWidth={1}
          borderColor="#fff"
          icon={<Ionicons name="trash" size={16} color="#fff" />}
          onPress={deleteTransaction}
        />
      </XStack>
    </XStack>
  )
}
