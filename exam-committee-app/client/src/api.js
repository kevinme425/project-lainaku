const API_URL = 'http://localhost:5000/api';

export const api = {
    async login(credentials) {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credentials)
        });
        return response.json();
    },

    async register(data) {
        const response = await fetch(`${API_URL}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return response.json();
    },

    async getDocuments(token) {
        const response = await fetch(`${API_URL}/documents`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return response.json();
    },

    async uploadDocument(token, formData) {
        const response = await fetch(`${API_URL}/documents`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData
        });
        return response.json();
    },

    async getSchools(token) {
        const response = await fetch(`${API_URL}/schools`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return response.json();
    },

    async createSchool(token, data) {
        const response = await fetch(`${API_URL}/schools`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });
        return response.json();
    },

    async deleteDocument(token, id) {
        const response = await fetch(`${API_URL}/documents/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return response.json();
    },

    downloadDocumentUrl(token, id) {
        // Since we can't add headers to a simple install link easily for stream, 
        // we might need a method to fetch blob or use a signed URL strategy.
        // For this simple JWT implementation, we can fetch blob and create object URL.
        return async () => {
            const response = await fetch(`${API_URL}/documents/${id}/download`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Download failed');
            return response.blob();
        }
    }
};
