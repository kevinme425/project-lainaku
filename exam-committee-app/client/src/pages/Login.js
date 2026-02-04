import { api } from '../api.js';

export function renderLogin(container, onLoginSuccess) {
    container.innerHTML = `
        <div class="min-h-screen flex items-center justify-center bg-gray-100">
            <div class="bg-white p-8 rounded shadow-md w-full max-w-md">
                <h2 class="text-2xl font-bold mb-6 text-center text-gray-800">Exam Committee Login</h2>
                <form id="loginForm" class="space-y-4">
                    <div>
                        <label class="block mb-1 font-medium">Account Type</label>
                        <select id="type" class="w-full border p-2 rounded">
                            <option value="school">School</option>
                            <option value="admin">Admin (Committee)</option>
                        </select>
                    </div>
                    
                    <div id="schoolField">
                        <label class="block mb-1 font-medium">Email</label>
                        <input type="email" id="email" class="w-full border p-2 rounded" placeholder="school@example.com">
                    </div>

                    <div id="adminField" class="hidden">
                        <label class="block mb-1 font-medium">Username</label>
                        <input type="text" id="username" class="w-full border p-2 rounded" placeholder="admin">
                    </div>

                    <div>
                        <label class="block mb-1 font-medium">Password</label>
                        <input type="password" id="password" class="w-full border p-2 rounded" required>
                    </div>

                    <button type="submit" class="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 transition">Login</button>
                    <p id="errorMsg" class="text-red-500 text-sm mt-2 hidden"></p>
                </form>
            </div>
        </div>
    `;

    const typeSelect = document.getElementById('type');
    const schoolField = document.getElementById('schoolField');
    const adminField = document.getElementById('adminField');

    typeSelect.addEventListener('change', (e) => {
        if (e.target.value === 'admin') {
            schoolField.classList.add('hidden');
            adminField.classList.remove('hidden');
        } else {
            schoolField.classList.remove('hidden');
            adminField.classList.add('hidden');
        }
    });

    document.getElementById('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const type = typeSelect.value;
        const password = document.getElementById('password').value;
        const email = document.getElementById('email').value;
        const username = document.getElementById('username').value;
        const errorMsg = document.getElementById('errorMsg');

        const credentials = { password };
        // Both types use email in backend
        credentials.email = type === 'school' ? email : username; // reusing username input as email source for admin


        try {
            const data = await api.login(credentials);
            if (data.error) {
                errorMsg.textContent = data.error;
                errorMsg.classList.remove('hidden');
            } else {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                onLoginSuccess(data.user);
            }
        } catch (err) {
            errorMsg.textContent = 'Login failed. Connection error.';
            errorMsg.classList.remove('hidden');
        }
    });
}
