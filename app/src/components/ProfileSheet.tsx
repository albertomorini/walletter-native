import React from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Button, Sheet, Text, YStack } from 'tamagui'
import * as FileSystem from 'expo-file-system'
import * as Sharing from 'expo-sharing'
import * as DocumentPicker from 'expo-document-picker'
import dayjs from 'dayjs'

import { doRequest } from '../api/client'
import { useWalletter } from '../context/WalletterContext'
import { colors } from '../theme'

// Account menu (the old MenuProfile popover): export / import backup / logout
export default function ProfileSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (b: boolean) => void }) {
  const { User, setUser, loadAllTransactions } = useWalletter()

  async function doExport() {
    if (!User) return
    try {
      const res = await doRequest('getExport', {}, User.Token)
      const json = await res.text()
      const path = `${FileSystem.documentDirectory}WalletterExport_${dayjs().format('YYYY-MM-DD')}.json`
      await FileSystem.writeAsStringAsync(path, json)
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(path)
    } catch (err) {
      console.log(err)
    }
    onOpenChange(false)
  }

  async function doImport() {
    if (!User) return
    try {
      const picked = await DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true })
      if (picked.canceled) return
      const b64 = await FileSystem.readAsStringAsync(picked.assets[0].uri, {
        encoding: FileSystem.EncodingType.Base64,
      })
      await doRequest('doImport', { DataB64: `data:application/json;base64,${b64}` }, User.Token)
      await loadAllTransactions()
    } catch (err) {
      console.log(err)
    }
    onOpenChange(false)
  }

  async function doLogout() {
    try {
      await AsyncStorage.removeItem('User')
    } catch (err) {
      console.log(err)
    }
    onOpenChange(false)
    setUser(null)
  }

  return (
    <Sheet modal open={open} onOpenChange={onOpenChange} snapPoints={['45%']} dismissOnSnapToBottom>
      <Sheet.Overlay />
      <Sheet.Frame padding="$4" gap="$3" backgroundColor="$background">
        <Sheet.Handle />
        <Text fontSize="$6" fontWeight="bold">
          {User?.Email}
        </Text>
        <YStack gap="$2">
          <Button backgroundColor={colors.medium} color="#fff" onPress={doExport}>
            Export
          </Button>
          <Button backgroundColor={colors.success} color="#fff" onPress={doImport}>
            Import
          </Button>
          <Button backgroundColor={colors.danger} color="#fff" onPress={doLogout}>
            Log out
          </Button>
        </YStack>
      </Sheet.Frame>
    </Sheet>
  )
}
