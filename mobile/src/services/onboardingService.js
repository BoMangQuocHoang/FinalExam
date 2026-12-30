import { apiRequest } from './apiClient';

export function register(payload) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: payload,
    skipAuth: true,
  });
}

export function login(email, password) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
    skipAuth: true,
  });
}

export function getProfile() {
  return apiRequest('/profile');
}

export function updateProfile(name) {
  return apiRequest('/profile', { method: 'PUT', body: { name } });
}

export function listTasks({ q = '', category = 'ALL' } = {}) {
  const params = new URLSearchParams();
  if (q.trim()) params.set('q', q.trim());
  if (category && category !== 'ALL') params.set('category', category);
  const qs = params.toString();
  return apiRequest(`/tasks${qs ? `?${qs}` : ''}`);
}

export function getTask(id) {
  return apiRequest(`/tasks/${id}`);
}

export function listSubmissions({ status = 'ALL' } = {}) {
  const params = new URLSearchParams();
  if (status && status !== 'ALL') params.set('status', status);
  const qs = params.toString();
  return apiRequest(`/submissions${qs ? `?${qs}` : ''}`);
}

export function getSubmission(id) {
  return apiRequest(`/submissions/${id}`);
}

export function createSubmission(payload) {
  return apiRequest('/submissions', { method: 'POST', body: payload });
}

export function updateSubmission(id, payload) {
  return apiRequest(`/submissions/${id}`, { method: 'PUT', body: payload });
}

export function deleteSubmission(id) {
  return apiRequest(`/submissions/${id}`, { method: 'DELETE' });
}

export function submitSubmission(id) {
  return apiRequest(`/submissions/${id}/submit`, { method: 'PUT', body: {} });
}

export function listQuestions() {
  return apiRequest('/questions');
}

export function createQuestion(payload) {
  return apiRequest('/questions', { method: 'POST', body: payload });
}

export function deleteQuestion(id) {
  return apiRequest(`/questions/${id}`, { method: 'DELETE' });
}
