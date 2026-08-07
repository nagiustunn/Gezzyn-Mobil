import { create } from 'zustand';

export interface Activity {
  userId: string;
  userName: string;
  message: string;
  time: Date;
}

interface TripState {
  activities: Activity[];
  typingUsers: string[];

  addActivity: (userId: string, userName: string, message: string) => void;
  setTyping: (userName: string) => void;
  clearTyping: (userName: string) => void;
  clearActivities: () => void;
}

export const useTripStore = create<TripState>((set) => ({
  activities: [],
  typingUsers: [],

  addActivity: (userId, userName, message) =>
    set((s) => ({
      activities: [
        ...s.activities.slice(-49),
        { userId, userName, message, time: new Date() },
      ],
    })),

  setTyping: (userName) =>
    set((s) => ({
      typingUsers: s.typingUsers.includes(userName)
        ? s.typingUsers
        : [...s.typingUsers, userName],
    })),

  clearTyping: (userName) =>
    set((s) => ({
      typingUsers: s.typingUsers.filter((u) => u !== userName),
    })),

  clearActivities: () => set({ activities: [], typingUsers: [] }),
}));
