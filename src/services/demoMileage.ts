import type { Role } from "../types/domain"

const balanceKey = (accountId: string, role: Role) =>
  `shingu-mileage-balance-${accountId}-${role}`
const memberCodeKey = (accountId: string, role: Role) =>
  `shingu-mileage-member-code-${accountId}-${role}`

export function getDemoMileageBalance(accountId: string, role: Role) {
  const fallback = 0
  try {
    const stored = localStorage.getItem(balanceKey(accountId, role))
    if (stored === null) {
      localStorage.setItem(balanceKey(accountId, role), String(fallback))
      return fallback
    }
    const balance = Number(stored)
    return Number.isSafeInteger(balance) && balance >= 0 ? balance : fallback
  } catch {
    return fallback
  }
}

function hashAccountDeterministic(input: string): string {
  let hash = 2166136261
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0).toString(36).toUpperCase().padStart(7, "0").slice(0, 7)
}

export function getOrCreateMileageMemberCode(
  accountId: string,
  role: Role,
) {
  const cleanAccountId = (accountId || "").trim()
  const key = memberCodeKey(cleanAccountId, role)
  try {
    const accountPart =
      cleanAccountId
        .replace(/[^a-zA-Z0-9]/g, "")
        .toUpperCase()
        .slice(0, 8) || "MEMBER"
    const deterministicPart = hashAccountDeterministic(
      `${cleanAccountId.toLowerCase()}:${role}`,
    )
    const code = `SG${role === "driver" ? "D" : "R"}-${accountPart}-${deterministicPart}`
    localStorage.setItem(key, code)
    return code
  } catch {
    return ""
  }
}
