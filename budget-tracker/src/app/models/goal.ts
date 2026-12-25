export interface Goal {
  id?: number;
  userId: number;
  name: string;
  targetAmount: number;
  savedAmount: number;
  deadline?: string;
}
