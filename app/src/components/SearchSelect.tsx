import React, { useEffect, useRef, useState } from 'react'
import { Platform, ScrollView, TextInput } from 'react-native'
import { Button, Input, Paragraph, Text, XStack, YStack } from 'tamagui'
import { Ionicons } from '@expo/vector-icons'

import { colors } from '../theme'

export interface SearchSelectOption {
  label: string
  value: string | number
  sub?: string
}

interface SearchSelectProps<T extends SearchSelectOption> {
  /** Field label rendered above the input */
  label?: string
  placeholder?: string
  /** Options — extra fields ride along and are returned by onPick */
  options: T[]
  /** When set, the input is replaced by a removable chip showing this text */
  selectedLabel?: string | null
  /** Called with the FULL option object on pick */
  onPick: (option: T) => void
  /** Called when the chip is tapped */
  onClear?: () => void
  disabled?: boolean
  /** Focus the input whenever the selection is cleared */
  autoFocus?: boolean
  /** Max height of the list in px */
  maxHeight?: number
  /** Max number of rows rendered */
  maxItems?: number
  emptyText?: string
  /** Show a `Use "<query>"` row when nothing matches exactly */
  allowCustom?: boolean
  onCustomSelect?: (text: string) => void
  renderIcon?: (option: T) => React.ReactNode
}

const ROW_HEIGHT = 44

// ---- Glass design tokens -------------------------------------------------
// colors.primary is #3880ff = rgb(56,128,255)
const glass = {
  fill: 'rgba(248,250,252,0.75)', // frosted input fill
  fillFocus: 'rgba(255,255,255,0.95)',
  panel: 'rgba(255,255,255,0.85)', // dropdown panel
  hairline: 'rgba(15,23,42,0.08)',
  edge: 'rgba(255,255,255,0.70)', // glass top-edge highlight
  tint: 'rgba(56,128,255,0.08)',
  tintStrong: 'rgba(56,128,255,0.14)',
  tintBorder: 'rgba(56,128,255,0.30)',
}
const ink = '#1e293b'
const inkStrong = '#0f172a'

// Real backdrop blur on web; native gets depth from fills + shadows instead
const webBlur = (px: number): any =>
  Platform.OS === 'web'
    ? {
        backdropFilter: `blur(${px}px) saturate(1.6)`,
        WebkitBackdropFilter: `blur(${px}px) saturate(1.6)`,
      }
    : undefined

