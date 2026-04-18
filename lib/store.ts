"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  ActivityInput,
  AwardInput,
  PlannerEntry,
  UserProfile,
} from "./types";

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

interface State {
  profile: UserProfile;
  activities: ActivityInput[];
  awards: AwardInput[];
  savedOpportunityIds: string[];
  planner: PlannerEntry[];

  setProfile: (p: Partial<UserProfile>) => void;
  resetProfile: () => void;

  addActivity: (a: Omit<ActivityInput, "id">) => void;
  updateActivity: (id: string, patch: Partial<ActivityInput>) => void;
  removeActivity: (id: string) => void;

  addAward: (a: Omit<AwardInput, "id">) => void;
  updateAward: (id: string, patch: Partial<AwardInput>) => void;
  removeAward: (id: string) => void;

  toggleSavedOpportunity: (oppId: string) => void;

  addPlannerEntry: (p: Omit<PlannerEntry, "id" | "createdAt">) => void;
  updatePlannerEntry: (id: string, patch: Partial<PlannerEntry>) => void;
  removePlannerEntry: (id: string) => void;
}

const defaultProfile = (): UserProfile => ({
  id: uid(),
  createdAt: new Date().toISOString(),
  intendedInterestTags: [],
  intendedMajorTags: [],
  narrativeTags: [],
});

export const useAppStore = create<State>()(
  persist(
    (set, get) => ({
      profile: defaultProfile(),
      activities: [],
      awards: [],
      savedOpportunityIds: [],
      planner: [],

      setProfile: (p) => set({ profile: { ...get().profile, ...p } }),
      resetProfile: () =>
        set({
          profile: defaultProfile(),
          activities: [],
          awards: [],
          savedOpportunityIds: [],
          planner: [],
        }),

      addActivity: (a) => set({ activities: [...get().activities, { ...a, id: uid() }] }),
      updateActivity: (id, patch) =>
        set({
          activities: get().activities.map((x) => (x.id === id ? { ...x, ...patch } : x)),
        }),
      removeActivity: (id) =>
        set({ activities: get().activities.filter((x) => x.id !== id) }),

      addAward: (a) => set({ awards: [...get().awards, { ...a, id: uid() }] }),
      updateAward: (id, patch) =>
        set({ awards: get().awards.map((x) => (x.id === id ? { ...x, ...patch } : x)) }),
      removeAward: (id) =>
        set({ awards: get().awards.filter((x) => x.id !== id) }),

      toggleSavedOpportunity: (oppId) => {
        const saved = get().savedOpportunityIds;
        set({
          savedOpportunityIds: saved.includes(oppId)
            ? saved.filter((x) => x !== oppId)
            : [...saved, oppId],
        });
      },

      addPlannerEntry: (p) =>
        set({
          planner: [
            ...get().planner,
            { ...p, id: uid(), createdAt: new Date().toISOString() },
          ],
        }),
      updatePlannerEntry: (id, patch) =>
        set({
          planner: get().planner.map((x) => (x.id === id ? { ...x, ...patch } : x)),
        }),
      removePlannerEntry: (id) =>
        set({ planner: get().planner.filter((x) => x.id !== id) }),
    }),
    {
      name: "outsidein:v1",
      storage: createJSONStorage(() => (typeof window !== "undefined" ? window.localStorage : undefined as any)),
      partialize: (s) => ({
        profile: s.profile,
        activities: s.activities,
        awards: s.awards,
        savedOpportunityIds: s.savedOpportunityIds,
        planner: s.planner,
      }),
    }
  )
);

export const uidGen = uid;
