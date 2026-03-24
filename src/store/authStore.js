import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      users: [],

      register: (name, email, password) => {
        const users = get().users;
        if (users.find(u => u.email === email)) {
          return { success: false, error: 'Email already registered' };
        }
        const newUser = {
          id: crypto.randomUUID(),
          name, email, password,
          avatar: name.slice(0, 2).toUpperCase(),
          createdAt: new Date().toISOString(),
        };
        set({ users: [...users, newUser], user: newUser });
        return { success: true };
      },

      login: (email, password) => {
        const users = get().users;
        const found = users.find(u => u.email === email && u.password === password);
        if (!found) return { success: false, error: 'Invalid email or password' };
        set({ user: found });
        return { success: true };
      },

      logout: () => set({ user: null }),

      updateProfile: (updates) => {
        const user = get().user;
        const updated = { ...user, ...updates };
        set(state => ({
          user: updated,
          users: state.users.map(u => u.id === user.id ? updated : u),
        }));
      },
    }),
    { name: 'taskflow-auth' }
  )
);
