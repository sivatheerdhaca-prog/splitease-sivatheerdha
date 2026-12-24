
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

    let response;

    try {
        response = await fetch(`${API_URL}${path}`, {
            ...fetchOptions,
            headers
        });
    } catch {
        throw new Error(
            'Unable to connect to the server. Please check your internet connection or try again.'
        );
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            data.message || `Request failed (${response.status})`
        );
    }

    return data;
}
