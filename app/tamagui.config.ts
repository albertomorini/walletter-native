import { createTamagui } from 'tamagui'
import { config as defaultConfig } from '@tamagui/config/v3'

const config = createTamagui(defaultConfig)

export type Conf = typeof config

declare module 'tamagui' {
  // eslint-disable-next-line @typescript-eslint/no-empty-interface
  interface TamaguiCustomConfig extends Conf {}
}

export default config
