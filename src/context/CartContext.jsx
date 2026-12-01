import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { addDaysISO, priceForDays, rentalDays, todayISO } from '../lib/format'

const STORAGE_KEY = 'projectbox.cart'
const CartContext = createContext(null)

const defaultDates = () => {
  const start = todayISO()
  return { startDate: start, endDate: addDaysISO(start, 6) }
}

function readCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || !Array.isArray(parsed.items)) return null
    return parsed
  } catch {
    return null
  }
}

export function CartProvider({ children }) {
  const initial = readCart()
  const [items, setItems] = useState(initial?.items ?? [])
  const [startDate, setStartDate] = useState(initial?.startDate || defaultDates().startDate)
  const [endDate, setEndDate] = useState(initial?.endDate || defaultDates().endDate)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, startDate, endDate }))
    } catch {
      /* storage may be full or blocked */
    }
  }, [items, startDate, endDate])

  const addItem = useCallback((product, quantity = 1) => {
    setItems((list) => {
      const existing = list.find((item) => item.productId === product.id)
      if (existing) {
        return list.map((item) =>
          item.productId === product.id
            ? {
                ...item,
                quantity: Math.min(
                  product.totalStock ?? item.quantity + quantity,
                  item.quantity + quantity,
                ),
              }
            : item,
        )
      }
      return [
        ...list,
        {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          image: product.image,
          dailyPrice: product.dailyPrice,
          weeklyPrice: product.weeklyPrice,
          deposit: product.deposit,
          totalStock: product.totalStock,
          availableNow: product.availableNow ?? product.totalStock,
          quantity,
        },
      ]
    })
  }, [])

  const removeItem = useCallback((productId) => {
    setItems((list) => list.filter((item) => item.productId !== productId))
  }, [])

  const setQuantity = useCallback((productId, quantity) => {
    setItems((list) =>
      list.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.max(1, Math.min(item.totalStock || 10, quantity)) }
          : item,
      ),
    )
  }, [])

  const clear = useCallback(() => {
    setItems([])
  }, [])

  const setDates = useCallback((nextStart, nextEnd) => {
    if (nextStart) setStartDate(nextStart)
    if (nextEnd) setEndDate(nextEnd)
  }, [])

  const days = rentalDays(startDate, endDate)
  const totals = useMemo(() => {
    const rentalAmount = items.reduce(
      (sum, item) => sum + priceForDays(Math.max(1, days), item.dailyPrice, item.weeklyPrice) * item.quantity,
      0,
    )
    const depositAmount = items.reduce((sum, item) => sum + item.deposit * item.quantity, 0)
    return {
      days: Math.max(1, days),
      rentalAmount,
      depositAmount,
      additionalCharges: 0,
      total: rentalAmount + depositAmount,
    }
  }, [items, days])

  const value = useMemo(
    () => ({
      items,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      startDate,
      endDate,
      datesValid: days > 0 && startDate >= todayISO(),
      addItem,
      removeItem,
      setQuantity,
      setDates,
      clear,
      ...totals,
    }),
    [items, startDate, endDate, addItem, removeItem, setQuantity, setDates, clear, totals, days],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside CartProvider')
  return context
}
