import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import TimerBadge from '../components/TimerBadge';

export default function Flashcard() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('review'); // 'review' or 'manage'
    const [userId, setUserId] = useState(null);

    // ============================
    // STATE UNTUK TAB: REVIEW
    // ============================
    const [cards, setCards] = useState([]);
    const [index, setIndex] = useState(0);
    const [flipped, setFlipped] = useState(false);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [selectedReviewTopic, setSelectedReviewTopic] = useState(null); // Topik yang dipilih untuk direview

    // ============================
    // STATE UNTUK TAB: MANAGE
    // ============================
    const [topics, setTopics] = useState([]);
    const [activeTopic, setActiveTopic] = useState(null);
    const activeTopicRef = useRef(null);

    useEffect(() => {
        activeTopicRef.current = activeTopic;
    }, [activeTopic]);

    const [chatInput, setChatInput] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [statusMessage, setStatusMessage] = useState(null); // Menyimpan pesan sukses/error
    const [previewCards, setPreviewCards] = useState(null); // Menyimpan flashcard yang di-generate untuk preview

    // Kumpulan Template Prompt Otomatis
    const promptTemplates = [
        "Buatkan 10 flashcard tentang konsep dasar dan definisinya.",
        "Fokuskan flashcard pada tokoh penting, lokasi, dan tahun kejadian.",
        "Buatkan 5 flashcard tingkat lanjut yang menguji pemahaman mendalam.",
        "Ringkas materi ke dalam format tanya-jawab (Q&A) singkat."
    ];

    useEffect(() => {
        // Fetch User ID untuk WebSocket
        fetch('/api/profile/me')
            .then(res => res.json())
            .then(data => {
                const uid = data.id ?? data.ID ?? data.data?.id ?? data.data?.ID;
                if (uid) setUserId(uid);
            })
            .catch(console.error);

        fetchDue();
        fetchTopics();
    }, []);

    // WebSocket untuk mendengar balasan dari Admin AI saat flashcard di-generate
    useEffect(() => {
        if (!userId) return;
        
        let ws;
        let reconnectTimeout;
        let isCleaningUp = false;

        const connect = () => {
            if (isCleaningUp) return;
            
            // Support custom WebSocket URL for Vercel/Railway production
            let wsUrl = '';
            if (import.meta.env.VITE_WS_URL) {
                const cleanUrl = import.meta.env.VITE_WS_URL.replace(/\/$/, '');
                wsUrl = `${cleanUrl}/ws?user_id=${userId}&sub_topic_id=chat_user`;
            } else {
                const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
                wsUrl = `${protocol}//${window.location.host}/ws?user_id=${userId}&sub_topic_id=chat_user`;
            }
            
            ws = new WebSocket(wsUrl);
            
            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    
                    if (data.type === 'generate_flashcards' || data.type === 'flashcards_generated' || data.message?.includes('Flashcard telah berhasil')) {
                        const textContent = data.reply || data.message || data.response || "Flashcard berhasil diperbarui!";
                        
                        setStatusMessage({ text: textContent, isError: false });
                        setIsGenerating(false);
                        setChatInput(''); // Kosongkan input setelah selesai
                        
                        // Jika ada data flashcard dari backend, tampilkan preview
                        if (data.flashcards && data.flashcards.length > 0) {
                            setPreviewCards(data.flashcards);
                        } else {
                            // Segarkan list kartu dan langsung arahkan ke review
                            fetchDue().then(() => {
                                setActiveTab('review');
                                if (activeTopicRef.current) {
                                    const topicName = activeTopicRef.current.title || activeTopicRef.current.Title;
                                    setSelectedReviewTopic(topicName);
                                    setIndex(0);
                                    setFlipped(false);
                                }
                                setActiveTopic(null);
                                setStatusMessage(null);
                            });
                        }
                    }
                } catch (error) {
                    console.error("Error parsing WebSocket message:", error);
                }
            };
            
            ws.onclose = () => {
                if (!isCleaningUp) reconnectTimeout = setTimeout(connect, 3000);
            };
        };

        connect();

        return () => {
            isCleaningUp = true;
            if (ws) ws.close();
            clearTimeout(reconnectTimeout);
        };
    }, [userId]);

    // ============================
    // LOGIC TAB: REVIEW
    // ============================
    const fetchDue = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/flashcards/due');
            const data = await res.json();
            if (res.ok) setCards(data.cards || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // Mengelompokkan kartu berdasarkan project_name
    const groupedCards = cards.reduce((acc, card) => {
        const topic = card.project_name || 'Tanpa Topik';
        if (!acc[topic]) acc[topic] = [];
        acc[topic].push(card);
        return acc;
    }, {});

    const currentReviewCards = selectedReviewTopic ? (groupedCards[selectedReviewTopic] || []) : [];
    const currentCard = currentReviewCards[index];

    const handleRate = async (rating) => {
        if (!currentCard || submitting) return;
        setSubmitting(true);
        try {
            await fetch(`/api/flashcards/${currentCard.card_id}/review`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ difficulty_rating: rating }),
            });
        } catch (err) {
            console.error(err);
        } finally {
            setSubmitting(false);
            setFlipped(false);
            setIndex(i => i + 1);
        }
    };

    // ============================
    // LOGIC TAB: MANAGE
    // ============================
    const fetchTopics = async () => {
        try {
            const res = await fetch('/api/topics');
            const data = await res.json();
            if (res.ok) setTopics(data.data || []);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSelectTopic = (topic) => {
        setActiveTopic(topic);
        setStatusMessage(null); // Reset pesan status saat ganti topik
        setChatInput(''); // Kosongkan input prompt saat ganti topik
        setPreviewCards(null); // Reset preview
    };

    const handleDeleteFlashcards = async () => {
        if (!activeTopic) return;
        if (!window.confirm("Apakah Anda yakin ingin menghapus semua flashcard di topik ini?")) return;
        
        setIsGenerating(true);
        setStatusMessage(null);
        try {
            const topicId = activeTopic.id || activeTopic.ID;
            const res = await fetch(`/api/topics/${topicId}/flashcards`, {
                method: 'DELETE'
            });
            const data = await res.json();
            if (res.ok) {
                setStatusMessage({ text: data.message || 'Berhasil menghapus flashcard.', isError: false });
                fetchDue(); // Refresh data cards di latar belakang
            } else {
                setStatusMessage({ text: data.error || 'Gagal menghapus flashcard.', isError: true });
            }
        } catch (err) {
            setStatusMessage({ text: 'Terjadi kesalahan jaringan.', isError: true });
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSendGenerateRequest = async () => {
        if (!chatInput.trim() || isGenerating || !activeTopic) return;

        const text = chatInput.trim();
        setIsGenerating(true);
        setStatusMessage(null);

        try {
            const body = new FormData();
            body.append('message', text);
            
            const topicId = activeTopic.ID || activeTopic.id;
            const res = await fetch(`/api/topics/${topicId}/flashcards/generate`, { 
                method: 'POST', 
                body 
            });
            
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                setStatusMessage({ text: data.error || 'Gagal mengirim permintaan.', isError: true });
                setIsGenerating(false);
            } else {
                const data = await res.json().catch(() => ({}));
                setStatusMessage({ text: data.message || 'Flashcard berhasil diperbarui!', isError: false });
                setIsGenerating(false);
                setChatInput('');
                
                // Jika sukses, langsung segarkan data dan arahkan ke tab review
                fetchDue().then(() => {
                    setActiveTab('review');
                    if (activeTopicRef.current) {
                        const topicName = activeTopicRef.current.title || activeTopicRef.current.Title;
                        setSelectedReviewTopic(topicName);
                        setIndex(0);
                        setFlipped(false);
                    }
                    setActiveTopic(null);
                    setStatusMessage(null);
                });
            }
        } catch {
            setStatusMessage({ text: 'Terjadi kesalahan jaringan saat menghubungi server.', isError: true });
            setIsGenerating(false);
        }
    };

    return (
        <div style={{ backgroundColor: '#f8fafc', height: '100vh', display: 'flex', fontFamily: "'Inter', system-ui, sans-serif", overflow: 'hidden' }}>
            
            {/* --- INJECTED CSS UNTUK UI PROFESIONAL & ANIMASI 3D --- */}
            <style>
                {`
                @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                .animate-fade-up { opacity: 0; animation: fadeInUp 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; }
                
                @keyframes floatSpace { 0% { transform: translateY(0px); } 50% { transform: translateY(-10px); } 100% { transform: translateY(0px); } }
                .float-anim { animation: floatSpace 4s ease-in-out infinite; }

                /* Tombol Kustom */
                .btn-primary-custom { background-color: #02237D; color: #ffffff; border-radius: 10px; font-weight: 500; font-size: 0.95rem; padding: 10px 20px; transition: all 0.3s ease; border: 1px solid #02237D; }
                .btn-primary-custom:hover:not(:disabled) { background-color: #1e40a6; transform: translateY(-2px); box-shadow: 0 8px 15px rgba(2, 35, 125, 0.2); color: white; }
                .btn-primary-custom:disabled { opacity: 0.7; cursor: not-allowed; }

                .btn-outline-custom { background-color: #ffffff; color: #0f172a; border: 1px solid #e2e8f0; border-radius: 10px; font-weight: 500; padding: 10px 20px; transition: all 0.2s ease; }
                .btn-outline-custom:hover:not(:disabled) { background-color: #f8fafc; border-color: #cbd5e1; transform: translateY(-1px); }

                /* Tabs ala iOS/macOS */
                .custom-tab-container { background: #e2e8f0; border-radius: 14px; padding: 6px; display: flex; gap: 8px; width: 100%; max-width: 400px; margin: 0 auto; }
                .custom-tab { flex: 1; border: none; background: transparent; padding: 10px; border-radius: 10px; font-weight: 600; color: #64748b; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); font-size: 0.9rem; }
                .custom-tab.active { background: #ffffff; color: #02237D; box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
                .custom-tab:hover:not(.active) { color: #0f172a; }

                /* Kartu List Topik */
                .topic-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 16px; transition: all 0.3s ease; cursor: pointer; display: flex; align-items: center; gap: 16px; }
                .topic-card:hover { transform: translateY(-4px); border-color: #3b82f6; box-shadow: 0 12px 24px -8px rgba(15, 23, 42, 0.08); }
                
                .icon-box { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; transition: all 0.3s ease; }
                .topic-card:hover .icon-box { transform: scale(1.1) rotate(-5deg); }

                /* Flashcard 3D Flip */
                .flashcard-scene { perspective: 1000px; width: 100%; max-width: 600px; margin: 0 auto; }
                .flashcard-inner { position: relative; width: 100%; height: 350px; text-align: center; transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1); transform-style: preserve-3d; cursor: pointer; }
                .flashcard-inner.is-flipped { transform: rotateY(180deg); }
                
                /* Layout Flashcard Flexbox + Scrollbar */
                .flashcard-face { position: absolute; width: 100%; height: 100%; backface-visibility: hidden; border-radius: 24px; display: flex; flex-direction: column; box-shadow: 0 10px 30px rgba(0,0,0,0.05); }
                .flashcard-front { background: #ffffff; border: 1px solid #e2e8f0; padding: 1.5rem; }
                .flashcard-back { background: #f8fafc; border: 2px solid #3b82f6; transform: rotateY(180deg); padding: 1.5rem; }

                /* Custom Scrollbar untuk teks panjang */
                .custom-scrollbar::-webkit-scrollbar { width: 6px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }

                /* Rating Buttons */
                .rate-btn { flex: 1; border-radius: 12px; font-weight: 600; padding: 12px; border: 1px solid transparent; transition: all 0.2s; }
                .rate-btn:hover { transform: translateY(-2px); }
                .rate-btn.hard { background: #fee2e2; color: #b91c1c; border-color: #fecaca; }
                .rate-btn.hard:hover { box-shadow: 0 8px 16px rgba(220, 38, 38, 0.15); }
                .rate-btn.good { background: #fef3c7; color: #b45309; border-color: #fde68a; }
                .rate-btn.good:hover { box-shadow: 0 8px 16px rgba(217, 119, 6, 0.15); }
                .rate-btn.easy { background: #dcfce7; color: #15803d; border-color: #bbf7d0; }
                .rate-btn.easy:hover { box-shadow: 0 8px 16px rgba(22, 163, 74, 0.15); }

                /* Input & Textarea Kustom */
                .input-custom { border: 1px solid #cbd5e1; border-radius: 16px; background: #f8fafc; transition: all 0.3s ease; font-size: 0.95rem; }
                .input-custom:focus { border-color: #3b82f6; background: #ffffff; box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1); outline: none; }
                
                .prompt-chip { font-size: 0.8rem; background: #ffffff; border: 1px solid #cbd5e1; color: #64748b; transition: all 0.2s; }
                .prompt-chip:hover { border-color: #3b82f6; color: #3b82f6; background: #eff6ff; transform: translateY(-1px); }
                `}
            </style>

            <Sidebar activePage="flashcard" />

            <div className="flex-grow-1 d-flex flex-column" style={{ overflowX: 'hidden' }}>
                
                {/* Top Navbar (Blue Professional Gradient) */}
                <div className="d-flex align-items-center justify-content-between py-3 px-4 w-100 shadow-sm flex-shrink-0" 
                     style={{ background: 'linear-gradient(135deg, #02237D 0%, #1e40a6 100%)', zIndex: 10 }}>
                    <div className="d-flex align-items-center gap-3 text-white">
                       
                        <div className="d-flex flex-column">
                            <span style={{ fontSize: '0.75rem', color: '#cbd5e1', fontWeight: 600, letterSpacing: '0.5px' }}>MODUL PEMBELAJARAN</span>
                            <span className="fw-bold fs-6">StudyBuddy Flashcards</span>
                        </div>
                    </div>
                    <div className="d-flex align-items-center gap-2 flex-shrink-0">
                        <TimerBadge />
                    </div>
                </div>

                <div className="container-fluid flex-grow-1 d-flex flex-column mx-auto px-4 px-lg-5 pt-4 pb-5" style={{ maxWidth: '960px', width: '100%', overflowY: 'auto' }}>
                    
                    {/* TABS HEADER ALAS iOS/macOS */}
                    <div className="custom-tab-container mb-5 shadow-sm animate-fade-up">
                        <button className={`custom-tab ${activeTab === 'review' ? 'active' : ''}`} onClick={() => setActiveTab('review')}>
                            <i className="bi bi-play-circle-fill me-2"></i>Mulai Belajar
                        </button>
                        <button className={`custom-tab ${activeTab === 'manage' ? 'active' : ''}`} onClick={() => setActiveTab('manage')}>
                            <i className="bi bi-collection-fill me-2"></i>Kelola Topik
                        </button>
                    </div>

                    {/* TAB: REVIEW */}
                    {activeTab === 'review' && (
                        <div className="d-flex flex-column align-items-center w-100 h-100">
                            {loading && (
                                <div className="d-flex flex-column align-items-center justify-content-center mt-5 text-muted animate-fade-up">
                                    <div className="spinner-border text-primary mb-3" role="status"></div>
                                    <p className="fw-semibold">Menyiapkan kartu Anda...</p>
                                </div>
                            )}

                            {/* Empty State: Tidak Ada Kartu Jatuh Tempo */}
                            {!loading && cards.length === 0 && (
                                <div className="text-center mt-4 p-5 animate-fade-up d-flex flex-column align-items-center justify-content-center w-100" style={{ backgroundColor: '#ffffff', borderRadius: '24px', border: '1px solid #e2e8f0', minHeight: '45vh' }}>
                                    <div className="float-anim mb-4 bg-success bg-opacity-10 d-flex justify-content-center align-items-center rounded-circle" style={{ width: '100px', height: '100px' }}>
                                        <i className="bi bi-check2-circle" style={{ fontSize: '3.5rem', color: '#10b981' }}></i>
                                    </div>
                                    <h4 className="fw-bold text-dark mb-2">Semua Tuntas Hari Ini!</h4>
                                    <p className="text-secondary mb-4 mx-auto" style={{ maxWidth: '400px' }}>
                                        Anda telah mereview semua flashcard yang dijadwalkan. Istirahatlah, atau buat tantangan baru di tab Kelola Topik.
                                    </p>
                                    <button className="btn btn-outline-custom px-4" onClick={() => setActiveTab('manage')}>
                                        Buat Flashcard Baru
                                    </button>
                                </div>
                            )}

                            {/* Daftar Folder Topik */}
                            {!loading && cards.length > 0 && !selectedReviewTopic && (
                                <div className="w-100 animate-fade-up">
                                    <div className="d-flex align-items-center gap-2 mb-4">
                                        <i className="bi bi-inboxes text-primary fs-4"></i>
                                        <h4 className="fw-bold text-dark mb-0">Tumpukan Kartu Siap Uji</h4>
                                    </div>
                                    <div className="row g-3">
                                        {Object.keys(groupedCards).map((topic, idx) => (
                                            <div key={topic} className="col-12 col-md-6" style={{ animationDelay: `${idx * 0.05}s` }}>
                                                <div 
                                                    className="topic-card animate-fade-up" 
                                                    onClick={() => {
                                                        setSelectedReviewTopic(topic);
                                                        setIndex(0); 
                                                        setFlipped(false);
                                                    }}
                                                >
                                                    <div className="icon-box bg-primary bg-opacity-10 text-primary flex-shrink-0">
                                                        <i className="bi bi-folder2-open"></i>
                                                    </div>
                                                    <div className="flex-grow-1 overflow-hidden">
                                                        <h6 className="fw-bold text-dark mb-1 text-truncate">{topic}</h6>
                                                        <span className="badge bg-slate-100 text-secondary border" style={{ backgroundColor: '#f1f5f9' }}>
                                                            <i className="bi bi-layers me-1"></i>{groupedCards[topic].length} Kartu
                                                        </span>
                                                    </div>
                                                    <i className="bi bi-chevron-right text-muted"></i>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Review Topik Tertentu: Selesai */}
                            {!loading && selectedReviewTopic && index >= currentReviewCards.length && (
                                <div className="text-center mt-4 p-5 animate-fade-up w-100" style={{ backgroundColor: '#ffffff', borderRadius: '24px', border: '1px solid #e2e8f0', minHeight: '45vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                                    <div className="float-anim mb-4 bg-warning bg-opacity-10 d-flex justify-content-center align-items-center rounded-circle" style={{ width: '100px', height: '100px' }}>
                                        <i className="bi bi-trophy-fill" style={{ fontSize: '3.5rem', color: '#f59e0b' }}></i>
                                    </div>
                                    <h4 className="fw-bold text-dark mb-2">Topik Diselesaikan!</h4>
                                    <p className="text-secondary mb-4 mx-auto" style={{ maxWidth: '400px' }}>
                                        Ingatan Anda pada topik <strong>{selectedReviewTopic}</strong> semakin tajam. Terus pertahankan konsistensi ini!
                                    </p>
                                    <button 
                                        className="btn btn-primary-custom px-4 d-flex align-items-center gap-2"
                                        onClick={() => {
                                            setSelectedReviewTopic(null);
                                            setIndex(0);
                                            fetchDue();
                                        }}
                                    >
                                        <i className="bi bi-arrow-left"></i> Kembali ke Menu
                                    </button>
                                </div>
                            )}

                            {/* Review Topik Tertentu: Kartu Saat Ini (3D FLIP CARD DENGAN SCROLL) */}
                            {!loading && selectedReviewTopic && currentCard && index < currentReviewCards.length && (
                                <div className="w-100 animate-fade-up d-flex flex-column flex-grow-1" style={{ maxWidth: '600px' }}>
                                    {/* Header Navigasi */}
                                    <div className="d-flex justify-content-between align-items-center mb-4 bg-white p-3 rounded-4 border shadow-sm">
                                        <button 
                                            className="btn btn-sm btn-light fw-semibold text-secondary d-flex align-items-center gap-2"
                                            onClick={() => {
                                                setSelectedReviewTopic(null);
                                                setIndex(0);
                                                fetchDue();
                                            }}
                                        >
                                            <i className="bi bi-x-lg"></i> Tutup
                                        </button>
                                        <div className="text-center overflow-hidden px-2">
                                            <span className="text-dark fw-bold text-truncate d-block" style={{ fontSize: '0.9rem' }}>{selectedReviewTopic}</span>
                                        </div>
                                        <div className="badge bg-primary rounded-pill px-3 py-2 fw-bold">
                                            {index + 1} / {currentReviewCards.length}
                                        </div>
                                    </div>

                                    {/* Flashcard 3D */}
                                    <div className="flashcard-scene" onClick={() => setFlipped(f => !f)}>
                                        <div className={`flashcard-inner ${flipped ? 'is-flipped' : ''}`}>
                                            
                                            {/* Sisi Depan (Pertanyaan) */}
                                            <div className="flashcard-face flashcard-front">
                                                <div className="w-100 text-start mb-3 flex-shrink-0">
                                                    <span className="badge bg-light text-secondary border">Pertanyaan</span>
                                                </div>
                                                
                                                {/* Pembungkus teks dengan Scrollbar */}
                                                <div className="flex-grow-1 w-100 d-flex align-items-center justify-content-center overflow-y-auto custom-scrollbar pe-2">
                                                    <p className="fw-bold mb-0 text-dark w-100" style={{ fontSize: '1.25rem', lineHeight: '1.6' }}>
                                                        {currentCard.front_text}
                                                    </p>
                                                </div>
                                                
                                                <div className="w-100 text-center mt-3 flex-shrink-0">
                                                    <span className="text-muted" style={{ fontSize: '0.85rem' }}>
                                                        <i className="bi bi-hand-index-thumb me-2"></i>Ketuk kartu untuk membalik
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Sisi Belakang (Jawaban) */}
                                            <div className="flashcard-face flashcard-back">
                                                <div className="w-100 text-start mb-3 flex-shrink-0">
                                                    <span className="badge bg-primary bg-opacity-10 text-primary border border-primary-subtle">Jawaban</span>
                                                </div>
                                                
                                                {/* Pembungkus teks dengan Scrollbar */}
                                                <div className="flex-grow-1 w-100 d-flex align-items-center justify-content-center overflow-y-auto custom-scrollbar pe-2">
                                                    <p className="fw-bold mb-0 text-dark w-100" style={{ fontSize: '1.15rem', lineHeight: '1.6' }}>
                                                        {currentCard.back_text}
                                                    </p>
                                                </div>
                                                
                                                <div className="w-100 text-center mt-3 flex-shrink-0">
                                                    <span className="text-primary opacity-75" style={{ fontSize: '0.85rem' }}>
                                                        <i className="bi bi-info-circle me-2"></i>Pilih tingkat kesulitan di bawah
                                                    </span>
                                                </div>
                                            </div>
                                            
                                        </div>
                                    </div>

                                    {/* Tombol Rating (Muncul saat dibalik) */}
                                    <div style={{ minHeight: '70px' }} className="mt-4 w-100">
                                        <div className="d-flex gap-3 w-100 transition-all" style={{ opacity: flipped ? 1 : 0, pointerEvents: flipped ? 'auto' : 'none', transform: flipped ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.3s ease' }}>
                                            <button className="btn rate-btn hard shadow-sm" disabled={submitting} onClick={() => handleRate('hard')}>
                                                <i className="bi bi-emoji-frown me-2 d-none d-sm-inline"></i>Sulit
                                            </button>
                                            <button className="btn rate-btn good shadow-sm" disabled={submitting} onClick={() => handleRate('good')}>
                                                <i className="bi bi-emoji-neutral me-2 d-none d-sm-inline"></i>Cukup
                                            </button>
                                            <button className="btn rate-btn easy shadow-sm" disabled={submitting} onClick={() => handleRate('easy')}>
                                                <i className="bi bi-emoji-smile me-2 d-none d-sm-inline"></i>Mudah
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* TAB: MANAGE */}
                    {activeTab === 'manage' && (
                        <div className="d-flex flex-column h-100 pb-3 animate-fade-up w-100 mx-auto" style={{ maxWidth: '800px' }}>
                            {!activeTopic ? (
                                <div className="w-100">
                                    <div className="d-flex align-items-center gap-2 mb-4">
                                        <i className="bi bi-gear-fill text-primary fs-4"></i>
                                        <h4 className="fw-bold text-dark mb-0">Kelola Topik Flashcard</h4>
                                    </div>
                                    
                                    {topics.length === 0 ? (
                                        <div className="text-center p-5 rounded-4 bg-white border d-flex flex-column align-items-center">
                                            <div className="bg-light rounded-circle d-flex align-items-center justify-content-center mb-3" style={{ width: '80px', height: '80px' }}>
                                                <i className="bi bi-folder-x fs-1 text-secondary"></i>
                                            </div>
                                            <h6 className="fw-bold text-dark">Belum Ada Topik</h6>
                                            <p className="text-muted mb-4 mx-auto" style={{ maxWidth: '300px', fontSize: '0.9rem' }}>
                                                Anda belum memiliki topik apa pun. Silakan tambahkan topik baru terlebih dahulu di halaman Dashboard.
                                            </p>
                                            <button className="btn btn-primary-custom" onClick={() => navigate('/home')}>Ke Dashboard</button>
                                        </div>
                                    ) : (
                                        <div className="row g-3">
                                            {topics.map((t, idx) => (
                                                <div key={t.id || t.ID} className="col-12 col-md-6" style={{ animationDelay: `${idx * 0.05}s` }}>
                                                    <div 
                                                        className="topic-card animate-fade-up"
                                                        onClick={() => handleSelectTopic(t)}
                                                    >
                                                        <div className="icon-box bg-slate-100 text-secondary border flex-shrink-0" style={{ backgroundColor: '#f8fafc' }}>
                                                            <i className="bi bi-journal-text"></i>
                                                        </div>
                                                        <div className="flex-grow-1 overflow-hidden">
                                                            <h6 className="fw-bold mb-1 text-dark text-truncate">{t.title || t.Title}</h6>
                                                            <p className="text-muted mb-0" style={{ fontSize: '0.8rem' }}>Atur & generate kartu AI</p>
                                                        </div>
                                                        <i className="bi bi-arrow-right-short fs-4 text-muted"></i>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="d-flex flex-column h-100 w-100">
                                    {/* Header Topik Terpilih */}
                                    <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center mb-4 bg-white p-3 p-md-4 rounded-4 border shadow-sm">
                                        <div className="d-flex align-items-center gap-3 mb-3 mb-sm-0">
                                            <div 
                                                className="bg-light rounded-circle d-flex align-items-center justify-content-center" 
                                                style={{ width: '40px', height: '40px', cursor: 'pointer', transition: 'all 0.2s' }}
                                                onClick={() => setActiveTopic(null)}
                                            >
                                                <i className="bi bi-arrow-left text-dark fs-5"></i>
                                            </div>
                                            <div>
                                                <span className="text-muted fw-semibold" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>MENGELOLA TOPIK</span>
                                                <h5 className="fw-bold mb-0 text-dark">{activeTopic.title || activeTopic.Title}</h5>
                                            </div>
                                        </div>
                                        <button 
                                            className="btn btn-sm btn-outline-danger fw-bold px-3 py-2 rounded-3 d-flex align-items-center gap-2"
                                            onClick={handleDeleteFlashcards}
                                            disabled={isGenerating}
                                        >
                                            <i className="bi bi-trash3-fill"></i> Hapus Semua Kartu
                                        </button>
                                    </div>
                                    
                                    {/* Area Preview atau Input Prompt */}
                                    <div className="flex-grow-1 d-flex flex-column">
                                        {previewCards ? (
                                            <div className="w-100 shadow-sm p-4 p-md-5 d-flex flex-column animate-fade-up" style={{ backgroundColor: '#ffffff', borderRadius: '20px', border: '1px solid #e2e8f0', minHeight: '50vh' }}>
                                                <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom">
                                                    <div>
                                                        <h5 className="fw-bold text-dark mb-1">Hasil Generation AI</h5>
                                                        <p className="text-muted mb-0" style={{ fontSize: '0.9rem' }}>Preview kartu yang akan ditambahkan.</p>
                                                    </div>
                                                    <span className="badge bg-success bg-opacity-10 text-success border border-success-subtle rounded-pill px-3 py-2 fs-6">
                                                        <i className="bi bi-check-circle-fill me-1"></i> {previewCards.length} Kartu
                                                    </span>
                                                </div>

                                                <div className="flex-grow-1 overflow-y-auto pe-2 mb-4 custom-scrollbar" style={{ maxHeight: '40vh' }}>
                                                    <div className="row g-3">
                                                        {previewCards.map((fc, i) => (
                                                            <div key={i} className="col-12 col-md-6">
                                                                <div className="p-4 border rounded-4 h-100" style={{ backgroundColor: '#f8fafc', transition: 'all 0.2s' }} onMouseOver={e => e.currentTarget.style.backgroundColor='#ffffff'} onMouseOut={e => e.currentTarget.style.backgroundColor='#f8fafc'}>
                                                                    <div className="mb-3">
                                                                        <span className="badge bg-dark mb-2">Q</span>
                                                                        <div className="fw-bold text-dark" style={{ fontSize: '0.95rem' }}>{fc.front_text}</div>
                                                                    </div>
                                                                    <div style={{ height: '1px', backgroundColor: '#e2e8f0', margin: '12px 0' }}></div>
                                                                    <div>
                                                                        <span className="badge bg-primary bg-opacity-10 text-primary border border-primary-subtle mb-2">A</span>
                                                                        <div className="text-secondary" style={{ fontSize: '0.9rem' }}>{fc.back_text}</div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="d-flex gap-3 mt-auto pt-3 border-top">
                                                    <button 
                                                        className="btn btn-outline-custom flex-grow-1 py-2 d-flex align-items-center justify-content-center gap-2"
                                                        onClick={() => {
                                                            setPreviewCards(null);
                                                            setChatInput('');
                                                            setStatusMessage(null);
                                                        }}
                                                    >
                                                        <i className="bi bi-arrow-repeat"></i> Regenerate
                                                    </button>
                                                    <button 
                                                        className="btn btn-primary-custom flex-grow-1 py-2 d-flex align-items-center justify-content-center gap-2"
                                                        onClick={() => {
                                                            setActiveTab('review');
                                                            setActiveTopic(null);
                                                            setPreviewCards(null);
                                                        }}
                                                    >
                                                        <i className="bi bi-check-lg"></i> Simpan & Mulai Belajar
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="w-100 shadow-sm p-4 p-md-5 animate-fade-up" style={{ backgroundColor: '#ffffff', borderRadius: '24px', border: '1px solid #e2e8f0' }}>
                                                <div className="text-center mb-5">
                                                    <div className="d-inline-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary rounded-circle mb-3" style={{ width: '70px', height: '70px' }}>
                                                        <i className="bi bi-stars" style={{ fontSize: '2rem' }}></i>
                                                    </div>
                                                    <h4 className="fw-bold text-dark mb-2">Generate Flashcard dengan AI</h4>
                                                    <p className="text-muted mx-auto mb-0" style={{ maxWidth: '400px', fontSize: '0.95rem' }}>
                                                        Pilih template atau ketik instruksi spesifik untuk mengarahkan AI membuat materi yang relevan.
                                                    </p>
                                                </div>

                                                {/* Template Prompt Pilihan */}
                                                <div className="d-flex flex-wrap gap-2 mb-4 justify-content-center">
                                                    {promptTemplates.map((template, idx) => (
                                                        <button
                                                            key={idx}
                                                            type="button"
                                                            className="btn prompt-chip rounded-pill px-3 py-1"
                                                            onClick={() => setChatInput(template)}
                                                            disabled={isGenerating}
                                                        >
                                                            {template}
                                                        </button>
                                                    ))}
                                                </div>

                                                <div className="mb-4 position-relative">
                                                    <textarea
                                                        className="form-control input-custom p-4 custom-scrollbar"
                                                        rows="4"
                                                        placeholder='Ketik instruksi... Contoh: "Buatkan 10 flashcard tentang konsep dasar algoritma..."'
                                                        value={chatInput}
                                                        onChange={e => setChatInput(e.target.value)}
                                                        onKeyDown={e => {
                                                            if (e.key === 'Enter' && !e.shiftKey) {
                                                                e.preventDefault();
                                                                if (chatInput.trim() && !isGenerating) handleSendGenerateRequest();
                                                            }
                                                        }}
                                                        disabled={isGenerating}
                                                        style={{ resize: 'none', lineHeight: '1.5' }}
                                                    />
                                                    <div className="position-absolute bottom-0 end-0 p-3 text-muted" style={{ fontSize: '0.75rem', pointerEvents: 'none' }}>
                                                        <kbd className="bg-light text-secondary border border-secondary-subtle">Enter</kbd> kirim
                                                    </div>
                                                </div>

                                                <button
                                                    type="button"
                                                    className="btn btn-primary-custom w-100 d-flex justify-content-center align-items-center shadow-sm"
                                                    style={{ height: '56px', fontSize: '1.05rem', borderRadius: '16px' }}
                                                    onClick={(e) => { 
                                                        e.preventDefault();
                                                        handleSendGenerateRequest(); 
                                                    }}
                                                    disabled={isGenerating || !chatInput.trim()}
                                                >
                                                    {isGenerating ? (
                                                        <>
                                                            <span className="spinner-border spinner-border-sm me-3" role="status" aria-hidden="true"></span>
                                                            Menyusun Flashcard...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <i className="bi bi-magic me-2"></i> Buat Flashcard Sekarang
                                                        </>
                                                    )}
                                                </button>

                                                {/* Notifikasi Status */}
                                                {statusMessage && (
                                                    <div className={`mt-4 alert ${statusMessage.isError ? 'alert-danger border-danger' : 'alert-success border-success'} d-flex align-items-center animate-fade-up`} style={{ borderRadius: '12px' }}>
                                                        <i className={`bi ${statusMessage.isError ? 'bi-exclamation-triangle-fill' : 'bi-check-circle-fill'} me-3 fs-5`}></i>
                                                        <div className="fw-medium">{statusMessage.text}</div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Mobile Sticky Bottom Navbar */}
                <div className="fixed-bottom d-flex d-lg-none justify-content-around py-2 w-100" style={{ backgroundColor: '#ffffff', borderTop: '1px solid #e2e8f0', paddingBottom: 'calc(env(safe-area-inset-bottom) + 8px)', zIndex: 1000 }}>
                    <div className="text-center pt-2 text-secondary" style={{ cursor: 'pointer' }} onClick={() => navigate('/home')}>
                        <i className="bi bi-grid-fill fs-5"></i>
                        <div style={{ fontSize: '0.7rem', fontWeight: 500, marginTop: '2px' }}>Beranda</div>
                    </div>
                    <div className="text-center pt-2" style={{ color: '#0f172a', cursor: 'pointer' }}>
                        <i className="bi bi-files fs-5"></i>
                        <div style={{ fontSize: '0.7rem', fontWeight: 600, marginTop: '2px' }}>Flashcard</div>
                    </div>
                    <div className="text-center pt-2 text-secondary" style={{ cursor: 'pointer' }} onClick={() => navigate('/profile')}>
                        <i className="bi bi-person-circle fs-5"></i>
                        <div style={{ fontSize: '0.7rem', fontWeight: 500, marginTop: '2px' }}>Profil</div>
                    </div>
                </div>

            </div>
        </div>
    );
}