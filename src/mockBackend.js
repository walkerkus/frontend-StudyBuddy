// mockBackend.js
// Intercepts window.fetch to simulate backend API calls locally using localStorage.

const originalFetch = window.fetch;

// Initialize mock DB in localStorage if empty
if (!localStorage.getItem('mockDB')) {
    localStorage.setItem('mockDB', JSON.stringify({
        users: [{ id: 1, name: 'Demo User', email: 'user@example.com', password: 'password123' }],
        topics: [
            { id: 1, title: 'Dasar Pemrograman Web', completed: 2, total: 5, methods: { feynman: true, spaced_repetition: true } },
            { id: 2, title: 'Kecerdasan Buatan', completed: 0, total: 3, methods: { feynman: false, spaced_repetition: true } }
        ],
        modules: [
            { id: 101, project_id: 1, title: 'Pengenalan HTML', order: 1, is_locked: false, status: 'mastered', content_blocks: [{ type: 'paragraph', text: 'HTML adalah fondasi dari web.' }] },
            { id: 102, project_id: 1, title: 'Styling dengan CSS', order: 2, is_locked: false, status: 'in_progress', content_blocks: [{ type: 'paragraph', text: 'CSS digunakan untuk styling.' }] },
            { id: 103, project_id: 1, title: 'JavaScript Dasar', order: 3, is_locked: true, status: 'locked' }
        ],
        flashcards: [
            { id: 201, project_id: 1, front_text: 'Kepanjangan HTML?', back_text: 'Hypertext Markup Language' },
            { id: 202, project_id: 1, front_text: 'Apa tag untuk link?', back_text: 'Tag <a>' }
        ]
    }));
}

const getDB = () => JSON.parse(localStorage.getItem('mockDB'));
const setDB = (db) => localStorage.setItem('mockDB', JSON.stringify(db));

const mockResponse = (data, status = 200) => {
    return new Promise(resolve => {
        setTimeout(() => {
            resolve({
                ok: status >= 200 && status < 300,
                status,
                json: () => Promise.resolve(data)
            });
        }, 500); // simulate network delay
    });
};

window.fetch = async (url, options = {}) => {
    // If not starting with /api, pass through to normal fetch
    if (!url.toString().startsWith('/api')) {
        return originalFetch(url, options);
    }

    const { method = 'GET' } = options;
    const db = getDB();

    console.groupCollapsed(`Mock API: ${method} ${url}`);
    console.log('Options:', options);
    console.groupEnd();

    try {
        // --- AUTH ---
        if (url === '/api/login' && method === 'POST') {
            const body = JSON.parse(options.body);
            const user = db.users.find(u => u.email === body.email && u.password === body.password);
            if (user) {
                localStorage.setItem('userName', user.name);
                return mockResponse({ status: 'success', user });
            }
            return mockResponse({ message: 'Email/password salah' }, 401);
        }

        if (url === '/api/register' && method === 'POST') {
            const body = JSON.parse(options.body);
            const newUser = { id: Date.now(), ...body };
            db.users.push(newUser);
            setDB(db);
            localStorage.setItem('userName', newUser.name);
            return mockResponse({ status: 'success', user: newUser });
        }

        // --- TOPICS ---
        if (url === '/api/topics' && method === 'GET') {
            return mockResponse(db.topics);
        }

        if (url.startsWith('/api/topics/') && method === 'DELETE') {
            const id = parseInt(url.split('/').pop());
            db.topics = db.topics.filter(t => t.id !== id);
            setDB(db);
            return mockResponse({ status: 'success' });
        }

        if (url.startsWith('/api/topics/') && method === 'PUT') {
            const id = parseInt(url.split('/')[3]);
            const body = JSON.parse(options.body);
            const idx = db.topics.findIndex(t => t.id === id);
            if (idx > -1) {
                db.topics[idx] = { ...db.topics[idx], ...body };
                setDB(db);
                return mockResponse({ status: 'success', data: db.topics[idx] });
            }
        }

        if (url === '/api/topics/generate' && method === 'POST') {
            // FormData is harder to parse manually inside interceptor without looping, 
            // but we can just mock a generic topic creation
            const newTopic = {
                id: Date.now(),
                title: 'Topik Baru (Mock)',
                completed: 0,
                total: 5,
                methods: { feynman: true, spaced_repetition: true }
            };
            db.topics.push(newTopic);
            setDB(db);
            return mockResponse({ status: 'success', project: newTopic, modules: [] });
        }

        if (url.match(/^\/api\/topics\/\d+\/modules$/) && method === 'GET') {
            const projectId = parseInt(url.split('/')[3]);
            const mods = db.modules.filter(m => m.project_id === projectId);
            return mockResponse({ data: mods });
        }

        if (url.match(/^\/api\/topics\/\d+\/exam\/generate$/) && method === 'POST') {
            return mockResponse({ status: 'success', exam_id: 999, questions: [{ id: 1, text: 'Pertanyaan Mock 1?', options: ['A', 'B', 'C', 'D'] }, { id: 2, text: 'Pertanyaan Mock 2?', options: ['A', 'B'] }] });
        }

        // --- MODULES ---
        if (url.match(/^\/api\/modules\/\d+\/content$/) && method === 'GET') {
            const id = parseInt(url.split('/')[3]);
            const mod = db.modules.find(m => m.id === id);
            if (mod) return mockResponse({ status: 'success', data: mod });
            return mockResponse({ message: 'Modul tidak ditemukan' }, 404);
        }

        if (url.match(/^\/api\/modules\/\d+\/evaluate$/) && method === 'POST') {
            return mockResponse({ status: 'success', data: { score: 90, evaluation: 'Sangat baik! (Mocked evaluation)' } });
        }

        if (url.match(/^\/api\/modules\/\d+\/chat$/) && method === 'GET') {
            return mockResponse({ data: [] });
        }

        if (url.match(/^\/api\/modules\/\d+\/chat$/) && method === 'POST') {
            return mockResponse({ reply: 'Ini adalah respon mock chat AI.' });
        }

        // --- FLASHCARDS ---
        if (url === '/api/flashcards/due' && method === 'GET') {
            return mockResponse({ data: db.flashcards });
        }

        if (url.match(/^\/api\/flashcards\/\d+\/review$/) && method === 'POST') {
            return mockResponse({ status: 'success' });
        }

        // --- AI (Tanya AI dll) ---
        if (url === '/api/ai/chat' && method === 'POST') {
            return mockResponse({ reply: 'Ini adalah balasan dari Asisten AI (Mocked).' });
        }

        // Fallback for unhandled /api endpoints
        return mockResponse({ status: 'mocked', message: `Unhandled mock endpoint: ${url}` });

    } catch (error) {
        console.error('Mock interceptor error:', error);
        return mockResponse({ status: 'error', message: 'Mock server error' }, 500);
    }
};

console.log('🚀 Mock Backend Interceptor Loaded - All /api calls will be simulated locally.');
