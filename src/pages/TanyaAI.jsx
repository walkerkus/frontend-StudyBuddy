import { useState, useRef, useEffect } from 'react';
import TimerBadge from '../components/TimerBadge';
import { useNavigate, useParams } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import ReactMarkdown from 'react-markdown';

const WELCOME_MESSAGE = { id: 'welcome', text: "Halo! Saya AI Assistant cerdas Anda. Ingin membahas materi apa hari ini?", isAI: true };

export default function TanyaAI() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isHistoryLoading, setIsHistoryLoading] = useState(true);
    const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
    const bottomRef = useRef(null);
    const [userId, setUserId] = useState(null);

    // Auto-scroll ke pesan terbaru
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    // Fetch Profile for WebSocket connection
    useEffect(() => {
        fetch('/api/profile/me')
            .then(res => res.json())
            .then(data => {
                // Antisipasi jika backend membungkus response di dalam object "data"
                const uid = data.id ?? data.ID ?? data.data?.id ?? data.data?.ID;
                if (uid) setUserId(uid);
            })
            .catch(console.error);
    }, []);

    // Load prior chat history
    useEffect(() => {
        let cancelled = false;
        (async () => {
            setIsHistoryLoading(true);
            try {
                const endpoint = id ? `/api/modules/${id}/chat` : `/api/ai/chat`;
                const res = await fetch(endpoint);
                if (!res.ok) return;
                const history = await res.json();
                if (cancelled || !Array.isArray(history)) return;

                const loadedMessages = history.map(m => {
                    if (id) {
                        return { id: m.ID ?? m.id, text: m.Content ?? m.content, isAI: (m.Role ?? m.role) === 'model' };
                    } else {
                        let text = "";
                        try {
                            const p = JSON.parse(m.Payload || m.payload);
                            text = p.message || "";
                        } catch (e) { text = m.Payload || m.payload; }
                        
                        const msgs = [];
                        if (text) msgs.push({ id: `user_${m.ID || m.id}`, text: text, isAI: false });
                        if (m.Response || m.response) msgs.push({ id: `ai_${m.ID || m.id}`, text: (m.Response || m.response), isAI: true });
                        return msgs;
                    }
                }).flat();

                setMessages(loadedMessages);
            } catch {
                // Ignore error
            } finally {
                if (!cancelled) setIsHistoryLoading(false);
            }
        })();

        return () => { cancelled = true; };
    }, [id]);

    // WebSocket connection untuk Real-time Admin/AI Reply


    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const text = input.trim();
        const newMsg = { id: Date.now() + Math.random(), text, isAI: false };
        setMessages(prev => [...prev, newMsg]);
        setInput('');
        setIsLoading(true);

        try {
            const body = new FormData();
            body.append('message', text);

            if (id) {
                // Realtime Chat (Module spesifik)
                const res = await fetch(`/api/modules/${id}/chat`, { method: 'POST', body });
                const data = await res.json().catch(() => ({}));
                if (!res.ok) {
                    setMessages(prev => [...prev, { id: Date.now() + Math.random(), text: data.message || 'Gagal.', isAI: true }]);
                } else {
                    setMessages(prev => [...prev, { id: Date.now() + Math.random(), text: data.reply, isAI: true }]);
                }
            } else {
                // Tanpa konteks modul: pesan diteruskan ke antrean admin
                // (tidak ada balasan AI instan di jalur ini).
                const res = await fetch('/api/ai/chat', { method: 'POST', body });
                const data = await res.json().catch(() => ({}));

                setMessages(prev => [...prev, {
                    id: Date.now() + 1,
                    text: res.ok
                        ? (data.reply || data.message || 'Pesan berhasil dikirim.')
                        : (data.message || 'Gagal mengirim pesan. Coba lagi.'),
                    isAI: true,
                }]);
            }
        } catch {
            setMessages(prev => [...prev, { id: Date.now() + Math.random(), text: 'Terjadi kesalahan jaringan. Coba lagi.', isAI: true }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div style={{ backgroundColor: '#fcfcfd', height: '100vh', display: 'flex', overflow: 'hidden' }}>

            <Sidebar />

            <div className="flex-grow-1 d-flex flex-column position-relative" style={{ overflowX: 'hidden', height: '100vh' }}>

                {/* Top Navbar */}
                <div className="d-flex align-items-center justify-content-between text-white py-3 py-lg-2 px-3 px-lg-4 shadow-sm w-100 flex-shrink-0" style={{ backgroundColor: '#02237D', zIndex: 10 }}>
                    <div className="d-flex align-items-center gap-3">
                        <i className="bi bi-arrow-left fs-4" style={{ cursor: 'pointer' }} onClick={() => navigate(-1)}></i>
                        <img src="/logo.png" alt="Logo" className="d-lg-none flex-shrink-0" style={{ width: '28px', height: '28px', borderRadius: '6px' }} />
                        <span className="fw-semibold fs-5 text-truncate">Tanya AI</span>
                    </div>
                    <div className="d-flex align-items-center gap-2 flex-shrink-0">
                        <TimerBadge />
                        <div className="bg-warning text-dark fw-bold px-3 py-1 d-none d-lg-flex align-items-center rounded-pill" style={{ fontSize: '0.8rem' }}>
                            <i className="bi bi-stars me-1"></i> Mode Pintar
                        </div>
                    </div>
                </div>

                {/* Chat Container */}
                <div className="container-fluid flex-grow-1 d-flex flex-column mx-auto px-3 px-md-4 px-lg-5 pt-4" style={{ maxWidth: '900px', width: '100%', overflowY: 'auto' }}>
                    <div className="p-3 mb-4 mx-auto w-100 flex-shrink-0" style={{ backgroundColor: '#eff6ff', border: '1px dashed #7eaff2', borderRadius: '12px', maxWidth: '600px' }}>
                        <p className="text-secondary mb-0 text-center" style={{ fontSize: '0.95rem' }}>
                            Platform AI kami dapat memandu diskusi dan membantu menganalogikan konsep yang sulit agar lebih mudah dipahami.
                        </p>
                    </div>

                    <div className="d-flex flex-column gap-3 w-100">
                        {isHistoryLoading && (
                            <div className="text-center text-secondary py-3">
                                <span className="spinner-border spinner-border-sm me-2"></span>
                                Memuat riwayat percakapan...
                            </div>
                        )}
                        
                        {messages.length === 0 && !isHistoryLoading && (
                            <div className="d-flex justify-content-start">
                                <div className="rounded-circle d-flex justify-content-center align-items-center me-3 mt-auto shadow-sm" style={{ width: '42px', height: '42px', backgroundColor: '#fff', color: '#2563eb', border: '1px solid #e1e7f0', flexShrink: 0 }}>
                                    <i className="bi bi-robot fs-5"></i>
                                </div>
                                <div className="p-3 p-md-4 shadow-sm" style={{ maxWidth: '80%', fontSize: '1rem', borderRadius: '18px 18px 18px 4px', backgroundColor: '#ffffff', color: '#1a1e23', border: '1px solid #e2e8f0', lineHeight: '1.7' }}>
                                    {WELCOME_MESSAGE.text}
                                </div>
                            </div>
                        )}

                        {messages.map(msg => (
                            <div key={msg.id} className={`d-flex ${msg.isAI ? 'justify-content-start' : 'justify-content-end'}`}>
                                {msg.isAI && (
                                    <div className="rounded-circle d-flex justify-content-center align-items-center me-3 mt-auto shadow-sm" style={{ width: '42px', height: '42px', backgroundColor: '#fff', color: '#2563eb', border: '1px solid #e1e7f0', flexShrink: 0 }}>
                                        <i className="bi bi-robot fs-5"></i>
                                    </div>
                                )}
                                <div
                                    className={`p-3 p-md-4 shadow-sm markdown-body`}
                                    style={{
                                        maxWidth: '80%',
                                        fontSize: '1rem',
                                        borderRadius: msg.isAI ? '18px 18px 18px 4px' : '18px 18px 4px 18px',
                                        backgroundColor: msg.isAI ? '#ffffff' : '#02237D',
                                        color: msg.isAI ? '#1a1e23' : '#ffffff',
                                        border: msg.isAI ? '1px solid #e2e8f0' : 'none',
                                        lineHeight: '1.7',
                                        wordBreak: 'break-word',
                                    }}
                                >
                                    {msg.isAI ? (
                                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                                    ) : (
                                        msg.text
                                    )}
                                </div>
                            </div>
                        ))}

                        {isLoading && (
                            <div className="d-flex justify-content-start">
                                <div className="rounded-circle d-flex justify-content-center align-items-center me-3 mt-auto shadow-sm" style={{ width: '42px', height: '42px', backgroundColor: '#fff', color: '#2563eb', border: '1px solid #e1e7f0', flexShrink: 0 }}>
                                    <i className="bi bi-robot fs-5"></i>
                                </div>
                                <div className="p-3 shadow-sm d-flex align-items-center gap-2" style={{ maxWidth: '85%', borderRadius: '18px 18px 18px 4px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0' }}>
                                    <div className="spinner-grow text-primary" style={{ width: '8px', height: '8px' }} role="status"></div>
                                    <div className="spinner-grow text-primary" style={{ width: '8px', height: '8px', animationDelay: '0.2s' }} role="status"></div>
                                    <div className="spinner-grow text-primary" style={{ width: '8px', height: '8px', animationDelay: '0.4s' }} role="status"></div>
                                </div>
                            </div>
                        )}
                        <div ref={bottomRef} className="pb-4" />
                    </div>
                </div>

                {/* Input Form Fixed Bottom Area */}
                <div className="p-3 bg-white shadow-sm border-top w-100 mt-auto flex-shrink-0" style={{ zIndex: 10 }}>
                    <div className="mx-auto" style={{ maxWidth: '900px', width: '100%' }}>
                        <div className="d-flex align-items-center gap-2">
                            {showAttachmentMenu ? (
                                <>
                                    <i className="bi bi-keyboard text-secondary fs-4" style={{ cursor: 'pointer' }} onClick={() => setShowAttachmentMenu(false)}></i>
                                    <i className="bi bi-mic text-secondary fs-4" style={{ cursor: 'pointer' }}></i>
                                </>
                            ) : (
                                <i className="bi bi-plus-circle fs-3 text-secondary" style={{ cursor: 'pointer' }} onClick={() => setShowAttachmentMenu(true)}></i>
                            )}
                            <input
                                type="text"
                                className="form-control ms-1"
                                placeholder={showAttachmentMenu ? "Tanya soal materi ini..." : "Ketik pertanyaan atau tanggapan..."}
                                style={{ borderRadius: '8px', padding: '10px 16px', border: '1px solid #d1d5db', fontSize: '1rem', backgroundColor: '#fff' }}
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                onKeyDown={e => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault(); 
                                        handleSend();
                                        setShowAttachmentMenu(false);
                                    }
                                }}
                                disabled={isLoading || isHistoryLoading}
                            />
                            <button
                                type="button"
                                className="btn text-white d-flex justify-content-center align-items-center flex-shrink-0 transition ms-1"
                                style={{ backgroundColor: '#1d4ed8', borderRadius: '8px', width: '44px', height: '44px' }}
                                onClick={(e) => { 
                                    e.preventDefault();
                                    handleSend(); 
                                    setShowAttachmentMenu(false); 
                                }}
                                disabled={isLoading || isHistoryLoading || !input.trim()}
                            >
                                {isLoading ? <span className="spinner-border spinner-border-sm"></span> : <i className="bi bi-send-fill fs-5"></i>}
                            </button>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}