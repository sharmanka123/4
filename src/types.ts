export interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

export type FilterType = 'all' | 'active' | 'done';

export interface UserData {
  tasks: Task[];
  filter: FilterType;
  editingTaskId?: string;
}
