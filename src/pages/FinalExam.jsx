import { useState, useEffect } from 'react';
import TimerBadge from '../components/TimerBadge';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

export default function FinalExam() {
    const { id } = useParams(); // project id
    const navigate = useNavigate();

    const [view, setView] = useState('list'); // list | setup | test | result
    const [examGroups, setExamGroups] = useState([]);
    const [questionTypes, setQuestionTypes] = useState({ multiple_choice: true, essay: false });
    const [totalQuestions, setTotalQuestions] = useState(5);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [examId, setExamId] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState({}); // { [question_id]: answer }

    const [result, setResult] = useState(null); // { final_score, analysis, can_retake }

    const fetchExams = async () => {
        try {
            const res = await fetch(`/api/topics/${id}/exams`);
            const data = await res.json();
            if (res.ok) {
                const exams = Array.isArray(data) ? data : (data.data || []);
                setExamGroups(exams);
            }
        } catch (err) {
            console.error('Error fetching exams', err);
        }
    };

    useEffect(() => {
        fetchExams();
        // Gunakan ID acak untuk user_id agar tidak saling menimpa dengan tab/halaman lain (seperti GenerateTopic)
        const randomId = Math.random().toString(36).substring(2, 10);
        
        let wsUrl = '';
        if (import.meta.env.VITE_WS_URL) {
            const cleanUrl = import.meta.env.VITE_WS_URL.replace(/\/$/, '');
            wsUrl = `${cleanUrl}/ws?user_id=${randomId}&sub_topic_id=global`;
        } else {
            const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
            wsUrl = `${protocol}//${window.location.host}/ws?user_id=${randomId}&sub_topic_id=global`;
        }
        
        const ws = new WebSocket(wsUrl);
        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.type === 'generate_exam') {
                setExamId(data.exam_id);
                setQuestions(data.questions || []);
                setAnswers({});
                setLoading(false);
                setView('test');
                fetchExams(); // Update list in background
            }
        };
        return () => ws.close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const handleExamClick = async (examInfo) => {
        setLoading(true);
        try {
            const res = await fetch(`/api/exams/${examInfo.id}`);
            const data = await res.json();
            if (res.ok) {
                const examData = data.data || data;
                setExamId(examData.exam_id);
                setQuestions(examData.questions || []);
                if (examInfo.completed && examData.result) {
                    setResult(examData.result);
                    setView('result');
                } else {
                    setAnswers({});
                    setView('test');
                }
            } else {
                setError(data.message || 'Gagal memuat ujian.');
            }
        } catch (err) {
            setError('Network error saat memuat ujian.');
        } finally {
            setLoading(false);
        }
    };

    const buildTypesParam = () => {
        const types = [];
        if (questionTypes.multiple_choice) types.push('multiple_choice');
        if (questionTypes.essay) types.push('essay');
        return types.length > 0 ? types.join(',') : 'multiple_choice';
    };

    const handleGenerate = async () => {
        setLoading(true);
        setError('');
        try {
            const body = new FormData();
            body.append('question_types', buildTypesParam());
            body.append('total_questions', totalQuestions);

            const res = await fetch(`/api/topics/${id}/exam/generate`, { method: 'POST', body });
            const data = await res.json();
            if (res.ok) {
                setExamId(data.exam_id);
                setQuestions(data.questions || []);
                setAnswers({});
                setView('test');
                fetchExams();
            } else {
                setError(data.message || 'Gagal membuat soal ujian.');
            }
        } catch (err) {
            setError('Network error saat membuat soal ujian.');
        } finally {
            setLoading(false);
        }
    };

    const handleAnswer = (questionId, value) => {
        setAnswers(prev => ({ ...prev, [questionId]: value }));
    };

    const handleSubmit = async () => {
        setLoading(true);
        setError('');
        try {
            const payload = {
                answers: Object.entries(answers).map(([question_id, answer]) => ({
                    question_id,
                    answer: typeof answer === 'object' && answer !== null ? answer.text : answer
                })),
            };
            const res = await fetch(`/api/exams/${examId}/submit`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (res.ok) {
                setResult(data);
                setView('result');
            } else {
                setError(data.message || 'Gagal mengumpulkan jawaban.');
            }
        } catch (err) {
            setError('Network error saat mengumpulkan jawaban.');
        } finally {
            setLoading(false);
        }
    };

    const handleRetake = () => {
        setResult(null);
        setView('setup');
    };

    const handleRetakeSameExam = () => {
        setAnswers({});
        setResult(null);
        setView('test');
    };

    const handleBackToList = () => {
        setResult(null);
        fetchExams();
        setView('list');
    };

    return (
        <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', display: 'flex', fontFamily: "'Inter', system-ui, sans-serif" }}>
            
            {/* --- INJECTED CSS UNTUK UI PROFESIONAL --- */}
            <style>
                {`
                @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                .animate-fade-up { opacity: 0; animation: fadeInUp 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; }
                
                .hover-lift { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); cursor: pointer; }
                .hover-lift:hover { transform: translateY(-4px); box-shadow: 0 12px 24px -8px rgba(15, 23, 42, 0.1) !important; border-color: #3b82f6 !important; }

                .btn-primary-custom { background: linear-gradient(135deg, #02237D 0%, #1e40a6 100%); color: #ffffff; border-radius: 12px; font-weight: 600; padding: 14px; transition: all 0.3s ease; border: none; }
                .btn-primary-custom:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 10px 20px rgba(2, 35, 125, 0.2); color: white; }
                .btn-primary-custom:disabled { opacity: 0.7; cursor: not-allowed; }

                /* Custom Checkbox/Radio */
                .option-card { border: 2px solid #e2e8f0; border-radius: 12px; padding: 12px 16px; margin-bottom: 10px; cursor: pointer; transition: all 0.2s ease; background-color: #ffffff; }
                .option-card:hover { border-color: #cbd5e1; background-color: #f8fafc; }
                .option-card.selected { border-color: #3b82f6; background-color: #eff6ff; }
                .option-card .form-check-input { cursor: pointer; }

                /* Input & Textarea Kustom */
                .input-custom { border: 2px solid #cbd5e1; border-radius: 12px; background: #ffffff; padding: 14px 16px; font-size: 0.95rem; transition: all 0.3s ease; }
                .input-custom:focus { border-color: #3b82f6; background: #ffffff; box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1); outline: none; }

                /* Toggle Switch Kustom */
                .custom-switch .form-check-input { width: 3rem !important; height: 1.5rem !important; cursor: pointer; }
                .custom-switch .form-check-input:checked { background-color: #10b981; border-color: #10b981; }
                `}
            </style>

            <Sidebar activePage="dashboard" />

            <div className="flex-grow-1 d-flex flex-column position-relative" style={{ overflowX: 'hidden', paddingBottom: '90px' }}>
                
                {/* Top Navbar */}
                <div className="d-flex align-items-center justify-content-between text-white py-3 px-4 shadow-sm w-100 flex-shrink-0" style={{ background: 'linear-gradient(135deg, #02237D 0%, #1e40a6 100%)', zIndex: 10 }}>
                    <div className="d-flex align-items-center gap-3">
                        <div 
                            className="d-flex justify-content-center align-items-center rounded-circle" 
                            style={{ width: '36px', height: '36px', backgroundColor: 'rgba(255,255,255,0.1)', cursor: 'pointer', transition: 'all 0.2s' }}
                            onClick={() => navigate(`/projects/${id}/modules`)}
                            onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.2)'}
                            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'}
                        >
                            <i className="bi bi-arrow-left fs-5"></i>
                        </div>
                        <div className="d-flex flex-column">
                            <span style={{ fontSize: '0.75rem', color: '#cbd5e1', fontWeight: 600, letterSpacing: '0.5px' }}>TANTANGAN AKHIR</span>
                            <span className="fw-bold fs-6">Ujian Topik</span>
                        </div>
                    </div>
                    <TimerBadge />
                </div>

                <div className="container mt-4 mt-md-5 mx-auto px-3 px-md-4" style={{ maxWidth: '800px' }}>
                    
                    {error && (
                        <div className="alert alert-danger shadow-sm border-0 rounded-4 p-4 animate-fade-up d-flex align-items-center gap-3 mb-4" style={{ backgroundColor: '#fef2f2', color: '#991b1b' }}>
                            <i className="bi bi-exclamation-triangle-fill fs-4"></i>
                            <div className="fw-medium">{error}</div>
                        </div>
                    )}

                    {/* VIEW: DAFTAR UJIAN */}
                    {view === 'list' && (
                        <div className="animate-fade-up">
                            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center mb-4">
                                <div className="mb-3 mb-sm-0">
                                    <h4 className="fw-bold text-dark mb-1">Riwayat & Sesi Ujian</h4>
                                    <p className="text-secondary mb-0" style={{ fontSize: '0.95rem' }}>Pilih ujian yang telah dibuat atau buat sesi ujian baru.</p>
                                </div>
                                <button className="btn btn-primary-custom d-flex align-items-center gap-2 py-2 px-4 shadow-sm" onClick={() => setView('setup')}>
                                    <i className="bi bi-plus-lg fs-5"></i> Buat Ujian Baru
                                </button>
                            </div>

                            {examGroups.length === 0 ? (
                                <div className="text-center mt-4 p-5" style={{ backgroundColor: '#ffffff', borderRadius: '24px', border: '1px dashed #cbd5e1' }}>
                                    <div className="d-inline-flex align-items-center justify-content-center bg-light text-secondary rounded-circle mb-3" style={{ width: '80px', height: '80px' }}>
                                        <i className="bi bi-journal-x" style={{ fontSize: '3rem' }}></i>
                                    </div>
                                    <h5 className="fw-bold text-dark">Belum Ada Sesi Ujian</h5>
                                    <p className="text-muted mb-4 mx-auto" style={{ maxWidth: '350px' }}>Anda belum pernah mengenerate ujian untuk topik ini. Silakan buat sesi ujian baru.</p>
                                    <button className="btn btn-outline-primary fw-semibold rounded-pill px-4" onClick={() => setView('setup')}>Mulai Buat Ujian</button>
                                </div>
                            ) : (
                                <div className="row g-3">
                                    {examGroups.map((eg, idx) => (
                                        <div className="col-12 col-md-6" key={eg.id} style={{ animationDelay: `${idx * 0.05}s` }}>
                                            <div className="card h-100 border shadow-sm hover-lift" style={{ borderRadius: '16px', borderColor: '#e2e8f0', backgroundColor: '#ffffff' }} onClick={() => handleExamClick(eg)}>
                                                <div className="card-body p-4 d-flex flex-column">
                                                    <div className="d-flex align-items-start justify-content-between mb-3">
                                                        <h6 className="fw-bold text-dark mb-0 pe-2 text-truncate" style={{ fontSize: '1.05rem' }}>{eg.title}</h6>
                                                        <div className="flex-shrink-0 d-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary rounded-circle" style={{ width: '36px', height: '36px' }}>
                                                            <i className="bi bi-file-earmark-text"></i>
                                                        </div>
                                                    </div>
                                                    
                                                    <div className="d-flex gap-2 text-secondary mb-4 flex-wrap" style={{ fontSize: '0.85rem' }}>
                                                        <span className="bg-light border rounded-pill px-2 py-1"><i className="bi bi-question-circle me-1"></i> {eg.total_questions} Soal</span>
                                                        <span className="bg-light border rounded-pill px-2 py-1"><i className="bi bi-card-checklist me-1"></i> {(eg.types || []).join(', ').replace('multiple_choice', 'PG')}</span>
                                                    </div>
                                                    
                                                    <div className="mt-auto pt-3 border-top d-flex align-items-center justify-content-between">
                                                        {eg.completed ? (
                                                            <span className={`badge ${eg.final_score >= 70 ? 'bg-success' : 'bg-danger'} bg-opacity-10 text-${eg.final_score >= 70 ? 'success' : 'danger'} border border-${eg.final_score >= 70 ? 'success' : 'danger'}-subtle px-3 py-2 rounded-pill fw-bold`}>
                                                                Skor: {eg.final_score}
                                                            </span>
                                                        ) : (
                                                            <span className="badge bg-warning bg-opacity-10 text-warning border border-warning-subtle px-3 py-2 rounded-pill fw-bold" style={{ color: '#d97706 !important' }}>
                                                                Belum Selesai
                                                            </span>
                                                        )}
                                                        <i className="bi bi-arrow-right text-muted fs-5"></i>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* VIEW: SETUP UJIAN BARU */}
                    {view === 'setup' && (
                        <div className="card border-0 shadow-sm p-4 p-md-5 mx-auto animate-fade-up" style={{ borderRadius: '24px', backgroundColor: '#ffffff', maxWidth: '600px' }}>
                            <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom">
                                <h4 className="fw-bold mb-0 text-dark">Setup Ujian Baru</h4>
                                <button className="btn btn-sm btn-light border text-secondary fw-semibold rounded-pill px-3" onClick={() => setView('list')}>Batal</button>
                            </div>

                            <h6 className="fw-bold text-dark mb-3">Pilih Tipe Soal</h6>
                            
                            <div className="card border mb-3 custom-switch shadow-sm" style={{ borderRadius: '12px', borderColor: '#e2e8f0' }}>
                                <div className="card-body p-3 d-flex justify-content-between align-items-center">
                                    <div>
                                        <div className="fw-bold text-dark" style={{ fontSize: '0.95rem' }}>Pilihan Ganda (PG)</div>
                                        <div className="text-secondary" style={{ fontSize: '0.8rem' }}>Soal objektif dengan 4-5 opsi jawaban</div>
                                    </div>
                                    <div className="form-check form-switch m-0">
                                        <input className="form-check-input shadow-none" type="checkbox" id="mc" checked={questionTypes.multiple_choice} onChange={e => setQuestionTypes(p => ({ ...p, multiple_choice: e.target.checked }))} />
                                    </div>
                                </div>
                            </div>

                            <div className="card border mb-4 custom-switch shadow-sm" style={{ borderRadius: '12px', borderColor: '#e2e8f0' }}>
                                <div className="card-body p-3 d-flex justify-content-between align-items-center">
                                    <div>
                                        <div className="fw-bold text-dark" style={{ fontSize: '0.95rem' }}>Isian (Essay)</div>
                                        <div className="text-secondary" style={{ fontSize: '0.8rem' }}>AI akan menilai ketepatan jawaban tertulismu</div>
                                    </div>
                                    <div className="form-check form-switch m-0">
                                        <input className="form-check-input shadow-none" type="checkbox" id="essay" checked={questionTypes.essay} onChange={e => setQuestionTypes(p => ({ ...p, essay: e.target.checked }))} />
                                    </div>
                                </div>
                            </div>

                            <div className="mb-5">
                                <label className="form-label fw-bold text-dark" style={{ fontSize: '0.95rem' }}>Jumlah Soal Keseluruhan</label>
                                <input type="number" className="form-control input-custom text-center fw-bold text-primary fs-5" min={1} max={20} value={totalQuestions} onChange={e => setTotalQuestions(e.target.value)} />
                                <small className="text-muted mt-2 d-block text-center">Maksimal 20 soal dalam satu sesi</small>
                            </div>

                            <button className="btn btn-primary-custom w-100 d-flex justify-content-center align-items-center gap-2" disabled={loading || (!questionTypes.multiple_choice && !questionTypes.essay)} onClick={handleGenerate}>
                                {loading ? (
                                    <><span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> AI Meracik Soal...</>
                                ) : (
                                    <><i className="bi bi-play-circle-fill fs-5"></i> Mulai Ujian Sekarang</>
                                )}
                            </button>
                        </div>
                    )}

                    {/* VIEW: SEDANG MENGERJAKAN UJIAN (TEST) */}
                    {view === 'test' && (
                        <div className="animate-fade-up">
                            <div className="d-flex align-items-center justify-content-between mb-4 bg-white p-3 rounded-pill shadow-sm border" style={{ borderColor: '#e2e8f0' }}>
                                <div className="d-flex align-items-center gap-2">
                                    <div className="spinner-grow text-danger spinner-grow-sm" role="status"></div>
                                    <span className="fw-bold text-danger" style={{ fontSize: '0.9rem', letterSpacing: '1px' }}>UJIAN BERLANGSUNG</span>
                                </div>
                                <div className="badge bg-primary rounded-pill px-3 py-2">{questions.length} Soal</div>
                            </div>

                            {questions.map((q, i) => (
                                <div key={q.id} className="card border-0 shadow-sm p-4 p-md-5 mb-4" style={{ borderRadius: '24px', backgroundColor: '#ffffff' }}>
                                    <div className="d-flex align-items-start gap-3 mb-4">
                                        <div className="d-flex justify-content-center align-items-center rounded-circle bg-primary text-white flex-shrink-0 fw-bold" style={{ width: '40px', height: '40px', fontSize: '1.1rem' }}>
                                            {i + 1}
                                        </div>
                                        <div className="fw-bold text-dark pt-1" style={{ fontSize: '1.1rem', lineHeight: '1.6' }}>
                                            {q.question}
                                        </div>
                                    </div>

                                    <div className="ps-0 ps-md-5">
                                        {q.type === 'multiple_choice' ? (
                                            <div className="d-flex flex-column">
                                                {(q.options || []).map((opt, j) => {
                                                    const isChecked = typeof answers[q.id] === 'object' 
                                                        ? answers[q.id].index === j 
                                                        : answers[q.id] === opt;
                                                    
                                                    return (
                                                        <label key={j} className={`option-card d-flex align-items-center gap-3 ${isChecked ? 'selected' : ''}`} htmlFor={`exam-q-${q.id}-${i}-opt-${j}`}>
                                                            <div className="form-check m-0 d-flex align-items-center">
                                                                <input
                                                                    className="form-check-input shadow-none"
                                                                    type="radio"
                                                                    name={`exam-question-${q.id}-${i}`}
                                                                    id={`exam-q-${q.id}-${i}-opt-${j}`}
                                                                    checked={isChecked}
                                                                    onChange={() => handleAnswer(q.id, { text: opt, index: j })}
                                                                    style={{ width: '1.25rem', height: '1.25rem' }}
                                                                />
                                                            </div>
                                                            <div className="flex-grow-1" style={{ fontSize: '1rem', color: isChecked ? '#0f172a' : '#475569', fontWeight: isChecked ? 600 : 500 }}>
                                                                {opt}
                                                            </div>
                                                        </label>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <textarea
                                                className="form-control input-custom"
                                                rows={5}
                                                placeholder="Ketik jawaban lengkapmu di sini..."
                                                value={answers[q.id] || ''}
                                                onChange={e => handleAnswer(q.id, e.target.value)}
                                                style={{ resize: 'none' }}
                                            />
                                        )}
                                    </div>
                                </div>
                            ))}

                            <div className="d-flex flex-column flex-sm-row gap-3 mt-5 position-sticky bottom-0 bg-transparent py-4" style={{ zIndex: 10 }}>
                                <button className="btn btn-light bg-white border py-3 shadow-sm flex-grow-1" disabled={loading} onClick={() => setView('list')} style={{ borderRadius: '14px', fontWeight: 600, color: '#64748b' }}>
                                    Simpan & Kembali
                                </button>
                                <button className="btn btn-primary-custom py-3 shadow-lg flex-grow-1 d-flex justify-content-center align-items-center gap-2" disabled={loading || Object.keys(answers).length < questions.length} onClick={handleSubmit}>
                                    {loading ? (
                                        <><span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> AI Sedang Menilai...</>
                                    ) : (
                                        <><i className="bi bi-send-fill"></i> Kumpulkan Jawaban</>
                                    )}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* VIEW: HASIL UJIAN (RESULT) */}
                    {view === 'result' && result && (
                        <div className="card border-0 shadow-sm p-4 p-md-5 text-center animate-fade-up mx-auto" style={{ borderRadius: '24px', backgroundColor: '#ffffff', maxWidth: '600px' }}>
                            <h4 className="fw-bold text-dark mb-4">Hasil Ujian Akhir</h4>
                            
                            {/* SCORE LINGKARAN PADAT (Tanpa objek tambahan di belakangnya) */}
                            <div
                                className="d-flex align-items-center justify-content-center fw-bold shadow mx-auto mb-4"
                                style={{
                                    width: '120px', height: '120px', borderRadius: '50%', fontSize: '2.5rem', color: '#fff',
                                    backgroundColor: result.final_score >= 70 ? '#22c55e' : '#ef4444',
                                    border: '6px solid white'
                                }}
                            >
                                {result.final_score}
                            </div>
                            
                            <h5 className="fw-bold mb-2" style={{ color: result.final_score >= 70 ? '#16a34a' : '#dc2626' }}>
                                {result.final_score >= 70 ? 'Selamat, Kamu Lulus!' : 'Belum Lulus, Jangan Menyerah!'}
                            </h5>

                            <div className="p-4 bg-light rounded-4 my-4 text-start border shadow-inner" style={{ borderColor: '#e2e8f0' }}>
                                <div className="fw-bold mb-2 d-flex align-items-center gap-2" style={{ color: '#02237D', fontSize: '0.9rem' }}>
                                    <i className="bi bi-robot fs-5"></i> Analisis AI
                                </div>
                                <p className="mb-0 text-dark" style={{ fontSize: '0.95rem', lineHeight: '1.6' }}>{result.analysis}</p>
                            </div>

                            <div className="d-flex flex-column gap-3 mt-2">
                                {result.can_retake && (
                                    <>
                                        <button className="btn btn-outline-success py-3 fw-bold" style={{ borderRadius: '12px' }} onClick={handleRetakeSameExam}>
                                            <i className="bi bi-bootstrap-reboot me-2"></i> Kerjakan Ulang Ujian Ini
                                        </button>
                                        <button className="btn btn-outline-primary py-3 fw-bold" style={{ borderRadius: '12px' }} onClick={handleRetake}>
                                            <i className="bi bi-arrow-repeat me-2"></i> Generate Ujian Baru
                                        </button>
                                    </>
                                )}
                                <button className="btn btn-primary-custom py-3" onClick={handleBackToList}>
                                    <i className="bi bi-check2-circle me-2"></i> Selesai & Kembali ke Menu
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Mobile Sticky Bottom Navbar */}
                <div className="fixed-bottom bg-white shadow-lg d-flex d-lg-none justify-content-around py-2 w-100" style={{ borderTop: '1px solid #e2e8f0', paddingBottom: 'calc(env(safe-area-inset-bottom) + 8px)', zIndex: 1000 }}>
                    <div className="text-center pt-2" style={{ color: '#02237D', cursor: 'pointer' }} onClick={() => navigate('/home')}>
                        <i className="bi bi-grid-fill fs-5"></i>
                        <div style={{ fontSize: '0.7rem', fontWeight: 700, marginTop: '2px' }}>Beranda</div>
                    </div>
                    <div className="text-center pt-2 text-secondary" style={{ cursor: 'pointer' }} onClick={() => navigate('/flashcards')}>
                        <i className="bi bi-files fs-5"></i>
                        <div style={{ fontSize: '0.7rem', fontWeight: 500, marginTop: '2px' }}>Flashcard</div>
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