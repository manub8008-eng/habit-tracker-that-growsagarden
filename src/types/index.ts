export interface HabitDTO {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  category: string;
  color: string;
  icon: string;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StreakDTO {
  habitId: string;
  userId: string;
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: string | null;
}

export interface PlantDTO {
  id: number;
  slug: string;
  name: string;
  description: string;
  unlockRule: string;
  unlockThreshold: number;
  maxStage: number;
}

export interface UserGardenItemDTO {
  id: string;
  userId: string;
  plantId: number;
  growthPoints: number;
  currentStage: number;
  plotIndex: number;
  unlockedAt: string;
  plant: PlantDTO;
}

export interface DashboardHabit {
  habit: HabitDTO;
  completedToday: boolean;
  streak: StreakDTO | null;
}

export interface DashboardResponse {
  habits: DashboardHabit[];
  completionRate: number;
  gardenItems: UserGardenItemDTO[];
  lockedPlants: PlantDTO[];
}

export interface GardenUpdate {
  plantId: number;
  growthPoints: number;
  currentStage: number;
  maxStage: number;
}

export interface ToggleHabitResponse {
  completed: boolean;
  currentStreak: number;
  longestStreak: number;
  gardenUpdate: GardenUpdate | null;
  newlyUnlockedPlant: PlantDTO | null;
}

export interface DailyCompletionCount {
  date: string;
  count: number;
}

export interface BestStreak {
  habitId: string;
  title: string;
  longestStreak: number;
}

export interface CategoryBreakdown {
  category: string;
  completions: number;
}

export interface ProgressResponse {
  dailyCompletionCounts: DailyCompletionCount[];
  bestStreaks: BestStreak[];
  categoryBreakdown: CategoryBreakdown[];
}
