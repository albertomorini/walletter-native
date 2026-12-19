import React from 'react'
import { Button, Sheet, Text, XStack } from 'tamagui'
import { Ionicons } from '@expo/vector-icons'

import { colors } from '../theme'

interface AppModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    title?: string
    children: React.ReactNode
}

export default function AppModal({ open, onOpenChange, title, children }: AppModalProps) {
    return (
        <Sheet modal open={open} onOpenChange={onOpenChange} snapPoints={[50]} dismissOnSnapToBottom>
            <Sheet.Overlay />
            <Sheet.Frame padding="$4" gap="$3" backgroundColor="$background">
                <Sheet.Handle />
                <XStack alignItems="center" justifyContent="space-between">
                    <Text fontWeight="bold" fontSize="$6" flex={1}>
                        {title}
                    </Text>
                    <Button unstyled onPress={() => onOpenChange(false)} padding="$1">
                        <Ionicons name="close" size={24} color={colors.medium} />
                    </Button>
                </XStack>
                {children}
            </Sheet.Frame>
        </Sheet>
    )
}
