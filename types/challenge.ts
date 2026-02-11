export interface Attempt {
  id: string;
  startDate: string;
  endDate: string;
  daysCompleted: number;
}

export interface Challenge {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  startDate: string;
  isActive: boolean;
  attempts: Attempt[];
  bestStreak: number;
}

export type ChallengeIcon = {
  name: string;
  icon: string;
};

export const CHALLENGE_ICONS: ChallengeIcon[] = [
  { name: 'Film', icon: 'film' },
  { name: 'Game', icon: 'gamepad-2' },
  { name: 'Rokok', icon: 'cigarette' },
  { name: 'Kopi', icon: 'coffee' },
  { name: 'Alkohol', icon: 'wine' },
  { name: 'Sosmed', icon: 'smartphone' },
  { name: 'Junk Food', icon: 'pizza' },
  { name: 'Belanja', icon: 'shopping-bag' },
  { name: 'Begadang', icon: 'moon' },
  { name: 'Malas', icon: 'bed' },
  { name: 'Marah', icon: 'flame' },
  { name: 'Lainnya', icon: 'target' },
];

export const CHALLENGE_COLORS = [
  '#FF6B6B',
  '#4ECDC4',
  '#45B7D1',
  '#96CEB4',
  '#FFEAA7',
  '#DDA0DD',
  '#98D8C8',
  '#F7DC6F',
  '#BB8FCE',
  '#85C1E9',
];
