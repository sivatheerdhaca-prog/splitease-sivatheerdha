
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function apiRequest(path, options = {}) {
    const { auth = true, ...fetchOptions } = options;

    const token = localStorage.getItem('spliteasyToken');

    const headers = {
        ...fetchOptions.headers
    };

    if (fetchOptions.body) {
        headers['Content-Type'] = 'application/json';
    }

    if (auth && token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${path}`, {
        ...fetchOptions,
        headers
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
    }

    return data;
}
