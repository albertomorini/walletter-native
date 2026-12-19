import { useEffect, useState } from "react"
import { ScrollView } from "react-native"
import { envListEnvsGet, evsMergeEnvPost, EnvOut } from "../api/generated";
import { Button, Input, Popover, Text, XStack, YStack } from "tamagui";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useWalletter } from "../context/WalletterContext";
import { colors } from "../theme";
import AppModal from "./AppModal";

export default function EnvironmentSelector() {

    const [envs, setEnvs] = useState<EnvOut[]>([])
    const [selected, setSelected] = useState<EnvOut | null>(null)
    const [search, setSearch] = useState("")
    const [open, setOpen] = useState(false)
    const [addUserEnv, setAddUserEnv] = useState<EnvOut | null>(null)
    const ctx = useWalletter()

    // runtime User object has `id` from the API, though types.ts doesn't declare it
    const userId = (ctx?.User as any)?.id as number | undefined

    async function get_envs() {
        if (!userId) return
        const res = await envListEnvsGet({ user_id: userId })
        if (res.status === 200) {
            setEnvs(res.data || [])
        }
    }

    async function new_env(name: string) {
        if (!userId || !name.trim()) return
        const res = await evsMergeEnvPost({ name: name.trim(), owner_id: userId })
        if (res.status === 200) {
            setSearch("")
            await get_envs()
        }
    }

    useEffect(() => {
        get_envs()
    }, [userId])

    const filtered = envs.filter(e =>
        e.name?.toLowerCase().includes(search.toLowerCase())
    )

    const exactMatch = envs.some(e => e.name?.toLowerCase() === search.trim().toLowerCase())
    const showCreate = search.trim().length > 0 && !exactMatch

    return (
        <>
            <Popover open={open} onOpenChange={setOpen} placement="bottom" size="$5">
                <Popover.Trigger asChild>
                    <Button
                        backgroundColor={colors.dark}
                        color="#fff"
                        borderWidth={0}
                        height="$4"
                        paddingHorizontal="$3"
                        iconAfter={<Ionicons name="chevron-down" size={14} color="#fff" />}
                        onPress={() => setOpen(true)}
                    >
                        {selected?.name ?? "Env"}
                    </Button>
                </Popover.Trigger>

                <Popover.Content
                    borderWidth={1}
                    borderColor="$borderColor"
                    backgroundColor="$background"
                    padding="$3"
                    gap="$2"
                    enterStyle={{ opacity: 0, scale: 0.95 }}
                    animation="quick"
                    minWidth={240}
                >
                    <Popover.Arrow borderWidth={1} borderColor="$borderColor" />

                    <Input
                        placeholder="Search or create..."
                        value={search}
                        onChangeText={setSearch}
                        size="$3"
                        autoFocus
                    />

                    <ScrollView style={{ maxHeight: 220 }}>
                        <YStack gap="$1">
                            {filtered.map((env) => {
                                const isSelected = selected?.id === env.id
                                return (
                                    <XStack key={env.id} alignItems="center" gap="$1">
                                        {/* left: select this env */}
                                        <Button
                                            unstyled
                                            flex={1}
                                            flexDirection="row"
                                            alignItems="center"
                                            gap="$2"
                                            padding="$2"
                                            borderRadius="$2"
                                            justifyContent="flex-start"
                                            backgroundColor={isSelected ? "$backgroundHover" : "transparent"}
                                            onPress={() => {
                                                setSelected(env)
                                                setOpen(false)
                                                setSearch("")
                                                ctx?.setEnvSelected(env.id)
                                                
                                            }}
                                        >
                                            <MaterialCommunityIcons
                                                name="palm-tree"
                                                size={18}
                                                color={isSelected ? colors.primary : colors.medium}
                                            />
                                            <Text flex={1} fontWeight={isSelected ? "bold" : "normal"}>
                                                {env.name}
                                            </Text>
                                            {isSelected && (
                                                <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
                                            )}
                                        </Button>

                                        {/* right: add user to this env */}
                                        <Button
                                            unstyled
                                            padding="$2"
                                            borderRadius="$2"
                                            onPress={() => {
                                                setOpen(false)
                                                setAddUserEnv(env)
                                            }}
                                        >
                                            <Ionicons name="person-add-outline" size={16} color={colors.medium} />
                                        </Button>
                                    </XStack>
                                )
                            })}

                            {showCreate && (
                                <Button
                                    unstyled
                                    flexDirection="row"
                                    alignItems="center"
                                    gap="$2"
                                    padding="$2"
                                    borderRadius="$2"
                                    justifyContent="flex-start"
                                    onPress={async () => {
                                        await new_env(search)
                                        setOpen(false)
                                    }}
                                >
                                    <Ionicons name="add-circle-outline" size={16} color={colors.primary} />
                                    <Text color={colors.primary} fontWeight="bold">
                                        Create "{search.trim()}"
                                    </Text>
                                </Button>
                            )}

                            {filtered.length === 0 && !showCreate && (
                                <Text color={colors.medium} padding="$2" textAlign="center">
                                    No environments
                                </Text>
                            )}
                        </YStack>
                    </ScrollView>
                </Popover.Content>
            </Popover>

            <AppModal
                open={addUserEnv !== null}
                onOpenChange={(o) => { if (!o) setAddUserEnv(null) }}
                title={`Add user to "${addUserEnv?.name ?? ""}"`}
            >
                <Text color={colors.medium}>User search and invite coming soon.</Text>
            </AppModal>
        </>
    )
}
