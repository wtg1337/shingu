import { defaultBlockedUsers, defaultSafetyReports } from "../data/demoData"
import type { BlockedUser, SafetyReport } from "../types/domain"
import {
  readDemoList,
  readDemoValue,
  writeDemoData,
} from "./demoStore"
import {
  supabaseGetBlockedUsers,
  supabaseGetSafetyReports,
  supabaseSubmitSafetyReport,
  supabaseUnblockUser,
} from "./supabaseService"
import { isSupabaseConfigured } from "../lib/supabase"

const REPORTS_KEY = "safety-reports"
const BLOCKED_KEY = "blocked-users"
const safetyListeners = new Set<() => void>()

function notifySafetyListeners() {
  safetyListeners.forEach((listener) => listener())
}

export function subscribeSafety(listener: () => void) {
  safetyListeners.add(listener)
  return () => {
    safetyListeners.delete(listener)
  }
}

export function getSafetyReports() {
  const local =
    readDemoValue(REPORTS_KEY) === null
      ? defaultSafetyReports
      : readDemoList<SafetyReport>(REPORTS_KEY)
  if (isSupabaseConfigured()) {
    void supabaseGetSafetyReports().then((remote) => {
      if (
        remote.length > 0 &&
        JSON.stringify(remote) !== JSON.stringify(local)
      ) {
        writeDemoData(REPORTS_KEY, remote)
        notifySafetyListeners()
      }
    })
  }
  return local
}

export function submitSafetyReport(report: SafetyReport) {
  const updated = [report, ...getSafetyReports()]
  writeDemoData(REPORTS_KEY, updated)
  notifySafetyListeners()
  if (isSupabaseConfigured()) {
    supabaseSubmitSafetyReport(report).catch(console.warn)
  }
  return updated
}

export function getBlockedUsers() {
  const local =
    readDemoValue(BLOCKED_KEY) === null
      ? defaultBlockedUsers
      : readDemoList<BlockedUser>(BLOCKED_KEY)
  if (isSupabaseConfigured()) {
    void supabaseGetBlockedUsers().then((remote) => {
      if (
        remote.length > 0 &&
        JSON.stringify(remote) !== JSON.stringify(local)
      ) {
        writeDemoData(BLOCKED_KEY, remote)
        notifySafetyListeners()
      }
    })
  }
  return local
}

export function unblockDemoUser(userId: string) {
  const updated = getBlockedUsers().filter((user) => user.id !== userId)
  writeDemoData(BLOCKED_KEY, updated)
  notifySafetyListeners()
  if (isSupabaseConfigured()) {
    supabaseUnblockUser(userId).catch(console.warn)
  }
  return updated
}
