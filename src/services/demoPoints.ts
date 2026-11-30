import {
  supabaseChargePoints,
  supabaseGetPointBalance,
  supabaseGetPointTransactions,
} from "./supabaseService"
import { isSupabaseConfigured, supabase } from "../lib/supabase"

export type DemoPaymentMethod = "카카오페이" | "토스페이" | "신용카드 간편결제"

export type DemoPointCharge = {
  id: string
  amount: number
  paymentMethod: DemoPaymentMethod
  createdAt: string
  balanceAfter: number
  status: "데모 충전 완료"
}

export type DemoPointWallet = {
  balance: number
  charges: DemoPointCharge[]
}

const STORAGE_KEY = "shingu-point-wallet"
const INITIAL_WALLET: DemoPointWallet = { balance: 0, charges: [] }
const listeners = new Set<() => void>()

function isValidCharge(value: unknown): value is DemoPointCharge {
  if (!value || typeof value !== "object") return false
  const charge = value as Partial<DemoPointCharge>
  return (
    typeof charge.id === "string" &&
    Number.isSafeInteger(charge.amount) &&
    (charge.amount ?? 0) > 0 &&
    typeof charge.createdAt === "string" &&
    Number.isSafeInteger(charge.balanceAfter) &&
    charge.status === "데모 충전 완료" &&
    ["카카오페이", "토스페이", "신용카드 간편결제"].includes(
      charge.paymentMethod ?? "",
    )
  )
}

function readWallet(): DemoPointWallet {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return INITIAL_WALLET
    const parsed = JSON.parse(raw) as Partial<DemoPointWallet>
    if (
      !Number.isSafeInteger(parsed.balance) ||
      (parsed.balance ?? -1) < 0 ||
      !Array.isArray(parsed.charges) ||
      !parsed.charges.every(isValidCharge)
    ) {
      throw new Error("Invalid point wallet")
    }
    return parsed as DemoPointWallet
  } catch {
    localStorage.removeItem(STORAGE_KEY)
    return INITIAL_WALLET
  }
}

let snapshot = readWallet()

function publish(next: DemoPointWallet) {
  snapshot = next
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  listeners.forEach((listener) => listener())
}

export function getDemoPointWallet() {
  return snapshot
}

export function resetDemoPoints() {
  publish({ balance: 0, charges: [] })
}

export function subscribeDemoPointWallet(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function chargeDemoPoints(
  amount: number,
  paymentMethod: DemoPaymentMethod,
): DemoPointCharge {
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new Error("충전 금액이 올바르지 않습니다.")
  }

  const balanceAfter = snapshot.balance + amount
  if (!Number.isSafeInteger(balanceAfter)) {
    throw new Error("충전 후 잔액이 올바르지 않습니다.")
  }

  const charge: DemoPointCharge = {
    id: `point-charge-${Date.now()}-${crypto.randomUUID?.() ?? Math.random()}`,
    amount,
    paymentMethod,
    createdAt: new Date().toISOString(),
    balanceAfter,
    status: "데모 충전 완료",
  }
  publish({
    balance: balanceAfter,
    charges: [charge, ...snapshot.charges],
  })
  if (isSupabaseConfigured()) {
    supabaseChargePoints(
      "",
      amount,
      paymentMethod,
      snapshot.balance - amount,
    ).catch(console.warn)
  }
  return charge
}

export function refundDemoPoints(amount: number): DemoPointCharge | null {
  if (!Number.isSafeInteger(amount) || amount <= 0) return null
  const balanceAfter = snapshot.balance + amount
  const refundCharge: DemoPointCharge = {
    id: `point-refund-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    amount,
    paymentMethod: "카카오페이",
    createdAt: new Date().toISOString(),
    balanceAfter,
    status: "데모 충전 완료",
  }
  publish({
    balance: balanceAfter,
    charges: [refundCharge, ...snapshot.charges],
  })
  return refundCharge
}

export function deductDemoPoints(amount: number): number {
  if (!Number.isSafeInteger(amount) || amount <= 0) return snapshot.balance
  const nextBalance = Math.max(0, snapshot.balance - amount)
  publish({
    ...snapshot,
    balance: nextBalance,
  })
  return nextBalance
}

export async function syncPointWalletWithSupabase(userId?: string) {
  if (!isSupabaseConfigured()) return
  try {
    const [remoteBalance, remoteTxs] = await Promise.all([
      supabaseGetPointBalance(userId),
      supabaseGetPointTransactions(userId),
    ])
    if (remoteBalance !== null || remoteTxs.length > 0) {
      const runningBalance = remoteBalance ?? snapshot.balance
      const mappedCharges: DemoPointCharge[] = remoteTxs
        .filter((tx: any) => tx.type === "charge" || tx.type === "settlement")
        .map((tx: any) => ({
          id: String(tx.id),
          amount: Number(tx.amount) || 0,
          paymentMethod: "카카오페이" as DemoPaymentMethod,
          createdAt: tx.created_at || new Date().toISOString(),
          balanceAfter: runningBalance,
          status: "데모 충전 완료" as const,
        }))
      const nextCharges =
        mappedCharges.length > 0 ? mappedCharges : snapshot.charges
      if (
        runningBalance !== snapshot.balance ||
        JSON.stringify(nextCharges) !== JSON.stringify(snapshot.charges)
      ) {
        publish({
          balance: runningBalance,
          charges: nextCharges,
        })
      }
    }
  } catch (err) {
    console.warn("syncPointWalletWithSupabase warning:", err)
  }
}

let pointsRealtimeChannel: ReturnType<typeof supabase.channel> | null = null

function setupPointsRealtimeSubscription() {
  if (!isSupabaseConfigured() || typeof window === "undefined") return
  try {
    if (pointsRealtimeChannel) {
      void supabase.removeChannel(pointsRealtimeChannel)
      pointsRealtimeChannel = null
    }
    pointsRealtimeChannel = supabase
      .channel(`points-realtime-changes-${Date.now()}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "point_transactions" },
        () => {
          void syncPointWalletWithSupabase()
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "users" },
        () => {
          void syncPointWalletWithSupabase()
        },
      )
      .subscribe()
  } catch (err) {
    console.warn("points realtime setup warning:", err)
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return
    snapshot = readWallet()
    listeners.forEach((listener) => listener())
  })
  if (isSupabaseConfigured()) {
    void syncPointWalletWithSupabase()
    setupPointsRealtimeSubscription()
    supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") {
        setupPointsRealtimeSubscription()
        void syncPointWalletWithSupabase()
      }
    })
    window.addEventListener("focus", () => {
      void syncPointWalletWithSupabase()
    })
  }
}
