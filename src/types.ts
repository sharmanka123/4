export interface Profile {
  age: number;
  height: number;
  weight: number;
  sex: 'male' | 'female';
  activity: 'low' | 'light' | 'medium' | 'high';
  bmr: number;
  tdee: number;
}

export type SceneState = 'idle' | 'waiting_age' | 'waiting_height' | 'waiting_weight' | 'waiting_sex' | 'waiting_activity';

export interface UserData {
  profile?: Profile;
  state: SceneState;
  tempProfile?: Partial<Profile>;
}
