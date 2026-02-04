import { api } from '../api.js';

export async function renderSchoolDashboard(container, user, onLogout) {
    const token = localStorage.getItem('token');

    container.innerHTML = `
        <div class="min-h-screen bg-gray-50">
            <nav class="bg-blue-800 text-white p-4 flex justify-between items-center shadow">
                <h1 class="text-xl font-bold">Exam Committee - School Portal</h1>
                <div class="flex items-center gap-4">
                    <span>${user.name}</span>
                    <button id="logoutBtn" class="bg-red-500 hover:bg-red-600 px-3 py-1 rounded text-sm">Logout</button>
                </div>
            </nav>

            <main class="p-8 max-w-6xl mx-auto">
                <div class="bg-white p-6 rounded shadow mb-6">
                    <h2 class="text-2xl font-bold mb-4 border-b pb-2">Available Downloads</h2>
                    <div id="loading" class="text-gray-500">Loading documents...</div>
                    <div id="docList" class="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 hidden">
                        <!-- Doc cards go here -->
                    </div>
                </div>
            </main>
        </div>
    `;

    document.getElementById('logoutBtn').addEventListener('click', onLogout);

    try {
        const docs = await api.getDocuments(token);
        const docList = document.getElementById('docList');
        const loading = document.getElementById('loading');

        loading.classList.add('hidden');
        docList.classList.remove('hidden');

        if (docs.length === 0) {
            docList.innerHTML = '<p class="text-gray-500 col-span-full">No documents available at this time.</p>';
            return;
        }

        docs.forEach(doc => {
            const card = document.createElement('div');
            card.className = 'border p-4 rounded hover:shadow-lg transition bg-gray-50 flex flex-col justify-between';
            card.innerHTML = `
                <div>
                    <div class="text-xs font-bold text-blue-600 uppercase mb-1">${doc.category.replace('_', ' ')}</div>
                    <h3 class="font-bold text-lg mb-2">${doc.title}</h3>
                    <p class="text-xs text-gray-400">Released: ${new Date(doc.visible_from).toLocaleDateString()}</p>
                </div>
                <button class="download-btn mt-4 bg-green-600 text-white py-2 rounded flex justify-center items-center gap-2 hover:bg-green-700 w-full" data-id="${doc.id}" data-title="${doc.title}">
                    Download
                </button>
            `;
            docList.appendChild(card);
        });

        // Add event listeners to buttons
        container.querySelectorAll('.download-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = e.target.closest('button').dataset.id;
                const title = e.target.closest('button').dataset.title;
                try {
                    const blobFn = api.downloadDocumentUrl(token, id);
                    const blob = await blobFn();
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = title; // Browser might detect ext or we need it
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                } catch (err) {
                    alert('Download failed');
                }
            });
        });

    } catch (err) {
        console.error(err);
        document.getElementById('loading').textContent = 'Error loading documents.';
    }
}
