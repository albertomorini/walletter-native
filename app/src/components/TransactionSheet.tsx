import React, { useEffect, useState } from 'react'
import { Platform } from 'react-native'
import { Button, Input, Paragraph, Sheet, XStack, YStack } from 'tamagui'
import DateTimePicker from '@react-native-community/datetimepicker'
import { Ionicons } from '@expo/vector-icons'
import dayjs from 'dayjs'

import { useWalletter } from '../context/WalletterContext'
import { colors } from '../theme'
import {
  movementMergeMovementPost,
  categoriesListCategoryGet,
  CategoryOut,
} from '../api/generated'
import SearchSelect from './SearchSelect'
import type { SearchSelectOption } from './SearchSelect'

interface TransactionForm {
  amount: string
  date: Date
  isOutcome: boolean
  title: string
  categoryId: number | null
}

const emptyForm: TransactionForm = {
  amount: '',
  date: new Date(),
  isOutcome: true,
  title: '',
  categoryId: null,
}

type CategoryOption = SearchSelectOption & { category: CategoryOut }

// Add/edit a transaction — global modal driven by WalletterContext.
// Any component can open it via: const { openTransactionSheet } = useWalletter()
//   openTransactionSheet(null)           → add new
//   openTransactionSheet(transaction)    → edit existing
export default function TransactionSheet() {
  const {
    User,
    EnvSelected,
    transactionSheetOpen,
    editingTransaction,
    closeTransactionSheet,
    loadAllTransactions,
    transactions,
  } = useWalletter()

  // Form state (unified)
  const [form, setForm] = useState<TransactionForm>(emptyForm)
  const [showPicker, setShowPicker] = useState(false)
  const [saving, setSaving] = useState(false)

  // Categories for the select
  const [categories, setCategories] = useState<CategoryOut[]>([])

  const editing = editingTransaction != null

  // Populate form when opening for edit, reset when opening for new
  useEffect(() => {
    if (!transactionSheetOpen) return

    if (editingTransaction) {
      setForm({
        amount: String(editingTransaction.Amount),
        date: dayjs(editingTransaction.Date).toDate(),
        isOutcome: editingTransaction.IsOutcome,
        title: editingTransaction.Title,
        categoryId: editingTransaction.CategoryId,
      })
    } else {
      setForm(emptyForm)
    }
    setShowPicker(false)
    loadCategories()
  }, [transactionSheetOpen, editingTransaction])

  async function loadCategories() {
    try {
      const res = await categoriesListCategoryGet()
      if (res.status === 200 && Array.isArray(res.data)) {
        setCategories(res.data)
      }
    } catch (err) {
      console.log('loadCategories error:', err)
    }
  }

  // Unique titles from past transactions, for the select
  const allTitles = [...new Set(transactions.map((t) => t.Title).filter(Boolean))]

  const selectedCategory = categories.find((c) => c.id === form.categoryId) ?? null

  const categoryOptions: CategoryOption[] = categories.map((c, i) => ({
    label: c.title ?? '',
    value: c.id ?? i,
    category: c,
  }))

  const titleOptions: SearchSelectOption[] = allTitles.map((t) => ({
    label: t,
    value: t,
  }))

  async function save() {
    if (!form.amount || isNaN(parseFloat(form.amount))) return
    if (EnvSelected == null || User == null) return
    if (form.categoryId == null) return

    setSaving(true)
    try {
      const body = {
        id: editingTransaction ? parseInt(editingTransaction._id) : null,
        owner_id: User.id ?? 0,
        amount: parseFloat(form.amount),
        date: dayjs(form.date).format('YYYY-MM-DD'),
        is_outcome: form.isOutcome,
        category_id: form.categoryId,
        title: form.title || null,
      }

      const res = await movementMergeMovementPost(body)
      if (res.status === 200) {
        await loadAllTransactions()
        closeTransactionSheet()
      } else {
        console.log('save failed:', res.status)
      }
    } catch (err) {
      console.log('save error:', err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Sheet
        modal
        open={transactionSheetOpen}
        onOpenChange={(open) => {
          if (!open) closeTransactionSheet()
        }}
        snapPoints={[92]}
        dismissOnSnapToBottom
        animation="quick"
      >
        <Sheet.Overlay />
        <Sheet.Frame padding="$4" gap="$3" backgroundColor="$background">
          <Sheet.Handle />

          <XStack alignItems="center" justifyContent="space-between">
            <Button
              size="$3"
              backgroundColor={colors.danger}
              color="#fff"
              onPress={closeTransactionSheet}
            >
              CANCEL
            </Button>
            <Paragraph fontWeight="bold" fontSize="$6">
              {editing ? 'Edit transaction' : 'Add a transaction'}
            </Paragraph>
            <Button
              size="$3"
              backgroundColor={colors.success}
              color="#fff"
              disabled={saving}
              opacity={saving ? 0.6 : 1}
              onPress={save}
            >
              {saving ? '...' : 'SAVE'}
            </Button>
          </XStack>

          <Sheet.ScrollView flex={1}>
            <YStack gap="$3" paddingBottom="$4">
              {/* Category — key remounts the select for fresh state on each sheet open */}
              <SearchSelect<CategoryOption>
                key={`category-${transactionSheetOpen}`}
                label="Category"
                placeholder="Search category..."
                options={categoryOptions}
                selectedLabel={selectedCategory?.title ?? null}
                onPick={(opt) =>
                  setForm((f) => ({ ...f, categoryId: opt.category.id ?? null }))
                }
                onClear={() => setForm((f) => ({ ...f, categoryId: null }))}
                emptyText="No categories found"
                renderIcon={(opt) =>
                  opt.category.icon ? (
                    <Ionicons
                      name={opt.category.icon as any}
                      size={16}
                      color={opt.category.color ?? colors.medium}
                    />
                  ) : null
                }
              />

              {/* Title — allows typing a custom value too */}
              <SearchSelect<SearchSelectOption>
                key={`title-${transactionSheetOpen}`}
                label="Title"
                placeholder="Search or type new..."
                options={titleOptions}
                selectedLabel={form.title || null}
                onPick={(opt) => setForm((f) => ({ ...f, title: opt.label }))}
                onClear={() => setForm((f) => ({ ...f, title: '' }))}
                emptyText="No titles yet — type to add one"
                allowCustom
                onCustomSelect={(text) => setForm((f) => ({ ...f, title: text }))}
              />

              {/* Amount */}
              <YStack gap="$1">
                <Paragraph fontWeight="bold">Amount</Paragraph>
                <Input
                  keyboardType="decimal-pad"
                  inputMode="decimal"
                  placeholder="0"
                  value={form.amount}
                  onChangeText={(t) => {
                    let cleaned = t.replace(/[^0-9.]/g, '')
                    const dot = cleaned.indexOf('.')
                    if (dot !== -1) {
                      cleaned = cleaned.slice(0, dot + 1) + cleaned.slice(dot + 1).replace(/\./g, '')
                    }
                    setForm((f) => ({ ...f, amount: cleaned }))
                  }}
                />
              </YStack>

              {/* Date */}
              <YStack gap="$1">
                <Paragraph fontWeight="bold">Date</Paragraph>
                {Platform.OS === 'web' ? (
                  <input
                    type="date"
                    value={dayjs(form.date).format('YYYY-MM-DD')}
                    onChange={(e) => {
                      const d = dayjs(e.target.value)
                      if (d.isValid()) setForm((f) => ({ ...f, date: d.toDate() }))
                    }}
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: '10px 12px',
                      fontSize: 16,
                      border: '1px solid #ccc',
                      borderRadius: 8,
                      backgroundColor: '#fff',
                    }}
                  />
                ) : (
                  <>
                    <Button
                      justifyContent="flex-start"
                      borderWidth={1}
                      borderColor="$borderColor"
                      onPress={() => setShowPicker(true)}
                    >
                      {dayjs(form.date).format('DD/MM/YYYY')}
                    </Button>
                    {showPicker && Platform.OS === 'ios' && (
                      <YStack gap="$2">
                        <DateTimePicker
                          value={form.date}
                          mode="date"
                          display="spinner"
                          onChange={(_event, d) => {
                            if (d) setForm((f) => ({ ...f, date: d }))
                          }}
                        />
                        <Button size="$3" onPress={() => setShowPicker(false)}>
                          Done
                        </Button>
                      </YStack>
                    )}
                  </>
                )}
              </YStack>

              {/* Outcome / Income */}
              <XStack gap="$2">
                <Button
                  flex={1}
                  fontWeight="bold"
                  borderWidth={1}
                  borderColor={colors.danger}
                  backgroundColor={form.isOutcome ? colors.danger : '$background'}
                  color={form.isOutcome ? '#fff' : colors.danger}
                  onPress={() => setForm((f) => ({ ...f, isOutcome: true }))}
                >
                  Outcome
                </Button>
                <Button
                  flex={1}
                  fontWeight="bold"
                  borderWidth={1}
                  borderColor={colors.success}
                  backgroundColor={!form.isOutcome ? colors.success : '$background'}
                  color={!form.isOutcome ? '#fff' : colors.success}
                  onPress={() => setForm((f) => ({ ...f, isOutcome: false }))}
                >
                  Income
                </Button>
              </XStack>
            </YStack>
          </Sheet.ScrollView>
        </Sheet.Frame>
      </Sheet>

      {/* Android: the native dialog must mount OUTSIDE the Sheet's RN Modal,
        otherwise it opens behind the modal window and nothing appears to happen */}
      {showPicker && Platform.OS === 'android' && (
        <DateTimePicker
          value={form.date}
          mode="date"
          display="default"
          onChange={(event, d) => {
            setShowPicker(false)
            if (event.type === 'set' && d) {
              setForm((f) => ({ ...f, date: d }))
            }
          }}
        />
      )}
    </>
  )
}
