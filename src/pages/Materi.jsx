import { useEffect, useRef, useState } from 'react';
import TimerBadge from '../components/TimerBadge';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';

export default function Materi() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [module, setModule] = useState(null);
    const [projectModules, setProjectModules] = useState([]);
    const [projectMethods, setProjectMethods] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [showRecallMode, setShowRecallMode] = useState(false);
    const [explanation, setExplanation] = useState('');
    const [evaluating, setEvaluating] = useState(false);
    const [evalError, setEvalError] = useState('');
    const [feedback, setFeedback] = useState(null);

    // Recording state
    const [isRecording, setIsRecording] = useState(false);
    const [recordedBlob, setRecordedBlob] = useState(null);
    const [recordedUrl, setRecordedUrl] = useState(null);
    const [micError, setMicError] = useState('');
    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);

    // Regenerate state
    const [showRegenerateModal, setShowRegenerateModal] = useState(false);
    const [regenerateReason, setRegenerateReason] = useState('');
    const [isRegenerating, setIsRegenerating] = useState(false);

    useEffect(() => {
        fetchContent();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const fetchContent = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch(`/api/modules/${id}/content`);
            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                setError(errData.message || `Gagal memuat materi (HTTP ${res.status}). Pastikan modul ini tersedia.`);
                return;
            }
            const data = await res.json();
            const moduleData = data.data ?? data;
            setModule(moduleData);
            setProjectMethods(data.project_methods || null);
            if (moduleData?.project_id) {
                fetchProjectModules(moduleData.project_id);
            }
        } catch (err) {
            setError('Tidak dapat terhubung ke server. Periksa koneksi internet Anda dan coba lagi.');
        } finally {
            setLoading(false);
        }
    };

    const fetchProjectModules = async (projectId) => {
        try {
            const res = await fetch(`/api/topics/${projectId}/modules`);
            if (!res.ok) return;
            const data = await res.json();
            setProjectModules(data.data ?? data ?? []);
        } catch {
            setProjectModules([]);
        }
    };

    const handleStartRecording = () => {
        setMicError('');
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (!SpeechRecognition) {
            setMicError('Browser Anda tidak mendukung fitur Voice-to-Text. Silakan ketik penjelasan Anda.');
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = 'id-ID';
        recognition.continuous = true;
        recognition.interimResults = true;

        recognition.onresult = (event) => {
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                }
            }
            if (finalTranscript) {
                setExplanation((prev) => {
                    const separator = prev.length > 0 && !prev.endsWith(' ') ? ' ' : '';
                    return prev + separator + finalTranscript;
                });
            }
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            if (event.error === 'not-allowed') {
                setMicError('Akses mikrofon ditolak. Mohon izinkan (allow) akses mikrofon di pengaturan browser Anda.');
            } else if (event.error === 'no-speech') {
                setMicError('Tidak ada suara terdeteksi. Coba bicara lebih keras atau cek mikrofon Anda.');
            } else if (event.error === 'network') {
                setMicError('Masalah jaringan. Fitur ini memerlukan koneksi internet yang stabil.');
            } else {
                setMicError(`Terjadi kesalahan: ${event.error}`);
            }
            setIsRecording(false);
        };

        recognition.onend = () => {
            setIsRecording(false);
        };

        mediaRecorderRef.current = recognition;
        
        try {
            recognition.start();
            setIsRecording(true);
        } catch(err) {
            setMicError('Tidak bisa mengakses microphone.');
            setIsRecording(false);
        }
    };

    const handleStopRecording = () => {
        if (mediaRecorderRef.current) {
            mediaRecorderRef.current.stop();
        }
        setIsRecording(false);
    };

    const handleDiscardRecording = () => {
        setRecordedBlob(null);
        setRecordedUrl(null);
    };

    const handleComplete = async () => {
        setEvaluating(true);
        setEvalError('');
        try {
            const res = await fetch(`/api/modules/${id}/complete`, { method: 'POST' });
            if (res.ok) {
                handleLanjut();
                setEvaluating(false);
            } else {
                const data = await res.json().catch(()=>({}));
                alert(data.message || data.error || 'Gagal menyelesaikan modul.');
                setEvaluating(false);
            }
        } catch (err) {
            alert('Terjadi kesalahan jaringan.');
            setEvaluating(false);
        }
    };

    const handleSubmitExplanation = async () => {
        if (!explanation.trim() && !recordedBlob) return;
        setEvaluating(true);
        setEvalError('');
        try {
            const formData = new FormData();
            if (explanation.trim()) formData.append('user_explanation', explanation.trim());
            if (recordedBlob) formData.append('audio', recordedBlob, 'audio.webm');
            
            const res = await fetch(`/api/modules/${id}/evaluate`, {
                method: 'POST',
                body: formData,
            });
            const data = await res.json().catch(() => ({}));
            
            if (res.ok) {
                const evalData = data.data ?? data;
                const formattedFeedback = {
                    is_passed: evalData.is_passed,
                    feynman_score: evalData.feynman_score,
                    feedback: {
                        pujian: evalData.feedback?.pujian || '',
                        kekurangan: evalData.feedback?.kekurangan || '-',
                        saran: evalData.feedback?.saran || ''
                    }
                };
                setFeedback(formattedFeedback);
                setEvaluating(false);
                
                if (evalData.is_passed) {
                    fetchContent();
                }
            } else {
                setEvalError(data.error || data.message || 'Gagal mengevaluasi penjelasan. Coba lagi.');
                setEvaluating(false);
            }
        } catch (error) {
            setEvalError('Terjadi kesalahan jaringan.');
            setEvaluating(false);
        }
    };

    const handleRegenerateRequest = async () => {
        setIsRegenerating(true);
        const formData = new FormData();
        formData.append("reason", regenerateReason);

        try {
            const res = await fetch(`/api/modules/${id}/regenerate`, {
                method: 'POST',
                body: formData
            });
            if (res.ok) {
                window.location.reload();
            } else {
                alert("Gagal melakukan regenerate materi.");
                setIsRegenerating(false);
            }
        } catch (err) {
            console.error(err);
            alert("Gagal mengirim request.");
            setIsRegenerating(false);
        }
    };

    const handleUlangiBacaan = () => {
        setFeedback(null);
        setExplanation('');
        handleDiscardRecording();
        setShowRecallMode(false);
    };

    const handleLanjut = () => {
        if (!module || !projectModules.length) {
            navigate(-1);
            return;
        }

        const currentIndex = projectModules.findIndex(m => m.id?.toString() === id?.toString());
        if (currentIndex !== -1 && currentIndex < projectModules.length - 1) {
            const nextModule = projectModules[currentIndex + 1];
            navigate(`/modules/${nextModule.id}`);
        } else {
            // Last module
            navigate(`/projects/${module.project_id}/exam`);
        }
        
        setFeedback(null);
        setExplanation('');
        handleDiscardRecording();
        setShowRecallMode(false);
    };

    // Helper: Cek apakah semua modul sudah di-master
    const allMastered = projectModules.length > 0 && projectModules.every(m => m.status === 'mastered');

    return (
        <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', display: 'flex', fontFamily: "'Inter', system-ui, sans-serif" }}>
            
            {/* --- INJECTED CSS UNTUK UI PROFESIONAL --- */}
            <style>
                {`
                @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                .animate-fade-up { opacity: 0; animation: fadeInUp 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; }
                
                .hover-lift { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); cursor: pointer; }
                .hover-lift:hover { transform: translateY(-3px); box-shadow: 0 10px 25px rgba(0,0,0,0.08) !important; }
                
                .btn-primary-custom { background: linear-gradient(135deg, #02237D 0%, #1e40a6 100%); color: #ffffff; border-radius: 12px; font-weight: 600; padding: 14px; transition: all 0.3s ease; border: none; }
                .btn-primary-custom:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 10px 20px rgba(2, 35, 125, 0.2); color: white; }
                .btn-primary-custom:disabled { opacity: 0.7; cursor: not-allowed; }

                /* Markdown Styling Enhancements */
                .markdown-custom { color: #334155; font-size: 1.05rem; line-height: 1.8; }
                .markdown-custom h1, .markdown-custom h2, .markdown-custom h3 { color: #0f172a; font-weight: 700; margin-top: 1.5em; margin-bottom: 0.75em; }
                .markdown-custom p { margin-bottom: 1.2em; }
                .markdown-custom ul, .markdown-custom ol { padding-left: 1.5em; margin-bottom: 1.2em; }
                .markdown-custom li { margin-bottom: 0.5em; }
                .markdown-custom strong { color: #1e293b; }
                
                /* Custom Scrollbar */
                ::-webkit-scrollbar { width: 8px; }
                ::-webkit-scrollbar-track { background: transparent; }
                ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
                ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
                
                @keyframes pulseGlow {
                    0% { box-shadow: 0 0 0 0 rgba(217, 119, 6, 0.4); }
                    70% { box-shadow: 0 0 0 10px rgba(217, 119, 6, 0); }
                    100% { box-shadow: 0 0 0 0 rgba(217, 119, 6, 0); }
                }
                .final-exam-card { border: 2px solid #fde68a; background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%); transition: all 0.3s ease; }
                .final-exam-card.active { animation: pulseGlow 2s infinite; border-color: #f59e0b; cursor: pointer; }
                .final-exam-card.active:hover { transform: translateY(-3px); }
                `}
            </style>

            <Sidebar activePage="dashboard" />
            
            {/* Main Content Area */}
            <div className="flex-grow-1 d-flex flex-column position-relative" style={{ overflowX: 'hidden' }}>
                
                {/* Top Navbar */}
                <div className="d-flex align-items-center justify-content-between text-white py-3 px-4 shadow-sm w-100 sticky-top" style={{ background: 'linear-gradient(135deg, #02237D 0%, #1e40a6 100%)', zIndex: 10 }}>
                    <div className="d-flex align-items-center gap-3">
                        <div 
                            className="d-flex justify-content-center align-items-center rounded-circle" 
                            style={{ width: '36px', height: '36px', backgroundColor: 'rgba(255,255,255,0.1)', cursor: 'pointer', transition: 'all 0.2s' }}
                            onClick={() => navigate(-1)}
                            onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.2)'}
                            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'}
                        >
                            <i className="bi bi-arrow-left fs-5"></i>
                        </div>
                        <div className="d-none d-sm-flex flex-column">
                            <span style={{ fontSize: '0.75rem', color: '#cbd5e1', fontWeight: 600, letterSpacing: '0.5px' }}>MODUL PEMBELAJARAN</span>
                            <span className="fw-bold fs-6">Materi Belajar</span>
                        </div>
                    </div>
                    <div className="d-flex align-items-center gap-3 flex-shrink-0">
                        <TimerBadge />
                        {/* Tombol Tanya AI */}
                        <button
                            onClick={() => navigate(`/modules/${id}/chat`)}
                            className="btn bg-white text-primary px-3 py-2 rounded-pill fw-bold d-flex align-items-center shadow-sm hover-lift"
                            style={{ fontSize: '0.85rem' }}
                        >
                            <i className="bi bi-robot me-2 fs-5"></i> Tanya AI
                        </button>
                    </div>
                </div>

                {/* Grid Container */}
                <div className="container-fluid mx-auto py-4 py-md-5 px-3 px-lg-4" style={{ maxWidth: '1200px' }}>
                    <div className="row g-4 g-lg-5">
                        
                        {/* ---------------- KOLOM KIRI (MATERI & RECALL) ---------------- */}
                        <div className="col-12 col-lg-8 d-flex flex-column position-relative">
                            
                            {loading && (
                                <div className="text-center mt-5 animate-fade-up">
                                    <div className="spinner-border text-primary" role="status"></div>
                                    <p className="text-muted fw-semibold mt-3">Menyiapkan materi terbaik untukmu...</p>
                                </div>
                            )}

                            {!loading && error && (
                                <div className="alert alert-danger shadow-sm border-0 rounded-4 p-4 animate-fade-up" style={{ backgroundColor: '#fef2f2', color: '#991b1b' }}>
                                    <h5 className="fw-bold d-flex align-items-center"><i className="bi bi-exclamation-triangle-fill me-2 fs-4 text-danger"></i> Oops! Ada Kendala</h5>
                                    <p>{error}</p>
                                    <button className="btn btn-danger fw-bold mt-2 rounded-pill px-4" onClick={fetchContent}>Coba Lagi</button>
                                </div>
                            )}

                            {/* TAMPILAN BACA MATERI */}
                            {!loading && !error && module && !showRecallMode && (
                                <div className="animate-fade-up flex-grow-1" style={{ paddingBottom: '90px' }}>
                                    <h3 className="fw-bold mb-4 text-dark" style={{ lineHeight: '1.4', letterSpacing: '-0.5px' }}>
                                        {module.title}
                                    </h3>

                                    {/* Content Card */}
                                    <div className="card shadow-sm border-0 mb-4" style={{ borderRadius: '20px', overflow: 'hidden' }}>
                                        <div className="card-body p-4 p-md-5 bg-white">
                                            <div className="d-flex align-items-center gap-2 mb-4">
                                                <i className="bi bi-journal-text text-primary fs-4"></i>
                                                <span className="fw-bold text-primary" style={{ fontSize: '0.85rem', letterSpacing: '1px' }}>
                                                    OVERVIEW MATERI
                                                </span>
                                            </div>

                                            {(module.content_blocks ?? module.contentBlocks ?? []).map((block, i) =>
                                                block.type === 'mnemonic' || block.type === 'jembatan_keledai' ? (
                                                    <div key={i} className="p-4 my-4 shadow-sm" style={{ backgroundColor: '#fff7ed', borderLeft: '6px solid #ea580c', borderRadius: '12px' }}>
                                                        <div className="fw-bold mb-3 d-flex align-items-center" style={{ color: '#9a3412', fontSize: '0.9rem', letterSpacing: '0.5px' }}>
                                                            <i className="bi bi-lightbulb-fill me-2 fs-5"></i>
                                                            {block.title ? block.title.toUpperCase() : 'JEMBATAN KELEDAI'}
                                                        </div>
                                                        <div className="mb-0 markdown-custom" style={{ color: '#78350f' }}>
                                                            <ReactMarkdown rehypePlugins={[rehypeRaw]}>{block.text}</ReactMarkdown>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div key={i} className="mb-4 markdown-custom">
                                                        <ReactMarkdown rehypePlugins={[rehypeRaw]}>{block.text}</ReactMarkdown>
                                                    </div>
                                                )
                                            )}

                                            {(module.content_blocks ?? module.contentBlocks ?? []).length === 0 && (
                                                <div className="text-center py-5">
                                                    <i className="bi bi-file-earmark-x text-muted" style={{ fontSize: '3rem' }}></i>
                                                    <p className="text-muted mt-3 mb-0" style={{ fontSize: '1.05rem' }}>Konten modul belum tersedia atau sedang diproses.</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* ACTIVE RECALL VIEW */}
                            {showRecallMode && (
                                <div className="card shadow-sm border-0 animate-fade-up flex-grow-1" style={{ borderRadius: '24px', backgroundColor: '#ffffff' }}>
                                    <div className="card-body p-4 p-md-5 d-flex flex-column h-100">
                                        <div className="text-center mb-5">
                                            <div className="d-inline-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary mb-3 shadow-sm" style={{ width: '70px', height: '70px', borderRadius: '50%' }}>
                                                <i className="bi bi-mic-fill" style={{ fontSize: '2rem' }}></i>
                                            </div>
                                            <h4 className="fw-bold text-dark mb-2">Jelaskan Ulang Materi Ini</h4>
                                            <p className="text-secondary mx-auto" style={{ fontSize: '0.95rem', maxWidth: '500px' }}>
                                                Gunakan bahasamu sendiri. Penjelasanmu akan dievaluasi oleh AI secara komprehensif menggunakan <i>Feynman Technique</i>.
                                            </p>
                                        </div>

                                        {/* Question Box */}
                                        <div className="p-4 mb-4 rounded-4 shadow-sm" style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                                            <div className="d-flex align-items-start gap-3">
                                                <i className="bi bi-patch-question-fill text-primary fs-3"></i>
                                                <div style={{ color: '#0f172a', fontWeight: 600, fontSize: '1.05rem', lineHeight: '1.6' }}>
                                                    {module.active_recall?.question || "Jelaskan dengan bahasamu sendiri mengenai konsep utama pada modul ini beserta contoh nyatanya."}
                                                </div>
                                            </div>
                                        </div>

                                        {!recordedBlob && (
                                            <textarea
                                                className="form-control mb-4 p-4 bg-white shadow-sm"
                                                rows={6}
                                                placeholder="Mulai ketik penjelasanmu di sini dengan santai..."
                                                value={explanation}
                                                onChange={e => setExplanation(e.target.value)}
                                                disabled={evaluating || isRecording}
                                                style={{ fontSize: '1rem', borderRadius: '16px', border: '2px solid #e2e8f0', resize: 'none', transition: 'border-color 0.3s' }}
                                                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                                            />
                                        )}

                                        {recordedBlob && (
                                            <div className="d-flex align-items-center gap-3 mb-4 p-4 rounded-4 border shadow-sm" style={{ backgroundColor: '#f8fafc', borderColor: '#cbd5e1' }}>
                                                <div className="d-flex justify-content-center align-items-center rounded-circle bg-primary text-white flex-shrink-0" style={{ width: '48px', height: '48px' }}>
                                                    <i className="bi bi-soundwave fs-4"></i>
                                                </div>
                                                <audio controls src={recordedUrl} className="flex-grow-1" style={{ height: '45px' }} />
                                                <button className="btn btn-outline-danger rounded-circle p-2 d-flex align-items-center justify-content-center shadow-sm" style={{ width: '45px', height: '45px' }} onClick={handleDiscardRecording} disabled={evaluating} title="Hapus rekaman">
                                                    <i className="bi bi-trash3-fill fs-5"></i>
                                                </button>
                                            </div>
                                        )}

                                        <div className="d-flex flex-column align-items-center mb-5">
                                            <div className="d-flex align-items-center gap-2 mb-3">
                                                <hr style={{ width: '50px', borderColor: '#cbd5e1' }} />
                                                <span className="text-muted fw-semibold" style={{ fontSize: '0.85rem' }}>ATAU REKAM SUARA</span>
                                                <hr style={{ width: '50px', borderColor: '#cbd5e1' }} />
                                            </div>
                                            
                                            {!isRecording ? (
                                                <button
                                                    className="btn btn-outline-primary d-flex align-items-center justify-content-center gap-2 px-5 py-3 rounded-pill shadow-sm"
                                                    disabled={evaluating || !!recordedBlob}
                                                    onClick={handleStartRecording}
                                                    style={{ fontWeight: 600, border: '2px solid #3b82f6' }}
                                                >
                                                    <i className="bi bi-mic-fill fs-5"></i> Mulai Merekam
                                                </button>
                                            ) : (
                                                <button
                                                    className="btn btn-danger d-flex align-items-center justify-content-center gap-2 px-5 py-3 rounded-pill shadow-sm"
                                                    onClick={handleStopRecording}
                                                    style={{ fontWeight: 600, animation: 'pulse 1.5s infinite' }}
                                                >
                                                    <span className="spinner-grow spinner-grow-sm" role="status"></span> Hentikan Rekaman
                                                </button>
                                            )}
                                        </div>

                                        {micError && <div className="alert alert-warning py-3 rounded-3 d-flex align-items-center gap-2"><i className="bi bi-exclamation-triangle-fill text-warning fs-5"></i> {micError}</div>}
                                        {evalError && <div className="alert alert-danger py-3 rounded-3 d-flex align-items-center gap-2"><i className="bi bi-exclamation-circle-fill text-danger fs-5"></i> {evalError}</div>}

                                        <div className="mt-auto pt-4 border-top d-flex flex-column flex-sm-row gap-3">
                                            <button
                                                className="btn btn-light border py-3 shadow-sm flex-grow-1"
                                                style={{ borderRadius: '12px', fontWeight: 600, fontSize: '1rem', color: '#475569' }}
                                                onClick={() => setShowRecallMode(false)}
                                                disabled={evaluating}
                                            >
                                                <i className="bi bi-arrow-left me-2"></i> Kembali Membaca
                                            </button>
                                            <button
                                                className="btn text-white py-3 shadow-sm flex-grow-1"
                                                style={{ backgroundColor: '#02237D', borderRadius: '12px', fontWeight: 600, fontSize: '1rem' }}
                                                disabled={evaluating || isRecording || (!explanation.trim() && !recordedBlob)}
                                                onClick={handleSubmitExplanation}
                                            >
                                                {evaluating ? (
                                                    <><span className="spinner-border spinner-border-sm me-2" role="status"></span>AI Menganalisis...</>
                                                ) : (
                                                    <>Kirim Jawaban <i className="bi bi-send-fill ms-2"></i></>
                                                )}
                                            </button>
                                            
                                            {/* TOMBOL LANJUT BILA ADA RIWAYAT/MASTERED */}
                                            {(module.status === 'mastered' || (module.attempts && module.attempts.length > 0)) && (
                                                <button
                                                    className="btn btn-success py-3 shadow-sm flex-grow-1"
                                                    style={{ borderRadius: '12px', fontWeight: 600, fontSize: '1rem' }}
                                                    disabled={evaluating}
                                                    onClick={handleLanjut}
                                                >
                                                    {projectModules.findIndex(m => m.id?.toString() === id?.toString()) === projectModules.length - 1 ? (
                                                        <>Lanjut Ujian Akhir <i className="bi bi-trophy-fill ms-2"></i></>
                                                    ) : (
                                                        <>Lanjut Modul Berikutnya <i className="bi bi-arrow-right ms-2"></i></>
                                                    )}
                                                </button>
                                            )}
                                        </div>

                                        {/* RIWAYAT ACTIVE RECALL (Dipindah ke dalam Active Recall View) */}
                                        {module.attempts && module.attempts.length > 0 && (
                                            <div className="mt-5 mb-2 animate-fade-up border-top pt-4" style={{ animationDelay: '0.1s' }}>
                                                <div className="d-flex align-items-center gap-2 mb-4">
                                                    <i className="bi bi-clock-history text-secondary fs-4"></i>
                                                    <h4 className="fw-bold mb-0 text-dark" style={{ letterSpacing: '-0.5px' }}>Riwayat Evaluasi Feynman</h4>
                                                </div>
                                                {module.attempts.slice().reverse().map((attempt, index) => {
                                                    const parseFeedback = (rawText) => {
                                                        try {
                                                            const pujianMatch = rawText.match(/Pujian:\n([\s\S]*?)(?=\n\nKekurangan:)/);
                                                            const kekuranganMatch = rawText.match(/Kekurangan:\n([\s\S]*?)(?=\n\nSaran:)/);
                                                            const saranMatch = rawText.match(/Saran:\n([\s\S]*?)$/);
                                                            return {
                                                                pujian: pujianMatch ? pujianMatch[1].trim() : '',
                                                                kekurangan: kekuranganMatch ? kekuranganMatch[1].trim() : '',
                                                                saran: saranMatch ? saranMatch[1].trim() : ''
                                                            };
                                                        } catch(e) {
                                                            return { pujian: rawText, kekurangan: '-', saran: '-' };
                                                        }
                                                    };
                                                    const f = parseFeedback(attempt.feedback || '');
                                                    const isPassed = attempt.feynman_score >= 80;
                                                    
                                                    return (
                                                        <div key={attempt.ID || index} className="card shadow-sm border-0 mb-4" style={{ borderRadius: '20px', overflow: 'hidden', borderLeft: `6px solid ${isPassed ? '#10b981' : '#ef4444'}`, backgroundColor: '#f8fafc' }}>
                                                            <div className="card-header bg-transparent border-bottom-0 pt-4 px-4 pb-0 d-flex justify-content-between align-items-center">
                                                                <div className="fw-bold text-secondary" style={{ fontSize: '0.9rem' }}>Percobaan ke-{module.attempts.length - index}</div>
                                                                <div className={`badge ${isPassed ? 'bg-success' : 'bg-danger'} bg-opacity-10 text-${isPassed ? 'success' : 'danger'} rounded-pill px-3 py-2 fw-bold`} style={{ fontSize: '0.85rem' }}>
                                                                    Skor: {attempt.feynman_score}%
                                                                </div>
                                                            </div>
                                                            <div className="card-body p-4">
                                                                <div className="p-3 bg-white rounded-3 mb-4 border" style={{ borderColor: '#e2e8f0' }}>
                                                                    <div className="fw-bold text-secondary mb-2" style={{ fontSize: '0.85rem' }}><i className="bi bi-chat-quote-fill me-2"></i>Penjelasan Anda:</div>
                                                                    <p className="mb-0 text-dark" style={{ fontStyle: 'italic', fontSize: '0.95rem' }}>"{attempt.user_explanation}"</p>
                                                                </div>
                                                                
                                                                <div className="d-flex flex-column gap-3">
                                                                    {f.pujian && (
                                                                        <div className="p-3 rounded-4" style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0' }}>
                                                                            <div className="fw-bold mb-1" style={{ color: '#16a34a', fontSize: '0.85rem' }}><i className="bi bi-hand-thumbs-up-fill me-2"></i>Yang Sudah Bagus</div>
                                                                            <p className="mb-0 text-dark" style={{ fontSize: '0.9rem' }}>{f.pujian}</p>
                                                                        </div>
                                                                    )}
                                                                    {f.kekurangan && f.kekurangan !== '-' && (
                                                                        <div className="p-3 rounded-4" style={{ backgroundColor: '#fff7ed', border: '1px solid #fed7aa' }}>
                                                                            <div className="fw-bold mb-1" style={{ color: '#ea580c', fontSize: '0.85rem' }}><i className="bi bi-exclamation-triangle-fill me-2"></i>Yang Masih Kurang</div>
                                                                            <p className="mb-0 text-dark" style={{ fontSize: '0.9rem' }}>{f.kekurangan}</p>
                                                                        </div>
                                                                    )}
                                                                    {f.saran && f.saran !== '-' && (
                                                                        <div className="p-3 rounded-4" style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe' }}>
                                                                            <div className="fw-bold mb-1" style={{ color: '#2563eb', fontSize: '0.85rem' }}><i className="bi bi-lightbulb-fill me-2"></i>Saran Perbaikan</div>
                                                                            <p className="mb-0 text-dark" style={{ fontSize: '0.9rem' }}>{f.saran}</p>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Tombol Sticky Action (Menempel di dasar Kolom Kiri) */}
                            {!loading && !error && module && !showRecallMode && !isRegenerating && (
                                <div className="position-sticky bottom-0 bg-transparent py-4 animate-fade-up" style={{ zIndex: 5, animationDelay: '0.2s' }}>
                                    <div className="d-flex flex-column gap-3">
                                        {projectMethods && projectMethods.feynman === false ? (
                                            <button
                                                onClick={handleComplete}
                                                className="btn btn-primary-custom w-100 py-3 d-flex align-items-center justify-content-center shadow-lg"
                                                style={{ fontSize: '1.1rem' }}
                                                disabled={evaluating}
                                            >
                                                {evaluating ? <><span className="spinner-border spinner-border-sm me-2"></span>Menyelesaikan...</> : <>Selesai & Lanjut <i className="bi bi-check-circle ms-2 fs-5"></i></>}
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => { document.querySelector('.flex-grow-1').scrollTo({ top: 0, behavior: 'smooth' }); window.scrollTo({ top: 0, behavior: 'smooth' }); setShowRecallMode(true); }}
                                                className="btn btn-primary-custom w-100 py-3 d-flex align-items-center justify-content-center shadow-lg"
                                                style={{ fontSize: '1.1rem' }}
                                            >
                                                Saya Paham, Lanjut Active Recall <i className="bi bi-arrow-right ms-2 fs-5"></i>
                                            </button>
                                        )}
                                        <button
                                            onClick={() => setShowRegenerateModal(true)}
                                            className="btn bg-white w-100 py-3 border shadow-sm text-secondary hover-lift"
                                            style={{ borderRadius: '12px', fontSize: '1rem', fontWeight: 600, borderColor: '#cbd5e1' }}
                                        >
                                            Saya belum ngerti, jelaskan ulang
                                        </button>
                                    </div>
                                </div>
                            )}

                            {isRegenerating && (
                                <div className="text-center py-5 bg-white rounded-4 shadow-sm border mt-4">
                                    <div className="d-inline-flex align-items-center justify-content-center text-white rounded-circle mb-4 shadow" style={{ width: '80px', height: '80px', backgroundColor: '#02237D', animation: 'pulse 1.5s infinite' }}>
                                        <i className="bi bi-robot fs-1"></i>
                                    </div>
                                    <h4 className="fw-bold text-dark mb-2">Menyusun Ulang Materi...</h4>
                                    <p className="text-muted mx-auto" style={{ fontSize: '0.95rem', maxWidth: '400px' }}>
                                        AI sedang menyesuaikan gaya bahasa sesuai permintaanmu. Halaman ini akan termuat ulang otomatis.
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* ---------------- KOLOM KANAN (PROGRESS & UJIAN AKHIR) ---------------- */}
                        {projectModules.length > 0 && (
                            <div className="col-12 col-lg-4 d-none d-lg-block">
                                <div className="position-sticky" style={{ top: '90px' }}>
                                    <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: '20px', backgroundColor: '#ffffff' }}>
                                        <div className="card-body p-4 p-xl-5">
                                            <h6 className="fw-bold text-secondary mb-4 d-flex align-items-center gap-2" style={{ fontSize: '0.85rem', letterSpacing: '1px' }}>
                                                <i className="bi bi-map-fill text-primary"></i> PROGRESS RUTE BELAJAR
                                            </h6>
                                            
                                            <div className="position-relative">
                                                {projectModules.map((m, idx) => {
                                                    const isActive = m.id?.toString() === id?.toString();
                                                    const isMastered = m.status === 'mastered' || m.status === 'completed';
                                                    const isUnlocked = isActive || m.status === 'active' || m.status === 'in_progress';
                                                    
                                                    let icon, textColor, bgClass, borderClass;
                                                    if (isMastered) {
                                                        icon = 'bi-check-circle-fill'; textColor = 'text-success'; bgClass = 'bg-success bg-opacity-10'; borderClass = 'border-success';
                                                    } else if (isUnlocked) {
                                                        icon = 'bi-play-circle-fill'; textColor = 'text-primary'; bgClass = 'bg-primary bg-opacity-10'; borderClass = 'border-primary';
                                                    } else {
                                                        icon = 'bi-lock-fill'; textColor = 'text-secondary'; bgClass = 'bg-light'; borderClass = 'border-secondary border-opacity-25';
                                                    }

                                                    return (
                                                        <div key={m.id} className="position-relative mb-4">
                                                            {/* Vertical Line */}
                                                            {idx !== projectModules.length - 1 && (
                                                                <div className="position-absolute" style={{ left: '23px', top: '48px', bottom: '-24px', width: '2px', backgroundColor: isMastered ? '#22c55e' : '#e2e8f0', zIndex: 0 }}></div>
                                                            )}
                                                            
                                                            <div 
                                                                className={`d-flex align-items-center p-3 rounded-4 position-relative z-1 transition-all ${isUnlocked && !isActive ? 'hover-lift' : ''} ${isActive ? 'shadow-sm border' : 'border border-transparent'}`} 
                                                                style={{ backgroundColor: isActive ? '#ffffff' : 'transparent', borderColor: isActive ? '#cbd5e1' : 'transparent', cursor: (isUnlocked || isMastered) && !isActive ? 'pointer' : 'default' }}
                                                                onClick={() => { if((isUnlocked || isMastered) && !isActive) navigate(`/modules/${m.id}`) }}
                                                            >
                                                                <div className={`d-flex justify-content-center align-items-center rounded-circle flex-shrink-0 ${bgClass} ${textColor} border ${borderClass}-subtle`} style={{ width: '48px', height: '48px' }}>
                                                                    <i className={`bi ${icon} fs-5`}></i>
                                                                </div>
                                                                <div className="ms-3 overflow-hidden">
                                                                    <div className={`fw-bold text-truncate ${isActive ? 'text-primary' : 'text-dark'}`} style={{ fontSize: '0.95rem' }}>{m.title}</div>
                                                                    <div className="text-muted" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>MODUL {idx + 1}</div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>

                                            {/* Final Exam Section Appended at Bottom */}
                                            <div className="mt-4 pt-4 border-top">
                                                <div 
                                                    className={`final-exam-card p-3 rounded-4 d-flex align-items-center gap-3 ${allMastered ? 'active shadow-sm' : 'opacity-75 bg-light border-secondary border-opacity-25'}`}
                                                    onClick={() => allMastered && navigate(`/projects/${module.project_id}/exam`)}
                                                    style={!allMastered ? { background: '#f8fafc', cursor: 'not-allowed' } : {}}
                                                >
                                                    <div className={`d-flex justify-content-center align-items-center rounded-circle flex-shrink-0 ${allMastered ? 'bg-warning text-dark shadow-sm' : 'bg-secondary text-white'}`} style={{ width: '48px', height: '48px' }}>
                                                        <i className={`bi ${allMastered ? 'bi-trophy-fill' : 'bi-shield-lock-fill'} fs-5`}></i>
                                                    </div>
                                                    <div>
                                                        <div className="fw-bold" style={{ fontSize: '0.95rem', color: allMastered ? '#92400e' : '#475569' }}>Ujian Akhir Topik</div>
                                                        <div style={{ fontSize: '0.8rem', color: allMastered ? '#b45309' : '#94a3b8' }}>
                                                            {allMastered ? 'Tantangan Terbuka!' : 'Selesaikan semua modul.'}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* AI Feedback Modal (Glassmorphism & Professional) */}
            {feedback && (
                <div className="d-flex align-items-center justify-content-center p-3 p-md-4" style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', zIndex: 1050, backdropFilter: 'blur(8px)' }}>
                    <div className="bg-white w-100 p-4 p-md-5 shadow-lg animate-fade-up" style={{ maxWidth: '600px', borderRadius: '24px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <div className="text-center mb-4">
                            <div
                                className="d-inline-flex align-items-center justify-content-center fw-bold shadow position-relative"
                                style={{
                                    width: '90px', height: '90px', borderRadius: '50%', fontSize: '2rem', color: '#fff',
                                    backgroundColor: feedback.is_passed ? '#10b981' : '#ef4444',
                                    border: '4px solid white', zIndex: 2
                                }}
                            >
                                {feedback.feynman_score}%
                                <div className="position-absolute" style={{ bottom: '-5px', right: '-5px', backgroundColor: '#fff', borderRadius: '50%', padding: '4px' }}>
                                    <i className={`bi ${feedback.is_passed ? 'bi-patch-check-fill text-success' : 'bi-x-circle-fill text-danger'} fs-4`}></i>
                                </div>
                            </div>
                            <h4 className="fw-bold mt-3 text-dark">
                                {feedback.is_passed ? 'Luar Biasa, Kamu Paham!' : 'Belum Lulus, Yuk Coba Lagi!'}
                            </h4>
                            <p className="text-muted" style={{ fontSize: '0.95rem' }}>
                                {feedback.is_passed ? 'AI menilai penjelasanmu sangat akurat dan terstruktur.' : 'Pemahamanmu masih ada yang kurang tepat. Cek evaluasi di bawah.'}
                            </p>
                        </div>

                        <div className="d-flex flex-column gap-3 mb-4">
                            <div className="p-4 rounded-4" style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0' }}>
                                <div className="fw-bold mb-2 d-flex align-items-center gap-2" style={{ color: '#16a34a', fontSize: '0.9rem' }}>
                                    <i className="bi bi-hand-thumbs-up-fill fs-5"></i> Yang Sudah Bagus
                                </div>
                                <p className="mb-0 text-dark" style={{ fontSize: '0.95rem', lineHeight: '1.6' }}>{feedback.feedback?.pujian}</p>
                            </div>
                            
                            <div className="p-4 rounded-4" style={{ backgroundColor: '#fff7ed', border: '1px solid #fed7aa' }}>
                                <div className="fw-bold mb-2 d-flex align-items-center gap-2" style={{ color: '#ea580c', fontSize: '0.9rem' }}>
                                    <i className="bi bi-exclamation-triangle-fill fs-5"></i> Yang Masih Kurang
                                </div>
                                <p className="mb-0 text-dark" style={{ fontSize: '0.95rem', lineHeight: '1.6' }}>{feedback.feedback?.kekurangan}</p>
                            </div>
                            
                            <div className="p-4 rounded-4" style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe' }}>
                                <div className="fw-bold mb-2 d-flex align-items-center gap-2" style={{ color: '#2563eb', fontSize: '0.9rem' }}>
                                    <i className="bi bi-lightbulb-fill fs-5"></i> Saran Perbaikan
                                </div>
                                <p className="mb-0 text-dark" style={{ fontSize: '0.95rem', lineHeight: '1.6' }}>{feedback.feedback?.saran}</p>
                            </div>
                        </div>

                        {feedback.is_passed ? (
                            <button className="btn btn-primary-custom w-100 py-3 shadow-sm d-flex justify-content-center align-items-center gap-2" style={{ fontSize: '1.05rem' }} onClick={handleLanjut}>
                                {projectModules.findIndex(m => m.id?.toString() === id?.toString()) === projectModules.length - 1 ? (
                                    <>Lanjut Ke Ujian Akhir <i className="bi bi-trophy-fill text-warning"></i></>
                                ) : (
                                    <>Lanjut ke Modul Berikutnya <i className="bi bi-arrow-right"></i></>
                                )}
                            </button>
                        ) : (
                            <button className="btn btn-light border w-100 py-3 shadow-sm d-flex justify-content-center align-items-center gap-2 hover-lift" style={{ borderRadius: '12px', fontWeight: 600, fontSize: '1.05rem', color: '#475569' }} onClick={handleUlangiBacaan}>
                                <i className="bi bi-arrow-counterclockwise"></i> Pelajari Ulang Materi
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* Regenerate Modal */}
            {showRegenerateModal && (
                <div className="d-flex align-items-center justify-content-center p-3 p-md-4" style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', zIndex: 1050, backdropFilter: 'blur(8px)' }}>
                    <div className="bg-white w-100 p-4 p-md-5 shadow-lg animate-fade-up" style={{ maxWidth: '500px', borderRadius: '24px' }}>
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h4 className="fw-bold mb-0 text-dark">Sesuaikan Materi</h4>
                            <button type="button" className="btn-close bg-light rounded-circle p-2" onClick={() => setShowRegenerateModal(false)}></button>
                        </div>
                        <p className="text-muted mb-4" style={{ fontSize: '0.95rem', lineHeight: '1.6' }}>Bagian mana yang membingungkan? Pilih alasan di bawah atau tuliskan keluhanmu agar AI bisa meracik ulang materi dengan gaya bahasa yang lebih pas untukmu.</p>
                        
                        <div className="d-flex flex-wrap gap-2 mb-4">
                            {[
                                'Bahasa terlalu teknis dan kaku', 
                                'Materi terasa sangat berat dan panjang', 
                                'Saya butuh contoh dalam kehidupan sehari-hari', 
                                'Jelaskan seperti saya anak SMA'
                            ].map((reason) => (
                                <button 
                                    key={reason}
                                    className={`btn btn-sm px-3 py-2 ${regenerateReason === reason ? 'bg-primary text-white shadow-sm' : 'bg-light text-secondary border'}`} 
                                    style={{ borderRadius: '10px', fontWeight: 600, transition: 'all 0.2s' }} 
                                    onClick={() => setRegenerateReason(reason)}
                                >
                                    {reason}
                                </button>
                            ))}
                        </div>

                        <textarea 
                            className="form-control mb-4 p-3 shadow-sm" 
                            rows="4" 
                            placeholder="Atau tulis spesifik apa yang kurang jelas..." 
                            style={{ resize: 'none', fontSize: '0.95rem', borderRadius: '16px', border: '2px solid #e2e8f0', backgroundColor: '#f8fafc' }}
                            value={regenerateReason}
                            onChange={(e) => setRegenerateReason(e.target.value)}
                        ></textarea>

                        <button 
                            className="btn btn-primary-custom w-100 py-3 shadow-sm d-flex justify-content-center align-items-center gap-2" 
                            onClick={() => {
                                setShowRegenerateModal(false);
                                handleRegenerateRequest();
                            }}
                            disabled={!regenerateReason.trim()}
                        >
                            <i className="bi bi-magic fs-5"></i> Generate Ulang Materi
                        </button>
                    </div>
                </div>
            )}

            <style jsx="true">{`
                @keyframes pulse { 0% { opacity: 1; transform: scale(1); } 50% { opacity: 0.8; transform: scale(1.05); } 100% { opacity: 1; transform: scale(1); } }
            `}</style>
        </div>
    );
}