import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Issue, IssueStats, IssueFormData, IssueStatus, Priority } from '../types';
import { authAPI, issuesAPI, getToken, setToken, removeToken } from '../utils/api';

interface IssuesState {
  issues: Issue[];
  stats: IssueStats | null;
  pagination: { page: number; limit: number; total: number; pages: number };
  filters: { status?: IssueStatus; priority?: Priority; search: string };
  currentIssue: Issue | null;
  loading: boolean;
  error: string | null;
  setIssues: (issues: Issue[]) => void;
  setStats: (stats: IssueStats) => void;
  setPagination: (pagination: { page: number; limit: number; total: number; pages: number }) => void;
  setFilters: (filters: { status?: IssueStatus; priority?: Priority; search: string }) => void;
  setCurrentIssue: (issue: Issue | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  fetchIssues: (page?: number) => Promise<void>;
  fetchStats: () => Promise<void>;
  fetchIssue: (id: number) => Promise<void>;
  createIssue: (data: IssueFormData) => Promise<void>;
  updateIssue: (id: number, data: Partial<IssueFormData>) => Promise<void>;
  deleteIssue: (id: number) => Promise<void>;
}

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
}

export const useIssuesStore = create<IssuesState>((set, get) => ({
  issues: [],
  stats: null,
  pagination: { page: 1, limit: 10, total: 0, pages: 0 },
  filters: { search: '' },
  currentIssue: null,
  loading: false,
  error: null,

  setIssues: (issues) => set({ issues }),
  setStats: (stats) => set({ stats }),
  setPagination: (pagination) => set({ pagination }),
  setFilters: (filters) => set({ filters: { ...get().filters, ...filters } }),
  setCurrentIssue: (issue) => set({ currentIssue: issue }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  fetchIssues: async (page = 1) => {
    const { filters } = get();
    set({ loading: true, error: null });
    try {
      const data = await issuesAPI.getAll({
        page,
        limit: 10,
        ...(filters.status && { status: filters.status }),
        ...(filters.priority && { priority: filters.priority }),
        ...(filters.search && { search: filters.search })
      });
      set({ issues: data.issues, pagination: data.pagination });
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to fetch issues' });
    } finally {
      set({ loading: false });
    }
  },

  fetchStats: async () => {
    try {
      const stats = await issuesAPI.getStats();
      set({ stats });
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to fetch stats' });
    }
  },

  fetchIssue: async (id) => {
    set({ loading: true, error: null });
    try {
      const { issue } = await issuesAPI.getById(id);
      set({ currentIssue: issue });
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to fetch issue' });
    } finally {
      set({ loading: false });
    }
  },

  createIssue: async (data) => {
    set({ loading: true, error: null });
    try {
      await issuesAPI.create(data);
      await get().fetchIssues();
      await get().fetchStats();
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to create issue' });
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  updateIssue: async (id, data) => {
    set({ loading: true, error: null });
    try {
      await issuesAPI.update(id, data);
      await get().fetchIssues();
      await get().fetchStats();
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to update issue' });
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  deleteIssue: async (id) => {
    set({ loading: true, error: null });
    try {
      await issuesAPI.delete(id);
      await get().fetchIssues();
      await get().fetchStats();
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to delete issue' });
      throw err;
    } finally {
      set({ loading: false });
    }
  }
}));

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      loading: false,
      error: null,

      setUser: (user) => set({ user }),
      setLoading: (loading) => set({ loading }),
      setError: (error) => set({ error }),

      login: async (email, password) => {
        set({ loading: true, error: null });
        try {
          const { token, user } = await authAPI.login(email, password);
          setToken(token);
          set({ user });
        } catch (err) {
          set({ error: err instanceof Error ? err.message : 'Login failed' });
          throw err;
        } finally {
          set({ loading: false });
        }
      },

      register: async (email, password, name) => {
        set({ loading: true, error: null });
        try {
          const { token, user } = await authAPI.register(email, password, name);
          setToken(token);
          set({ user });
        } catch (err) {
          set({ error: err instanceof Error ? err.message : 'Registration failed' });
          throw err;
        } finally {
          set({ loading: false });
        }
      },

      logout: () => {
        removeToken();
        set({ user: null });
      },

      checkAuth: async () => {
        const token = getToken();
        if (!token) {
          return;
        }
        set({ loading: true });
        try {
          const { user } = await authAPI.me();
          set({ user });
        } catch {
          removeToken();
          set({ user: null });
        } finally {
          set({ loading: false });
        }
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user })
    }
  )
);