const shadowSm: any = Platform.select({
  web: { boxShadow: '0 2px 8px rgba(15,23,42,0.06), inset 0 1px 0 rgba(255,255,255,0.9)' },
  ios: {
    shadowColor: inkStrong,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  android: { elevation: 2, shadowColor: inkStrong },
  default: {},
})

const shadowLg: any = Platform.select({
  web: { boxShadow: '0 16px 40px rgba(15,23,42,0.16), inset 0 1px 0 rgba(255,255,255,0.9)' },
  ios: {
    shadowColor: inkStrong,
    shadowOpacity: 0.16,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
  },
  android: { elevation: 8, shadowColor: inkStrong },
  default: {},
})

const shadowFocus: any = Platform.select({
  web: {
    boxShadow: '0 0 0 4px rgba(56,128,255,0.12), 0 4px 14px rgba(15,23,42,0.08)',
  },
  ios: {
    shadowColor: colors.primary,
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
  },
  android: { elevation: 3, shadowColor: colors.primary },
  default: {},
})

// Port of the old Ionic SearchSelect to React Native / Tamagui (web + iOS + Android),
// with a glassmorphism restyle: frosted translucent fills, backdrop blur on web,
// soft layered shadows, focus ring, subtle enter animation.
// Behavior adaptations from the Ionic original:
// - the list renders inline under the input instead of floating absolutely:
//   floating lists get clipped inside Sheet.ScrollView on RN/web
// - outside-click close uses a document listener on web; on native the list
//   closes on input blur, on pick, and on clear
// - scrollIntoView is approximated with ScrollView.scrollTo (fixed row height)
// - keyboard navigation (arrows + enter) via onKeyDown on web / onKeyPress on native
export default function SearchSelect<T extends SearchSelectOption>({
  label,
  placeholder = 'Search...',
  options,
  selectedLabel = null,
  onPick,
  onClear,
  disabled = false,
  autoFocus = false,
  maxHeight = 300,
  maxItems = 50,
  emptyText,
  allowCustom = false,
  onCustomSelect,
  renderIcon,
}: SearchSelectProps<T>) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [focused, setFocused] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const boxRef = useRef<any>(null)
  const inputRef = useRef<TextInput>(null)
  const listRef = useRef<ScrollView>(null)

  const filtered = (options || [])
    .filter((o) => !query || o.label.toLowerCase().includes(query.toLowerCase()))
    .slice(0, maxItems)

  const exactMatch = (options || []).some(
    (o) => o.label.toLowerCase() === query.trim().toLowerCase()
  )
  const showCustom = allowCustom && query.trim().length > 0 && !exactMatch

  // Reset whenever the selection changes (pick or clear), like the Ionic original
  useEffect(() => {
    setOpen(false)
    setQuery('')
    setSelectedIndex(-1)
    if (autoFocus && !selectedLabel && !disabled) {
      inputRef.current?.focus()
    }
  }, [selectedLabel])

  // Outside-click close — web only (there is no document on native)
  useEffect(() => {
    if (Platform.OS !== 'web') return
    const onDocClick = (ev: any) => {
      const el = boxRef.current
      if (el?.contains && !el.contains(ev.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  function pick(option: T) {
    onPick(option)
    setQuery('')
    setOpen(false)
    setSelectedIndex(-1)
  }

  function pickCustom() {
    onCustomSelect?.(query.trim())
    setQuery('')
    setOpen(false)
    setSelectedIndex(-1)
  }

  function scrollToIndex(index: number) {
    listRef.current?.scrollTo({ y: Math.max(0, index * ROW_HEIGHT), animated: true })
  }

  function handleKey(e: any) {
    const key = e?.nativeEvent?.key ?? e?.key
    if (key === 'ArrowDown') {
      e.preventDefault?.()
      setOpen(true)
      setSelectedIndex((prev) => {
        const next = Math.min(prev + 1, filtered.length - 1)
        scrollToIndex(next)
        return next
      })
    } else if (key === 'ArrowUp') {
      e.preventDefault?.()
      setSelectedIndex((prev) => {
        const next = Math.max(prev - 1, 0)
        scrollToIndex(next)
        return next
      })
    } else if (key === 'Enter' && selectedIndex >= 0) {
      e.preventDefault?.()
      const option = filtered[selectedIndex]
      if (option) pick(option)
    }
  }

  const showList =
    !disabled &&
    !selectedLabel &&
    open &&
    (filtered.length > 0 || showCustom || !!emptyText)

  return (
    <YStack gap="$2" ref={boxRef}>
      {label && (
        <Paragraph
          fontSize={12}
          fontWeight="600"
          color={colors.medium}
          letterSpacing={0.6}
          textTransform="uppercase"
        >
          {label}
        </Paragraph>
      )}

      {selectedLabel ? (
        // Selected: full-width frosted field (same shape as the input).
        // Only the X button clears — the label itself is not pressable.
        <XStack
          alignItems="center"
          gap="$2"
          height={48}
          borderWidth={1}
          borderColor={glass.tintBorder}
          borderRadius={14}
          paddingLeft="$3"
          paddingRight="$2"
          backgroundColor={glass.tint}
          opacity={disabled ? 0.5 : 1}
          style={[webBlur(12), shadowSm]}
        >
          <Text
            flex={1}
            color={colors.primary}
            fontWeight="600"
            numberOfLines={1}
          >
            {selectedLabel}
          </Text>
          <Button
            unstyled
            width={28}
            height={28}
            borderRadius={999}
            alignItems="center"
            justifyContent="center"
            backgroundColor="rgba(56,128,255,0.15)"
            hoverStyle={{ backgroundColor: glass.tintStrong }}
            pressStyle={{ backgroundColor: glass.tintStrong, scale: 0.92 }}
            accessibilityLabel="Clear selection"
            disabled={disabled}
            onPress={onClear}
          >
            <Ionicons name="close" size={16} color={colors.primary} />
          </Button>
        </XStack>
      ) : (
        // Frosted search field with focus ring — a single Tamagui Input:
        // the frame, icon and text are one component (icon prop), no wrapper
        <Input
          ref={inputRef}
          icon={
            <Ionicons
              name="search"
              size={17}
              color={focused ? colors.primary : colors.medium}
            />
          }
          gap="$2"
          height={48}
          borderWidth={1}
          borderColor={focused ? colors.primary : glass.hairline}
          borderRadius={14}
          paddingHorizontal="$3"
          backgroundColor={focused ? glass.fillFocus : glass.fill}
          opacity={disabled ? 0.5 : 1}
          style={[webBlur(12), focused ? shadowFocus : shadowSm]}
          hoverStyle={{
            borderColor: focused ? colors.primary : 'rgba(56,128,255,0.35)',
          }}
          color={inkStrong}
          placeholderTextColor={colors.medium}
          placeholder={placeholder}
          value={query}
          editable={!disabled}
          onFocus={() => {
            if (disabled) return
            setFocused(true)
            setOpen(true)
          }}
          onChangeText={(t) => {
            setQuery(t)
            setOpen(true)
            setSelectedIndex(-1)
          }}
          onBlur={() => {
            setFocused(false)
            // Native only: on web, blur fires before row clicks and would
            // unmount the list — web uses the document listener instead
            if (Platform.OS !== 'web') setOpen(false)
          }}
          {...(Platform.OS === 'web'
            ? ({ onKeyDown: handleKey } as any)
            : { onKeyPress: handleKey })}
        />
      )}

      {showList && (
        // Frosted dropdown panel — slides/fades in
        <YStack
          borderWidth={1}
          borderColor={glass.hairline}
          borderRadius={16}
          padding="$2"
          backgroundColor={glass.panel}
          style={[webBlur(20), shadowLg]}
          animation="quick"
          enterStyle={{ opacity: 0, y: -8, scale: 0.98 }}
        >
          <ScrollView
            ref={listRef}
            style={{ maxHeight }}
            keyboardShouldPersistTaps="handled"
          >
            <YStack gap="$1">
              {filtered.map((option, idx) => {
                const highlighted = idx === selectedIndex
                return (
                  <Button
                    key={String(option.value)}
                    unstyled
                    flexDirection="row"
                    alignItems="center"
                    gap="$2"
                    paddingHorizontal="$3"
                    paddingVertical="$2"
                    minHeight={ROW_HEIGHT}
                    borderRadius={10}
                    justifyContent="flex-start"
                    backgroundColor={highlighted ? glass.tintStrong : 'transparent'}
                    hoverStyle={{ backgroundColor: glass.tint }}
                    pressStyle={{ backgroundColor: glass.tintStrong }}
                    onPress={() => pick(option)}
                  >
                    {renderIcon?.(option)}
                    <Text flex={1} color={ink} fontWeight={highlighted ? '600' : '400'}>
                      {option.label}
                    </Text>
                    {option.sub ? (
                      <Text fontSize={12} color={colors.medium}>
                        {option.sub}
                      </Text>
                    ) : null}
                  </Button>
                )
              })}

              {showCustom && (
                <Button
                  unstyled
                  flexDirection="row"
                  alignItems="center"
                  gap="$2"
                  paddingHorizontal="$3"
                  paddingVertical="$2"
                  minHeight={ROW_HEIGHT}
                  borderRadius={10}
                  justifyContent="flex-start"
                  backgroundColor={glass.tint}
                  hoverStyle={{ backgroundColor: glass.tintStrong }}
                  pressStyle={{ backgroundColor: glass.tintStrong }}
                  onPress={pickCustom}
                >
                  <Ionicons name="add-circle-outline" size={18} color={colors.primary} />
                  <Text color={colors.primary} fontWeight="600">
                    Use "{query.trim()}"
                  </Text>
                </Button>
              )}

              {filtered.length === 0 && !showCustom && emptyText && (
                <Text
                  color={colors.medium}
                  paddingVertical="$4"
                  fontSize={13}
                  textAlign="center"
                >
                  {emptyText}
                </Text>
              )}
            </YStack>
          </ScrollView>
        </YStack>
      )}
    </YStack>
  )
}
