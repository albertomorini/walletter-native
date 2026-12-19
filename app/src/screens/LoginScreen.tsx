import React, { useState } from 'react'
import { Button, Card, Heading, Input, Paragraph, Switch, Text, XStack, YStack } from 'tamagui'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useWalletter } from '../context/WalletterContext'
import { colors } from '../theme'
import { authGetJwtAuthPost, getInfoUserUserGet, registerNewUserUserPost, registerNewUserUserPostResponse200 } from '../api/generated'
import { User } from '../types'
import { AuthSession, setAuth } from '../api/authStore'

export default function LoginScreen() {
  const { setUser } = useWalletter()
  const insets = useSafeAreaInsets()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLogin, setIsLogin] = useState(true) // false => sign up
  const [remember, setRemember] = useState(true)
  const [message, setMessage] = useState<string | null>(null)

  async function get_info_user(email: string): Promise<User> {
    const res = await getInfoUserUserGet({ useremail: email })

    if (res.status !== 200) {
      throw new Error(`Impossibile caricare l'utente (${res.status})`)
    }
    return res.data as User   // cast finché /user GET non ha response_model
  }


  async function processCredentials() {
    if (!email || !password) return

    if (isLogin) {
      const loginRes = await authGetJwtAuthPost({ email, password })


      if (loginRes.status === 401) {
        flash('Registrato, ma il login è fallito')
        return
      } else if (!loginRes.ok) {
        flash("Utente non registrato")
        return
      }

      await setAuth(loginRes.data.usr as AuthSession)   // non setToken con cast parziale
      const info = await get_info_user(email)
      await setUser(info)
      navigation.replace('Home')

    } else {
      const res = await registerNewUserUserPost({ email, password })

      if (res.status !== 200) {
        flash('Error doing the signup... retry')
        return
      }

      // il tuo backend su /user POST non ritorna il token:
      // quindi fai subito il login automatico
      const loginRes = await authGetJwtAuthPost({ email, password })
      if (loginRes.status !== 200) {
        flash('Registrato, ma il login è fallito')
        return
      }
      await setAuth(loginRes.data.usr as AuthSession)   // non setToken con cast parziale

      const info = await get_info_user(email)
      await setUser(info)
      navigation.replace('Home')
    }
  }

  function flash(msg: string) {
    setMessage(msg)
    setTimeout(() => setMessage(null), 2500)
  }

  return (
    <YStack flex={1} backgroundColor="$background" justifyContent="center" padding="$4" paddingTop={insets.top + 24}>
      <Card bordered padding="$4" gap="$3" maxWidth={480} width="100%" alignSelf="center">
        <Heading size="$8" textAlign="center">Walletter</Heading>

        <XStack borderWidth={1} borderColor={colors.dark} borderRadius="$4" overflow="hidden">
          <Button
            flex={1}
            borderRadius={0}
            backgroundColor={isLogin ? colors.dark : '$background'}
            color={isLogin ? '#fff' : colors.dark}
            onPress={() => setIsLogin(true)}
          >
            Login
          </Button>
          <Button
            flex={1}
            borderRadius={0}
            backgroundColor={!isLogin ? colors.dark : '$background'}
            color={!isLogin ? '#fff' : colors.dark}
            onPress={() => setIsLogin(false)}
          >
            Sign up
          </Button>
        </XStack>

        <YStack gap="$1">
          <Paragraph fontWeight="bold">Email</Paragraph>
          <Input
            placeholder="Email"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
        </YStack>

        <YStack gap="$1">
          <Paragraph fontWeight="bold">Password</Paragraph>
          <Input
            placeholder={isLogin ? 'Password' : 'Pick a strong one'}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={processCredentials}
          />
        </YStack>

        <XStack alignItems="center" justifyContent="flex-end" gap="$2">
          <Switch checked={remember} onCheckedChange={setRemember} backgroundColor={remember ? colors.primary : colors.light}>
            <Switch.Thumb />
          </Switch>
          <Text>Remember me</Text>
        </XStack>

        <Button backgroundColor={colors.dark} color="#fff" onPress={processCredentials}>
          {isLogin ? 'Login' : 'Sign up'}
        </Button>

        {message != null && (
          <Text color={colors.danger} textAlign="center">
            {message}
          </Text>
        )}
      </Card>
    </YStack>
  )
}
