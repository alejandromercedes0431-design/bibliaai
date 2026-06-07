import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface ActivePlan {
  planId: string;
  startDate: string; // ISO date string
  completedDays: number[]; // Array of day numbers completed
}

interface ReadingPlanState {
  activePlans: ActivePlan[];
  startPlan: (planId: string) => void;
  removePlan: (planId: string) => void;
  markDayComplete: (planId: string, day: number) => void;
  markDayIncomplete: (planId: string, day: number) => void;
  isDayCompleted: (planId: string, day: number) => boolean;
  getPlanProgress: (planId: string, totalDays: number) => number;
}

export const useReadingPlanStore = create<ReadingPlanState>()(
  persist(
    (set, get) => ({
      activePlans: [],

      startPlan: (planId) => {
        set((state) => {
          if (state.activePlans.some((p) => p.planId === planId)) return state;
          return {
            activePlans: [
              ...state.activePlans,
              { planId, startDate: new Date().toISOString(), completedDays: [] },
            ],
          };
        });
      },

      removePlan: (planId) => {
        set((state) => ({
          activePlans: state.activePlans.filter((p) => p.planId !== planId),
        }));
      },

      markDayComplete: (planId, day) => {
        set((state) => ({
          activePlans: state.activePlans.map((p) => {
            if (p.planId === planId) {
              if (!p.completedDays.includes(day)) {
                return { ...p, completedDays: [...p.completedDays, day] };
              }
            }
            return p;
          }),
        }));
      },

      markDayIncomplete: (planId, day) => {
        set((state) => ({
          activePlans: state.activePlans.map((p) => {
            if (p.planId === planId) {
              return {
                ...p,
                completedDays: p.completedDays.filter((d) => d !== day),
              };
            }
            return p;
          }),
        }));
      },

      isDayCompleted: (planId, day) => {
        const plan = get().activePlans.find((p) => p.planId === planId);
        return plan ? plan.completedDays.includes(day) : false;
      },

      getPlanProgress: (planId, totalDays) => {
        const plan = get().activePlans.find((p) => p.planId === planId);
        if (!plan || totalDays === 0) return 0;
        return Math.round((plan.completedDays.length / totalDays) * 100);
      },
    }),
    {
      name: "reading-plan-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
