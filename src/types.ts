export interface Profile {
  age: number;
  height: number;
  weight: number;
  sex: 'male' | 'female';
  activity: 'low' | 'light' | 'medium' | 'high';
  bmr: number;
  tdee: number;
}

export type SceneState = 'idle' | 'waiting_age' | 'waiting_height' | 'waiting_weight' | 'waiting_sex' | 'waiting_activity' | 'waiting_meal' | 'waiting_meal_calories';

export interface Meal {
  id?: number;
  user_id: number;
  raw_text: string;
  calories_estimated: number;
  timestamp?: string;
  notes?: string;
}

export interface UserData {
  profile?: Profile;
  state: SceneState;
  tempProfile?: Partial<Profile>;
  tempMeal?: Partial<Meal>;
}
