import { useEffect, useState } from 'react';
import TimerBadge from '../components/TimerBadge';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

export default function RuteBelajar() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [modules, setModules] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchModules();
    }, [id]);

    const fetchModules = async () => {
        try {
            const res = await fetch(`/api/topics/${id}/modules`);
            const data = await res.json();
            if (res.ok) {
                setModules(data.data ?? data ?? []);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const statusConfig = (m) => {
        if (m.status === 'mastered') {
            return { icon: 'bi-check-circle-fill', colorClass: 'text-success', bgClass: 'bg-success', borderClass: 'border-success', isMastered: true };
        }
        if (m.is_locked) {
            return { icon: 'bi-lock-fill', colorClass: 'text-secondary', bgClass: 'bg-secondary', borderClass: 'border-secondary', isLocked: true };
        }
        // Active / Unlocked
        return { icon: 'bi-play-circle-fill', colorClass: 'text-primary', bgClass: 'bg-primary', borderClass: 'border-primary', isActive: true };
    };

    const allMastered = modules.length > 0 && modules.every(m => m.status === 'mastered');

    return (
        <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', display: 'flex', fontFamily: "'Inter', system-ui, sans-serif" }}>
            
            {/* --- INJECTED CSS UNTUK UI PROFESIONAL --- */}
            <style>
                {`
                @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                .animate-fade-up { opacity: 0; animation: fadeInUp 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; }
                
                .hover-lift { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); cursor: pointer; }
                .hover-lift:hover { transform: translateY(-4px); box-shadow: 0 12px 24px -8px rgba(15, 23, 42, 0.1) !important; border-color: #3b82f6 !important; }
                
                .locked-card { opacity: 0.65; cursor: not-allowed; background-color: #f1f5f9; border: 1px dashed #cbd5e1; }
                
                .module-card { border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff; transition: all 0.3s ease; }
                
                @keyframes pulseGlow {
                    0% { box-shadow: 0 0 0 0 rgba(217, 119, 6, 0.4); }
                    70% { box-shadow: 0 0 0 15px rgba(217, 119, 6, 0); }
                    100% { box-shadow: 0 0 0 0 rgba(217, 119, 6, 0); }
                }
                .final-exam-active { animation: pulseGlow 2s infinite; border: 2px solid #f59e0b !important; background: linear-gradient(to right, #fffbeb, #fef3c7); cursor: pointer; transition: transform 0.3s ease; }
                .final-exam-active:hover { transform: translateY(-3px); }
                `}
            </style>

            <Sidebar activePage="dashboard" />

            {/* Main Content Area */}
            <div className="flex-grow-1 d-flex flex-column" style={{ overflowX: 'hidden', paddingBottom: '90px' }}>
                
                {/* Top Navbar (Blue Professional Gradient) */}
                <div className="d-flex align-items-center justify-content-between py-3 px-4 shadow-sm w-100 flex-shrink-0" style={{ background: 'linear-gradient(135deg, #02237D 0%, #1e40a6 100%)', zIndex: 10 }}>
                    <div className="d-flex align-items-center gap-3 text-white">
                        <div 
                            className="d-flex justify-content-center align-items-center rounded-circle" 
                            style={{ width: '36px', height: '36px', backgroundColor: 'rgba(255,255,255,0.1)', cursor: 'pointer', transition: 'all 0.2s' }}
                            onClick={() => navigate('/home')}
                            onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.2)'}
                            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'}
                        >
                            <i className="bi bi-arrow-left fs-5"></i>
                        </div>
                        <div className="d-flex flex-column">
                            <span style={{ fontSize: '0.75rem', color: '#cbd5e1', fontWeight: 600, letterSpacing: '0.5px' }}>DASHBOARD</span>
                            <span className="fw-bold fs-6">Rute Belajar</span>
                        </div>
                    </div>
                    <div className="d-flex align-items-center flex-shrink-0">
                        <TimerBadge />
                    </div>
                </div>

                {/* Dashboard Container */}
                <div className="container mt-4 mt-md-5 mx-auto px-4" style={{ maxWidth: '800px' }}>
                    
                    {/* Header Rute Belajar */}
                    <div className="text-center mb-5 animate-fade-up">
                        <div className="d-inline-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary rounded-circle mb-3" style={{ width: '64px', height: '64px' }}>
                            <i className="bi bi-map-fill fs-2"></i>
                        </div>
                        <h3 className="fw-bold text-dark">Peta Modul Pembelajaran</h3>
                        <p className="text-secondary mb-0 mx-auto" style={{ fontSize: '0.95rem', maxWidth: '500px' }}>
                            Selesaikan setiap modul secara berurutan untuk membuka kunci dan mencapai ujian akhir.
                        </p>
                    </div>

                    {loading && (
                        <div className="d-flex flex-column align-items-center justify-content-center mt-5 text-muted animate-fade-up">
                            <div className="spinner-border text-primary mb-3" role="status"></div>
                            <p className="fw-semibold">Menyusun rute pembelajaran Anda...</p>
                        </div>
                    )}

                    {!loading && modules.length === 0 && (
                        <div className="text-center mt-4 p-5 animate-fade-up" style={{ backgroundColor: '#ffffff', borderRadius: '24px', border: '1px dashed #cbd5e1' }}>
                            <i className="bi bi-folder-x fs-1 text-secondary mb-3 d-block"></i>
                            <h5 className="fw-bold text-dark">Belum Ada Sub-materi</h5>
                            <p className="text-muted">Topik ini belum memiliki modul untuk dipelajari.</p>
                        </div>
                    )}

                    {/* Timeline Modul */}
                    <div className="position-relative">
                        {!loading && modules.map((m, idx) => {
                            const config = statusConfig(m);
                            
                            return (
                                <div key={m.id} className="animate-fade-up position-relative" style={{ animationDelay: `${idx * 0.1}s` }}>
                                    
                                    {/* Garis Vertikal Penghubung (kecuali item terakhir) */}
                                    {idx !== modules.length - 1 && (
                                        <div className="position-absolute" style={{ 
                                            left: '38px', top: '70px', bottom: '-20px', width: '2px', 
                                            backgroundColor: config.isMastered ? '#22c55e' : '#e2e8f0', zIndex: 0 
                                        }}></div>
                                    )}

                                    <div 
                                        className={`module-card d-flex align-items-center p-3 p-md-4 mb-3 position-relative z-1 shadow-sm
                                            ${config.isLocked ? 'locked-card' : 'hover-lift'}
                                            ${config.isMastered ? 'border-success' : ''}
                                        `}
                                        onClick={() => !config.isLocked && navigate(`/modules/${m.id}`)}
                                        style={config.isMastered ? { backgroundColor: '#f0fdf4' } : {}}
                                    >
                                        {/* Ikon Status */}
                                        <div 
                                            className={`d-flex align-items-center justify-content-center rounded-circle flex-shrink-0 ${config.bgClass} bg-opacity-10 ${config.colorClass}`} 
                                            style={{ width: '50px', height: '50px', border: `2px solid ${config.isMastered ? '#22c55e' : (config.isLocked ? 'transparent' : '#bfdbfe')}` }}
                                        >
                                            <i className={`bi ${config.icon} fs-4`}></i>
                                        </div>

                                        {/* Info Modul */}
                                        <div className="flex-grow-1 ms-3 ms-md-4 overflow-hidden">
                                            <div className="d-flex align-items-center gap-2 mb-1">
                                                <span className={`badge ${config.bgClass} bg-opacity-10 ${config.colorClass} border ${config.borderClass}-subtle`} style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }}>
                                                    MODUL {idx + 1}
                                                </span>
                                                {config.isMastered && <span className="text-success small fw-bold"><i className="bi bi-check2-all me-1"></i>Selesai</span>}
                                            </div>
                                            <h6 className="fw-bold mb-0 text-dark text-truncate" style={{ fontSize: '1.05rem' }}>{m.title}</h6>
                                        </div>

                                        {/* Chevron Indicator */}
                                        <div className="ms-3 flex-shrink-0">
                                            {!config.isLocked ? (
                                                <div className="d-flex align-items-center justify-content-center rounded-circle bg-light" style={{ width: '36px', height: '36px' }}>
                                                    <i className="bi bi-chevron-right text-dark"></i>
                                                </div>
                                            ) : (
                                                <i className="bi bi-lock text-secondary fs-5"></i>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Ujian Akhir (Exam) */}
                    {!loading && modules.length > 0 && (
                        <div className="animate-fade-up mt-5" style={{ animationDelay: `${modules.length * 0.1}s` }}>
                            <div 
                                className={`card border-0 p-4 p-md-4 rounded-4 text-center text-md-start d-flex flex-column flex-md-row align-items-center justify-content-between
                                    ${allMastered ? 'final-exam-active shadow' : 'locked-card shadow-sm'}
                                `}
                                onClick={() => allMastered && navigate(`/projects/${id}/exam`)}
                            >
                                <div className="d-flex flex-column flex-md-row align-items-center gap-3 gap-md-4 mb-3 mb-md-0">
                                    <div className="d-flex align-items-center justify-content-center rounded-circle" style={{ width: '64px', height: '64px', backgroundColor: allMastered ? '#fef3c7' : '#e2e8f0', color: allMastered ? '#d97706' : '#94a3b8' }}>
                                        <i className={`bi ${allMastered ? 'bi-trophy-fill' : 'bi-shield-lock-fill'} fs-1`}></i>
                                    </div>
                                    <div>
                                        <div className="fw-bold mb-1" style={{ fontSize: '0.8rem', color: allMastered ? '#d97706' : '#64748b', letterSpacing: '1px' }}>
                                            <i className="bi bi-star-fill me-1"></i> TANTANGAN AKHIR
                                        </div>
                                        <h4 className="fw-bold mb-0" style={{ color: allMastered ? '#451a03' : '#475569' }}>Ujian Akhir Topik</h4>
                                        <p className="mb-0 mt-1" style={{ fontSize: '0.9rem', color: allMastered ? '#92400e' : '#94a3b8' }}>
                                            {allMastered ? 'Buktikan penguasaanmu atas semua modul!' : 'Selesaikan semua modul untuk membuka ujian ini.'}
                                        </p>
                                    </div>
                                </div>
                                <button className={`btn fw-bold px-4 py-2 flex-shrink-0 ${allMastered ? 'btn-warning text-dark shadow-sm' : 'btn-light text-muted border'}`} disabled={!allMastered} style={{ borderRadius: '12px' }}>
                                    {allMastered ? 'Mulai Ujian' : 'Terkunci'}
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