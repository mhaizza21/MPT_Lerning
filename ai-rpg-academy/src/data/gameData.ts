export interface Ability {
  id: number;
  name: string;
  description: string;
  unlockLevel: number;
}

export interface CharacterClass {
  id: number;
  name: string;
  description: string;
  avatar: string; // path relative to public folder
  baseStats: { xp: number; level: number };
  abilities: Ability[];
}

export interface Quest {
  id: number;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  xpReward: number;
  tutorialContent: string; // markdown string
}

export interface PlayerState {
  selectedClassId: number | null;
  xp: number;
  level: number;
  completedQuestIds: number[];
}
