const API_BASE = '/api';

const getToken = (): string | null => {
  return localStorage.getItem('token');
};

const setToken = (token: string): void => {
  localStorage.setItem('token', token);
};

const removeToken = (): void => {
  localStorage.removeItem('token');
};

const request = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>)
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
};

export const authAPI = {
  register: (email: string, password: string, name: string) =>
    request<{ message: string; token: string; user: import('../types').User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name })
    }),

  login: (email: string, password: string) =>
    request<{ message: string; token: string; user: import('../types').User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),

  me: () => request<{ user: import('../types').User }>('/auth/me')
};

export const issuesAPI = {
  getAll: (params?: Record<string, string | number>) => {
    const query = params ? `?${new URLSearchParams(params as Record<string, string>).toString()}` : '';
    return request<import('../types').PaginatedIssues>(`/issues${query}`);
  },

  getById: (id: number) =>
    request<{ issue: import('../types').Issue }>(`/issues/${id}`),

  create: (data: import('../types').IssueFormData) =>
    request<{ message: string; issue: import('../types').Issue }>('/issues', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  update: (id: number, data: Partial<import('../types').IssueFormData>) =>
    request<{ message: string; issue: import('../types').Issue }>(`/issues/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),

  delete: (id: number) =>
    request<{ message: string }>(`/issues/${id}`, {
      method: 'DELETE'
    }),

  getStats: () =>
    request<import('../types').IssueStats>('/issues/stats'),

  exportJSON: () => `${API_BASE}/issues/export/json`,
  exportCSV: () => `${API_BASE}/issues/export/csv`
};

export { getToken, setToken, removeToken };