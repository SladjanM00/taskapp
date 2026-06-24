export type Category = 'Posao' | 'Škola' | 'Privatno' | 'Trening';
export type Priority = 'Nizak' | 'Srednji' | 'Visok';

export type Task = {
  id: string;
  title: string;
  notes?: string;
  category: Category;
  priority: Priority;
  dueAt: string;
  completed: boolean;
  pinned: boolean;
  order: number;
  createdAt: string;
  notificationId?: string;
};

export type AppUser = {
  uid: string;
  name: string;
  email: string;
};
