import { useEffect, useState } from 'react';
import TimerBadge from '../components/TimerBadge';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

export default function Home() {
    const [userName, setUserName] = useState('');
    const [topics, setTopics] = useState([]);
    const navigate = useNavigate();

    // State untuk form Edit Topik
    const [showEditForm, setShowEditForm] = useState(false);
    const [isEditing, setIsEditing] = useState(null);
    const [formData, setFormData] = useState({ title: '', completed: 0, total: 10 });

    useEffect(() => {
        const storedName = localStorage.getItem('userName');
        if (!storedName) {
            navigate('/login');
        } else {
            setUserName(storedName);
            fetchTopics();
        }
    }, [navigate]);

    const fetchTopics = async () => {
        try {
            const res = await fetch('/api/topics');
            const data = await res.json();
            if (res.ok) {
                setTopics(data.data ?? data ?? []);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`/api/topics/${isEditing}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                fetchTopics();
                resetForm();
            }
        } catch (error) {
            alert("Error saving topic");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Apakah anda yakin menghapus topik ini?")) return;
        try {
            const res = await fetch(`/api/topics/${id}`, { method: 'DELETE' });
            if (res.ok) fetchTopics();
        } catch (error) {
            console.error(error)
        }
    };

    const resetForm = () => {
        setShowEditForm(false);
        setIsEditing(null);
        setFormData({ title: '', completed: 0, total: 10 });
    };

    const handleEditInit = (t) => {
        setIsEditing(t.id);
        setFormData({ title: t.title, completed: t.completed, total: t.total });
        setShowEditForm(true);
    };

    return (
        <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', display: 'flex', fontFamily: "'Inter', system-ui, sans-serif" }}>
            
            {/* --- INJECTED CSS UNTUK UI PROFESIONAL & ANIMASI EMPTY STATE --- */}
            <style>
                {`
                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-up {
                    opacity: 0;
                    animation: fadeInUp 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
                }
                
                /* Kartu Topik yang Clean */
                .topic-card {
                    background: #ffffff;
                    border: 1px solid #e2e8f0;
                    border-radius: 16px;
                    transition: all 0.3s ease;
                }
                .topic-card:hover {
                    transform: translateY(-4px);
                    border-color: #cbd5e1;
                    box-shadow: 0 12px 24px -8px rgba(15, 23, 42, 0.08);
                }

                /* Tombol Aksi Elegan */
                .btn-primary-custom {
                    background-color: #02237D;
                    color: #ffffff;
                    border-radius: 10px;
                    font-weight: 500;
                    font-size: 0.95rem;
                    padding: 8px 20px;
                    transition: all 0.3s ease;
                    border: 1px solid #02237D;
                }
                .btn-primary-custom:hover {
                    background-color: #1e40a6;
                    transform: translateY(-2px);
                    box-shadow: 0 8px 15px rgba(2, 35, 125, 0.2);
                    color: white;
                }

                .btn-secondary-custom {
                    background-color: #ffffff;
                    color: #0f172a;
                    border: 1px solid #e2e8f0;
                    border-radius: 10px;
                    font-weight: 500;
                    padding: 8px 20px;
                    transition: all 0.2s ease;
                }
                .btn-secondary-custom:hover {
                    background-color: #f8fafc;
                    border-color: #cbd5e1;
                }

                /* Widget Pintar (Pomodoro/AI) */
                .smart-widget {
                    background: #ffffff;
                    border: 1px solid #e2e8f0;
                    border-radius: 12px;
                    padding: 12px 20px;
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    cursor: pointer;
                    transition: all 0.2s ease;
                }
                .smart-widget:hover {
                    border-color: #94a3b8;
                    background: #f8fafc;
                    transform: translateY(-2px);
                }

                /* Animasi Empty State (Intermezzo) */
                @keyframes floatSpace {
                    0% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(-15px) rotate(3deg); }
                    100% { transform: translateY(0px) rotate(0deg); }
                }
                .empty-state-icon {
                    width: 120px;
                    height: 120px;
                    background: linear-gradient(135deg, #e0e7ff 0%, #dbeafe 100%);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0 auto;
                    box-shadow: 0 10px 25px rgba(59, 130, 246, 0.2);
                    animation: floatSpace 4s ease-in-out infinite;
                }
                @keyframes pulseBlue {
                    0% { box-shadow: 0 0 0 0 rgba(2, 35, 125, 0.4); }
                    70% { box-shadow: 0 0 0 12px rgba(2, 35, 125, 0); }
                    100% { box-shadow: 0 0 0 0 rgba(2, 35, 125, 0); }
                }
                .btn-pulse {
                    animation: pulseBlue 2s infinite;
                }

                /* Ikon Edit/Delete Tersamar */
                .action-icon {
                    color: #94a3b8;
                    transition: color 0.2s ease;
                    padding: 6px;
                    border-radius: 6px;
                }
                .action-icon:hover { background-color: #f1f5f9; }
                .action-icon.edit:hover { color: #3b82f6; }
                .action-icon.delete:hover { color: #ef4444; }

                /* Progress Bar Elegan */
                .progress-thin {
                    height: 6px;
                    border-radius: 8px;
                    background-color: #f1f5f9;
                    overflow: hidden;
                }
                .progress-bar-elegant {
                    background-color: #3b82f6;
                    border-radius: 8px;
                    transition: width 1s cubic-bezier(0.4, 0, 0.2, 1);
                }
                `}
            </style>

            {/* Desktop Sidebar */}
            <Sidebar activePage="dashboard" />

            {/* Main Content Area */}
            <div className="flex-grow-1 d-flex flex-column" style={{ overflowX: 'hidden' }}>

                {/* Top Navbar (Blue Professional Gradient) */}
                <div className="d-flex align-items-center justify-content-between py-3 px-4 w-100 shadow-sm" 
                     style={{ background: 'linear-gradient(135deg, #02237D 0%, #1e40a6 100%)', zIndex: 10 }}>
                    <div className="d-flex align-items-center gap-2 text-white">
                        <img src="/logo.png" alt="Logo" className="d-lg-none bg-white p-1" style={{ width: '32px', height: '32px', borderRadius: '8px' }} />
                        <span className="fw-semibold text-truncate d-inline d-lg-none ms-1">StudyBuddy</span>
                        
                        <div className="d-none d-lg-flex flex-column">
                            <span style={{ fontSize: '0.8rem', color: '#cbd5e1', fontWeight: 500, letterSpacing: '0.5px' }}>DASHBOARD OVERVIEW</span>
                            <span className="fw-bold fs-6">Selamat datang kembali, {userName} 👋</span>
                        </div>
                    </div>
                    {/* Pastikan komponen TimerBadge Anda mendukung warna text putih, atau sudah responsif terhadap background gelap */}
                    <TimerBadge />
                </div>

                {/* Dashboard Container */}
                <div className="container-fluid px-4 px-lg-5 pb-5 pt-4 position-relative">

                    {/* Quick Action Widgets */}
                    <div className="d-flex flex-wrap gap-3 mb-4 animate-fade-up">
                        <div className="smart-widget" onClick={() => navigate('/pomodoro')}>
                            <div className="d-flex justify-content-center align-items-center rounded-circle" 
                                 style={{ width: '36px', height: '36px', backgroundColor: '#fef3c7', color: '#d97706' }}>
                                <i className="bi bi-stopwatch-fill fs-6"></i>
                            </div>
                            <div>
                                <h6 className="fw-bold mb-0" style={{ color: '#1e293b', fontSize: '0.9rem' }}>Fokus Pomodoro</h6>
                            </div>
                        </div>
                        <div className="smart-widget" onClick={() => navigate('/tanya-ai')}>
                            <div className="d-flex justify-content-center align-items-center rounded-circle" 
                                 style={{ width: '36px', height: '36px', backgroundColor: '#dbeafe', color: '#2563eb' }}>
                                <i className="bi bi-robot fs-6"></i>
                            </div>
                            <div>
                                <h6 className="fw-bold mb-0" style={{ color: '#1e293b', fontSize: '0.9rem' }}>Asisten AI</h6>
                            </div>
                        </div>
                    </div>

                    {/* Header Topik & Tombol Tambah */}
                    <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-end mb-4 animate-fade-up" style={{ animationDelay: '0.1s' }}>
                        <div className="mb-3 mb-sm-0">
                            <h3 className="fw-bold mb-1" style={{ color: '#0f172a', letterSpacing: '-0.5px' }}>Topik Pembelajaran</h3>
                            <p className="text-secondary mb-0" style={{ fontSize: '0.9rem' }}>Kelola materi dan pantau progres belajarmu hari ini.</p>
                        </div>
                        {/* Tombol Tambah Topik yang proporsional */}
                        <div>
                            <button onClick={() => navigate('/add-topic')} className="btn btn-primary-custom d-flex align-items-center justify-content-center gap-2">
                                <i className="bi bi-plus-circle-fill"></i> Tambah Topik
                            </button>
                        </div>
                    </div>

                    {/* Modal Form Edit (Inline / Clean Form) */}
                    {showEditForm && (
                        <div className="card mb-4 border-0 animate-fade-up" style={{ borderRadius: '16px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                            <div className="card-body p-4">
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <h6 className="fw-bold mb-0" style={{ color: '#0f172a' }}>Edit Topik</h6>
                                    <button type="button" className="btn-close" style={{ fontSize: '0.8rem' }} onClick={resetForm}></button>
                                </div>
                                <form onSubmit={handleEditSubmit}>
                                    <div className="row g-3">
                                        <div className="col-12 col-md-4">
                                            <label className="form-label text-secondary" style={{ fontSize: '0.85rem', fontWeight: 500 }}>Judul Topik</label>
                                            <input type="text" className="form-control" style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', fontSize: '0.95rem' }} value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} required />
                                        </div>
                                        <div className="col-6 col-md-3">
                                            <label className="form-label text-secondary" style={{ fontSize: '0.85rem', fontWeight: 500 }}>Materi Selesai</label>
                                            <input type="number" min="0" className="form-control" style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', fontSize: '0.95rem' }} value={formData.completed} onChange={e => setFormData({ ...formData, completed: parseInt(e.target.value) })} required />
                                        </div>
                                        <div className="col-6 col-md-3">
                                            <label className="form-label text-secondary" style={{ fontSize: '0.85rem', fontWeight: 500 }}>Total Materi</label>
                                            <input type="number" min="1" className="form-control" style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', fontSize: '0.95rem' }} value={formData.total} onChange={e => setFormData({ ...formData, total: parseInt(e.target.value) })} required />
                                        </div>
                                        <div className="col-12 col-md-2 d-flex align-items-end">
                                            <button type="submit" className="btn btn-primary-custom w-100">Simpan</button>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}

                    {/* Intermezzo: EMPTY STATE / JIKA TOPIK KOSONG */}
                    {topics.length === 0 ? (
                        <div className="card border-0 animate-fade-up d-flex flex-column align-items-center justify-content-center text-center p-5" style={{ borderRadius: '20px', backgroundColor: '#ffffff', border: '1px dashed #cbd5e1', minHeight: '40vh' }}>
                            <div className="empty-state-icon mb-4">
                                <i className="bi bi-rocket-takeoff-fill" style={{ fontSize: '3.5rem', color: '#2563eb' }}></i>
                            </div>
                            <h4 className="fw-bold" style={{ color: '#0f172a' }}>Belum Ada Petualangan Belajar!</h4>
                            <p className="text-secondary mb-4 mx-auto" style={{ maxWidth: '450px', fontSize: '0.95rem' }}>
                                Perjalanan ribuan baris kode dan berjuta ilmu dimulai dengan satu topik. Yuk, tambahkan materi belajarmu sekarang dan mulai perjalananmu!
                            </p>
                            <button onClick={() => navigate('/add-topic')} className="btn btn-primary-custom btn-pulse px-4 py-2 d-flex align-items-center gap-2">
                                <i className="bi bi-plus-lg fw-bold"></i> Buat Topik Pertamamu
                            </button>
                        </div>
                    ) : (
                        /* Item Topics Grid (Jika ada Topik) */
                        <div className="row g-4">
                            {topics.map((t, index) => {
                                let progress = (t.completed / t.total) * 100;
                                if (progress > 100) progress = 100;
                                const isDone = progress === 100;

                                return (
                                    <div key={t.id} className="col-12 col-md-6 col-xl-4 animate-fade-up" style={{ animationDelay: `${(index * 0.1) + 0.2}s` }}>
                                        <div className="topic-card h-100 d-flex flex-column p-4">
                                            
                                            {/* Header Card */}
                                            <div className="d-flex justify-content-between align-items-start mb-2">
                                                <h5 className="fw-bold mb-0 text-truncate pe-2" style={{ color: '#0f172a', fontSize: '1.1rem' }}>
                                                    {t.title}
                                                </h5>
                                                <div className="d-flex gap-1">
                                                    <i className="bi bi-pencil-fill action-icon edit fs-6" style={{ cursor: 'pointer' }} onClick={() => handleEditInit(t)} title="Edit"></i>
                                                    <i className="bi bi-trash3-fill action-icon delete fs-6" style={{ cursor: 'pointer' }} onClick={() => handleDelete(t.id)} title="Hapus"></i>
                                                </div>
                                            </div>

                                            <p className="text-secondary mb-4" style={{ fontSize: '0.85rem' }}>
                                                {t.completed} / {t.total} modul telah dipelajari
                                            </p>

                                            {/* Bagian Bawah Card */}
                                            <div className="mt-auto">
                                                <div className="d-flex justify-content-between align-items-center mb-2">
                                                    <span style={{ color: '#64748b', fontSize: '0.8rem', fontWeight: 600 }}>Progres Belajar</span>
                                                    <span className="fw-bold" style={{ color: isDone ? '#10b981' : '#3b82f6', fontSize: '0.85rem' }}>
                                                        {Math.round(progress)}%
                                                    </span>
                                                </div>
                                                
                                                <div className="progress-thin mb-4">
                                                    <div className={`progress-bar-elegant ${isDone ? 'bg-success' : ''}`} style={{ width: `${progress}%`, height: '100%' }}></div>
                                                </div>

                                                <button
                                                    onClick={(e) => { e.preventDefault(); navigate(`/projects/${t.id}/modules`); }}
                                                    className="btn w-100 btn-secondary-custom d-flex justify-content-center align-items-center gap-2"
                                                >
                                                    {isDone ? 'Ulas Materi' : 'Lanjut Belajar'} 
                                                    <i className="bi bi-arrow-right"></i>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                    
                </div>

                {/* Mobile Sticky Bottom Navbar */}
                <div className="fixed-bottom d-flex d-lg-none justify-content-around py-2 w-100" style={{ backgroundColor: '#ffffff', borderTop: '1px solid #e2e8f0', paddingBottom: 'calc(env(safe-area-inset-bottom) + 8px)', zIndex: 1000 }}>
                    <div className="text-center pt-2" style={{ color: '#02237D', cursor: 'pointer' }}>
                        <i className="bi bi-grid-fill fs-5"></i>
                        <div style={{ fontSize: '0.7rem', fontWeight: 600, marginTop: '2px' }}>Beranda</div>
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