
const SERVER_URL = import.meta.env.VITE_API_URL;

export const API_BASE_URL = SERVER_URL
  ? `${SERVER_URL.replace(/\/+$/, '')}/api`
  : '/api';

async function request(path, options = {}) {
  const isFormData = options.body instanceof FormData;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: isFormData
      ? (options.headers || {})
      : {
          'Content-Type': 'application/json',
          ...(options.headers || {}),
        },
  });

  let data = null;
  const text = await response.text();

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    throw new Error(
      data?.message ||
      data?.error ||
      `Request failed with status ${response.status}`
    );
  }

  return data;
}

export const api = {
  get: (path) => request(path),

  post: (path, body) =>
    request(path, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  put: (path, body) =>
    request(path, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  delete: (path) =>
    request(path, { method: 'DELETE' }),

  upload: (path, formData) =>
    request(path, {
      method: 'POST',
      body: formData,
      headers: {},
    }),
};
