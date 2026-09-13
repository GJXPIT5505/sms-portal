const API_URL = import.meta.env.VITE_API_URL || 'https://sms-portal-api.gilangjanuar210.workers.dev';

// Returns admin token, or participant token as fallback
function getAuthToken(): string | null {
  return localStorage.getItem('sms_admin_token') || localStorage.getItem('sms_participant_token');
}

export const api = {
  async get<T>(path: string): Promise<T> {
    const headers: Record<string, string> = {};
    const token = getAuthToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_URL}${path}`, { headers });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },
  async post<T>(path: string, data: any): Promise<T> {
    const isFormData = data instanceof FormData;
    const headers: Record<string, string> = {};
    if (!isFormData) headers['Content-Type'] = 'application/json';
    const token = getAuthToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers,
      body: isFormData ? data : JSON.stringify(data)
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },
  async put<T>(path: string, data: any): Promise<T> {
    const isFormData = data instanceof FormData;
    const headers: Record<string, string> = {};
    if (!isFormData) headers['Content-Type'] = 'application/json';
    const token = getAuthToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_URL}${path}`, {
      method: 'PUT',
      headers,
      body: isFormData ? data : JSON.stringify(data)
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },
  async delete(path: string): Promise<void> {
    const headers: Record<string, string> = {};
    const token = getAuthToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_URL}${path}`, { method: 'DELETE', headers });
    if (!res.ok) throw new Error(await res.text());
  }
};
