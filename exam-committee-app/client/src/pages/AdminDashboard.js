import { api } from '../api.js';

export async function renderAdminDashboard(container, user, onLogout) {
    const token = localStorage.getItem('token');

    container.innerHTML = `
        <div class="min-h-screen bg-gray-100">
            <nav class="bg-gray-900 text-white p-4 flex justify-between items-center shadow">
                <h1 class="text-xl font-bold">COMMITTEE ADMIN PANEL</h1>
                <div class="flex items-center gap-4">
                    <span>${user.name}</span>
                    <button id="logoutBtn" class="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-sm">Logout</button>
                </div>
            </nav>

            <main class="p-8 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                <!-- UPLOAD SECTION -->
                <div class="bg-white p-6 rounded shadow">
                    <h2 class="text-xl font-bold mb-4 border-b pb-2">Upload Document</h2>
                    <form id="uploadForm" class="space-y-4">
                        <div>
                            <label class="block text-sm font-medium">Title</label>
                            <input type="text" name="title" required class="w-full border p-2 rounded">
                        </div>
                        <div>
                            <label class="block text-sm font-medium">Category</label>
                            <select name="category" class="w-full border p-2 rounded">
                                <option value="exam_paper">Exam Paper</option>
                                <option value="timetable">Timetable</option>
                                <option value="result_general">General Result</option>
                                <option value="result_school">School Result</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-medium">File</label>
                            <input type="file" name="file" required class="w-full border p-2 rounded">
                        </div>
                        <div>
                            <label class="block text-sm font-medium">Specific School (Optional)</label>
                            <select id="schoolSelect" name="target_school_id" class="w-full border p-2 rounded">
                                <option value="">-- All Schools --</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-medium">Release Date (Optional)</label>
                            <input type="datetime-local" name="release_date" class="w-full border p-2 rounded">
                        </div>
                        <button type="submit" class="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">Upload</button>
                        <p id="uploadMsg" class="text-sm mt-2"></p>
                    </form>
                </div>

                <!-- SCHOOL MANAGEMENT -->
                <div class="bg-white p-6 rounded shadow">
                    <h2 class="text-xl font-bold mb-4 border-b pb-2">Register Specific School</h2>
                    <form id="schoolForm" class="space-y-4">
                        <div>
                            <label class="block text-sm font-medium">School Name</label>
                            <input type="text" id="sName" required class="w-full border p-2 rounded">
                        </div>
                        <div>
                            <label class="block text-sm font-medium">Email</label>
                            <input type="email" id="sEmail" required class="w-full border p-2 rounded">
                        </div>
                        <div>
                            <label class="block text-sm font-medium">Password</label>
                            <input type="password" id="sPass" required class="w-full border p-2 rounded">
                        </div>
                        <button type="submit" class="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700">Create Account</button>
                        <p id="schoolMsg" class="text-sm mt-2"></p>
                    </form>
                </div>

                <!-- DOCUMENTS LIST -->
                <div class="bg-white p-6 rounded shadow lg:col-span-2">
                    <h2 class="text-xl font-bold mb-4 border-b pb-2">Manage Uploaded Documents</h2>
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead>
                                <tr class="bg-gray-100 border-b">
                                    <th class="p-2">Title</th>
                                    <th class="p-2">Category</th>
                                    <th class="p-2">Target</th>
                                    <th class="p-2">Uploaded</th>
                                    <th class="p-2">Action</th>
                                </tr>
                            </thead>
                            <tbody id="docsTableBody">
                                <!-- entries -->
                            </tbody>
                        </table>
                    </div>
                </div>

            </main>
        </div>
    `;

    document.getElementById('logoutBtn').addEventListener('click', onLogout);

    const schoolSelect = document.getElementById('schoolSelect');
    const docsTableBody = document.getElementById('docsTableBody');

    // Load Data
    const refreshData = async () => {
        try {
            const [schools, docs] = await Promise.all([
                api.getSchools(token),
                api.getDocuments(token)
            ]);

            // Populate School Select
            schoolSelect.innerHTML = '<option value="">-- All Schools --</option>';
            schools.forEach(s => {
                const opt = document.createElement('option');
                opt.value = s.id;
                opt.textContent = s.name;
                schoolSelect.appendChild(opt);
            });

            // Populate Table
            docsTableBody.innerHTML = '';
            docs.forEach(doc => {
                const row = document.createElement('tr');
                row.className = 'border-b hover:bg-gray-50';
                row.innerHTML = `
                    <td class="p-2">${doc.title}</td>
                    <td class="p-2 text-sm text-gray-600">${doc.category}</td>
                    <td class="p-2 text-sm">${doc.school_name || 'General'}</td>
                    <td class="p-2 text-sm text-gray-500">${new Date(doc.uploaded_at).toLocaleDateString()}</td>
                    <td class="p-2">
                        <button class="text-red-600 hover:text-red-800 del-btn" data-id="${doc.id}">Delete</button>
                    </td>
                `;
                docsTableBody.appendChild(row);
            });

            document.querySelectorAll('.del-btn').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    if (!confirm('Delete this file?')) return;
                    await api.deleteDocument(token, e.target.dataset.id);
                    refreshData();
                });
            });

        } catch (err) {
            console.error(err);
        }
    };

    // Upload Handler
    document.getElementById('uploadForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const msg = document.getElementById('uploadMsg');

        try {
            await api.uploadDocument(token, formData);
            msg.textContent = 'Upload successful!';
            msg.className = 'text-sm mt-2 text-green-600';
            e.target.reset();
            refreshData();
        } catch (err) {
            msg.textContent = 'Upload failed.';
            msg.className = 'text-sm mt-2 text-red-600';
        }
    });

    // School Create Handler
    document.getElementById('schoolForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('sName').value;
        const email = document.getElementById('sEmail').value;
        const password = document.getElementById('sPass').value;
        const msg = document.getElementById('schoolMsg');

        try {
            const res = await api.createSchool(token, { name, email, password });
            if (res.error) throw new Error(res.error);
            msg.textContent = 'School created!';
            msg.className = 'text-sm mt-2 text-green-600';
            e.target.reset();
            refreshData();
        } catch (err) {
            msg.textContent = err.message || 'Creation failed.';
            msg.className = 'text-sm mt-2 text-red-600';
        }
    });

    refreshData();
}
