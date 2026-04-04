import { User, Project, Task, ProjectMember, Role } from '../types';

const API_BASE = (import.meta as any).env?.VITE_API_URL || 'http://localhost:3001/api';

type InviteResponse = {
  message: string;
  invite: {
    id: string;
    email: string;
    role: 'admin' | 'member';
    status: 'pending' | 'accepted' | 'cancelled';
    expiresAt: string;
  };
};

// ── Token helpers ────────────────────────────────────────────────────────────
const TOKEN_KEY = 'progressly_token';
const USER_KEY  = 'progressly_user';

export const tokenStore = {
  get: ()            => localStorage.getItem(TOKEN_KEY),
  set: (t: string)   => localStorage.setItem(TOKEN_KEY, t),
  clear: ()          => { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); },
  saveUser: (u: User) => localStorage.setItem(USER_KEY, JSON.stringify(u)),
  loadUser: (): User | null => {
    try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch { return null; }
  },
};

// ── Core fetch ───────────────────────────────────────────────────────────────
async function req<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = tokenStore.get();
  const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(options.headers as any) };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (!res.ok) {
    let msg = `Error ${res.status}`;
    try {
      const body = await res.json();
      msg = Array.isArray(body.message) ? body.message.join(', ') : (body.message || msg);
    } catch {}
    throw new Error(msg);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ── API ──────────────────────────────────────────────────────────────────────
export const api = {
  auth: {
    login: async (email: string, password: string): Promise<User> => {
      const data = await req<{ access_token: string; user: User }>('/auth/login', {
        method: 'POST', body: JSON.stringify({ email, password }),
      });
      tokenStore.set(data.access_token);
      tokenStore.saveUser(data.user);
      return data.user;
    },
    register: async (name: string, email: string, password: string): Promise<User> => {
      const data = await req<{ access_token: string; user: User }>('/auth/register', {
        method: 'POST', body: JSON.stringify({ name, email, password }),
      });
      tokenStore.set(data.access_token);
      tokenStore.saveUser(data.user);
      return data.user;
    },
    logout: () => tokenStore.clear(),
    isAuthenticated: () => !!tokenStore.get(),
    getStoredUser: () => tokenStore.loadUser(),
  },

  projects: {
    getAll:   ()                      => req<Project[]>('/projects'),
    getById:  (id: string)            => req<Project>(`/projects/${id}`),
    create:   (d: Partial<Project>)   => req<Project>('/projects', { method: 'POST', body: JSON.stringify({ name: d.name, description: d.description }) }),
    update:   (id: string, d: Partial<Project>) => req<Project>(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
    delete:   (id: string)            => req<void>(`/projects/${id}`, { method: 'DELETE' }),
  },

  tasks: {
    getByProject: (projectId: string) => req<Task[]>(`/projects/${projectId}/tasks`),
    create: (task: Partial<Task>) =>
      req<Task>(`/projects/${task.projectId}/tasks`, {
        method: 'POST',
        body: JSON.stringify({ title: task.title, description: task.description, status: task.status, priority: task.priority, assigneeId: task.assigneeId }),
      }),
    update: (id: string, updates: Partial<Task>) => {
      if (!updates.projectId) throw new Error('projectId required');
      return req<Task>(`/projects/${updates.projectId}/tasks/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ title: updates.title, description: updates.description, status: updates.status, priority: updates.priority, assigneeId: updates.assigneeId ?? null }),
      });
    },
    delete: (id: string, projectId?: string) => {
      const pid = projectId;
      if (!pid) throw new Error('projectId required');
      return req<void>(`/projects/${pid}/tasks/${id}`, { method: 'DELETE' });
    },
    getGraph: (projectId: string) => req<any>(`/projects/${projectId}/tasks/graph`),
    addDependency: (projectId: string, taskId: string, dependsOnTaskId: string) =>
      req<Task>(`/projects/${projectId}/tasks/${taskId}/dependencies`, {
        method: 'POST', body: JSON.stringify({ dependsOnTaskId }),
      }),
    removeDependency: (projectId: string, taskId: string, dependencyId: string) =>
      req<Task>(`/projects/${projectId}/tasks/${taskId}/dependencies/${dependencyId}`, {
        method: 'DELETE',
      }),
  },

  members: {
    getByProject: (projectId: string) => req<ProjectMember[]>(`/projects/${projectId}/members`),
    invite: (projectId: string, email: string, role: Role) =>
      req<InviteResponse>(`/projects/${projectId}/members/invite`, {
        method: 'POST', body: JSON.stringify({ email, role }),
      }),
    updateRole: (projectId: string, memberId: string, role: Role) =>
      req<ProjectMember>(`/projects/${projectId}/members/${memberId}/role`, {
        method: 'PUT', body: JSON.stringify({ role }),
      }),
    remove: (projectId: string, memberId: string) =>
      req<void>(`/projects/${projectId}/members/${memberId}`, { method: 'DELETE' }),
  },

  invitations: {
    getByProject: (projectId: string) => req<any[]>(`/projects/${projectId}/invitations`),
    cancel: (projectId: string, inviteId: string) =>
      req<void>(`/projects/${projectId}/invitations/${inviteId}`, { method: 'DELETE' }),
  },
};
