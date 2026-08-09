const API_URL = import.meta.env.VITE_API_URL || 'https://sms-portal-api.gilangjanuar210.workers.dev';

export const api = {
  async get<T>(path: string): Promise<T> {
    const res = await fetch(`${API_URL}${path}`);
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },
  async post<T>(path: string, data: any): Promise<T> {
    const res = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },
  async put<T>(path: string, data: any): Promise<T> {
    const res = await fetch(`${API_URL}${path}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },
  async delete(path: string): Promise<void> {
    const res = await fetch(`${API_URL}${path}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(await res.text());
  }
};
