import React, { useEffect, useState } from 'react'
import { ScrollView } from 'react-native'
import { Button, Input, Paragraph, Sheet, Text, XStack, YStack } from 'tamagui'
import DateTimePicker from '@react-native-community/datetimepicker'
import { Ionicons } from '@expo/vector-icons'
import dayjs from 'dayjs'

import { doRequest } from '../api/client'
import { useWalletter } from '../context/WalletterContext'
import { colors } from '../theme'

// Add/edit a transaction (the old TransactionModal, as a Tamagui Sheet)
export default function TransactionSheet() {
  const { sheetOpen, setSheetOpen, editing, User, loadAllTransactions } = useWalletter()

  const [amount, setAmount] = useState('')
  const [date, setDate] = useState<Date>(new Date())
  const [showPicker, setShowPicker] = useState(false)
  const [isOutcome, setIsOutcome] = useState(true) // false => income
  const [reference, setReference] = useState('')
  const [existingReferences, setExistingReferences] = useState<string[]>([])
  const [results, setResults] = useState<string[]>([])

  useEffect(() => {
    if (!sheetOpen) return
    if (editing) {
      setAmount(String(editing.Amount))
      setDate(dayjs(editing.Date).toDate())
      setIsOutcome(editing.IsOutcome)
      setReference(editing.Reference)
    } else {
      setAmount('')
      setDate(new Date())
      setIsOutcome(true)
      setReference('')
    }
    getExistingReferences()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheetOpen, editing])

  async function getExistingReferences() {
    try {
      const res = await doRequest('getExistingReferences', {}, User?.Token)
      const json = await res.json()
      const refs: string[] = json.singleReferences ?? []
      setExistingReferences(refs)
      setResults(refs)
    } catch (err) {
      console.log(err)
    }
  }

  function searchReferences(query: string) {
    const found = existingReferences.filter((s) => s.toLowerCase().includes(query.toLowerCase()))
    if (found.length === 0 && query) found.push(query) // allow creating a new reference
    setResults(found)
  }

  async function save() {
    const amt = parseFloat(amount)
    if (!amt || !reference || !User) return
    try {
      await doRequest(
        'transaction',
        {
          Amount: amt,
          Date: dayjs(date).format('YYYY-MM-DD'),
          IsOutcome: isOutcome,
          Reference: reference,
          id: editing?._id ?? null,
        },
        User.Token
      )
      await loadAllTransactions()
      setSheetOpen(false)
    } catch (err) {
      console.log(err)
    }
  }

  return (
    <Sheet modal open={sheetOpen} onOpenChange={setSheetOpen} snapPoints={['92%']} dismissOnSnapToBottom>
      <Sheet.Overlay />
      <Sheet.Frame padding="$4" gap="$3" backgroundColor="$background">
        <Sheet.Handle />
        <XStack alignItems="center" justifyContent="space-between">
          <Button size="$3" backgroundColor={colors.danger} color="#fff" onPress={() => setSheetOpen(false)}>
            CANCEL
          </Button>
          <Paragraph fontWeight="bold" fontSize="$6">
            {editing ? 'Edit transaction' : 'Add a transaction'}
          </Paragraph>
          <Button size="$3" backgroundColor={colors.success} color="#fff" onPress={save}>
            SAVE
          </Button>
        </XStack>

        <YStack gap="$1">
          <Paragraph fontWeight="bold">Amount</Paragraph>
          <Input keyboardType="numeric" placeholder="0" value={amount} onChangeText={setAmount} />
        </YStack>

        <YStack gap="$1">
          <Paragraph fontWeight="bold">Date</Paragraph>
          <Button justifyContent="flex-start" borderWidth={1} borderColor="$borderColor" onPress={() => setShowPicker(true)}>
            {dayjs(date).format('DD/MM/YYYY')}
          </Button>
          {showPicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display="default"
              onChange={(_e, d) => {
                setShowPicker(false)
                if (d) setDate(d)
              }}
            />
          )}
        </YStack>

        <XStack gap="$2">
          <Button
            flex={1}
            fontWeight="bold"
            borderWidth={1}
            borderColor={colors.danger}
            backgroundColor={isOutcome ? colors.danger : '$background'}
            color={isOutcome ? '#fff' : colors.danger}
            onPress={() => setIsOutcome(true)}
          >
            Outcome
          </Button>
          <Button
            flex={1}
            fontWeight="bold"
            borderWidth={1}
            borderColor={colors.success}
            backgroundColor={!isOutcome ? colors.success : '$background'}
            color={!isOutcome ? '#fff' : colors.success}
            onPress={() => setIsOutcome(false)}
          >
            Income
          </Button>
        </XStack>

        <YStack gap="$1">
          <Paragraph fontWeight="bold">Reference</Paragraph>
          <Input
            placeholder="Reference"
            value={reference}
            onChangeText={(t) => {
              setReference(t)
              searchReferences(t)
            }}
          />
          <ScrollView style={{ maxHeight: 180 }}>
            <YStack>
              {results.map((r, i) => (
                <Button
                  key={'referenceItem' + i}
                  unstyled
                  flexDirection="row"
                  alignItems="center"
                  gap="$2"
                  padding="$2"
                  borderBottomWidth={1}
                  borderColor="$borderColor"
                  justifyContent="flex-start"
                  onPress={() => setReference(r)}
                >
                  <Ionicons name={r === reference ? 'checkmark-circle' : 'search'} size={16} color={colors.dark} />
                  <Text>{r}</Text>
                </Button>
              ))}
            </YStack>
          </ScrollView>
        </YStack>
      </Sheet.Frame>
    </Sheet>
  )
}
