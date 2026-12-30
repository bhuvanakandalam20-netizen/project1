import { supabase } from './supabaseClient';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api')
).replace(/\/+$/, '');

async function getAccessToken() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
}

async function request(path, options = {}) {
  const token = await getAccessToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const payload = isJson ? await response.json() : null;

  if (!response.ok) {
    const err = new Error(payload?.error || `Request failed with status ${response.status}`);
    err.status = response.status;
    err.code = payload?.code;
    err.details = payload?.details;
    throw err;
  }

  return payload;
}

export const apiClient = {
  getHealth: () => request('/health'),

  getDashboardSummary: () => request('/dashboard/summary'),

  listPlans: ({ search = '', industry = '', sort = 'newest' } = {}) => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (industry && industry !== 'All') params.set('industry', industry);
    if (sort) params.set('sort', sort);
    const qs = params.toString();
    return request(`/plans${qs ? `?${qs}` : ''}`);
  },

  generatePlan: (input) =>
    request('/plans/generate', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  getPlan: (id) => request(`/plans/${id}`),

  updatePlanMetadata: (id, metadata) =>
    request(`/plans/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(metadata),
    }),

  deletePlan: (id) =>
    request(`/plans/${id}`, {
      method: 'DELETE',
    }),

  savePitchDeck: (planId, { deckTitle, slides }) =>
    request(`/plans/${planId}/pitch-deck`, {
      method: 'PATCH',
      body: JSON.stringify({ deckTitle, slides }),
    }),

  regeneratePitchDeck: (planId) =>
    request(`/plans/${planId}/pitch-deck/regenerate`, {
      method: 'POST',
    }),

  getProfile: () => request('/profile'),

  updateProfile: (updates) =>
    request('/profile', {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }),
};
