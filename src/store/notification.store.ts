import { create } from 'zustand'
import type { Notification } from '@/types'

const SEED: Notification[] = [
  { id: 'n1', type: 'leave', title: 'Leave Request', message: 'Sarah Chen submitted a leave request', read: false, createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString() },
  { id: 'n2', type: 'attendance', title: 'Attendance Alert', message: '15 employees marked late today', read: false, createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString() },
  { id: 'n3', type: 'payroll', title: 'Payroll Processing', message: 'Q4-A payroll cycle started', read: false, createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString() },
  { id: 'n4', type: 'system', title: 'New Employee', message: 'John Doe joined Engineering team', read: false, createdAt: new Date(Date.now() - 1000 * 60 * 240).toISOString() },
  { id: 'n5', type: 'alert', title: 'Regularization', message: '5 regularization requests pending review', read: true, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString() },
]

interface NotificationState {
  notifications: Notification[]
  unreadCount: number
  markRead: (id: string) => void
  markAllRead: () => void
  addNotification: (n: Notification) => void
}

export const useNotificationStore = create<NotificationState>()((set, get) => ({
  notifications: SEED,
  unreadCount: SEED.filter((n) => !n.read).length,

  markRead: (id) => {
    const updated = get().notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
    set({ notifications: updated, unreadCount: updated.filter((n) => !n.read).length })
  },

  markAllRead: () => {
    set({ notifications: get().notifications.map((n) => ({ ...n, read: true })), unreadCount: 0 })
  },

  addNotification: (n) => {
    const updated = [n, ...get().notifications]
    set({ notifications: updated, unreadCount: updated.filter((x) => !x.read).length })
  },
}))
