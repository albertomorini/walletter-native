import React, { useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Button, Card, Heading, Input, Paragraph, Switch, Text, XStack, YStack } from 'tamagui'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { bodyUser, doRequest } from '../api/client'
import { useWalletter } from '../context/WalletterContext'
import { colors } from '../theme'
import { registerNewUserUserPost } from '../api/generated'

export default function LoginScreen() {
  const { setUser } = useWalletter()
  const insets = useSafeAreaInsets()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLogin, setIsLogin] = useState(true) // false => sign up
  const [remember, setRemember] = useState(true)
  const [message, setMessage] = useState<string | null>(null)

  async function processCredentials() {
    if (!email || !password) return
    registerNewUserUserPost({
      email: email,
      password: password
    })
    try {
      // // login or sign up — the server returns the JWT inside usr.token
      // const res = await doRequest(isLogin ? 'getAuth' : 'user', bodyUser(email, password))

      // const json = await res.json()
      // if (json.usr != null && json.usr.token) {
      //   const user = { Email: email, Token: json.usr.token }
      //   setUser(user)
      //   if (remember) await AsyncStorage.setItem('User', JSON.stringify(user))
      // } else {
      //   flash('User not found')
      // }
    } catch (err) {
      console.log(err)
      flash('Error doing the login... retry')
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
