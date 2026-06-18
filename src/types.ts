export interface Category {
  id: string;
  name: string;
  limit: number;
}

export interface Transaction {
  id: string;
  amount: number;
  categoryId: string;
  note: string;
  date: string;
}
