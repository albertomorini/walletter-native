import React, { useEffect } from 'react'
import { Button, Popover, Text, YStack } from 'tamagui'

import { clearAuth } from '../api/authStore'
import { useWalletter } from '../context/WalletterContext'
import { colors } from '../theme'

export default function ProfilePopover({ children }: { children?: React.ReactNode }) {
  const { User, setUser } = useWalletter()

  async function doLogout() {
    await clearAuth()      // JWT + refresh via dallo store
    setUser(null)          // context pulito (provider rimuove da AsyncStorage)
    // se usi navigation: navigation.navigate('Login')
  }


  useEffect(() => {
    console.log(
      User
    );

  }, [])

  return (
    <Popover placement="bottom" size="$5">
      {/* children = il tuo bottone/immagine profilo che apre il menù */}
      <Popover.Trigger asChild>{children}</Popover.Trigger>

      <Popover.Content
        borderWidth={1}
        borderColor="$borderColor"
        backgroundColor="$background"
        padding="$4"
        gap="$3"
        enterStyle={{ opacity: 0, scale: 0.9 }}
        animation="quick"
      >
        <Popover.Arrow borderWidth={1} borderColor="$borderColor" />

        <Text fontSize="$6" fontWeight="bold">
          {User?.username ?? 'Ospite'}
        </Text>

        <YStack gap="$2" minWidth={220}>
          {/* quando reintroduci export/import, qui due Button come prima */}
          <Button backgroundColor={colors.danger} color="#fff" onPress={doLogout}>
            Log out
          </Button>
        </YStack>
      </Popover.Content>
    </Popover>
  )
}