import { useEffect, useState } from 'react';
import TimerBadge from '../components/TimerBadge';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

// Komponen Toggle Modern
const SettingToggle = ({ title, subtitle, checked = false }) => (
    <div className="card border-0 mb-3 shadow-sm hover-lift" style={{ borderRadius: '16px', backgroundColor: '#ffffff' }}>
        <div className="card-body p-3 p-md-4 d-flex justify-content-between align-items-center">
            <div className="pe-3">
                <div className="fw-bold text-dark" style={{ fontSize: '0.95rem' }}>{title}</div>
                <div className="text-secondary mt-1" style={{ fontSize: '0.8rem', lineHeight: '1.4' }}>{subtitle}</div>
            </div>
            <div className="form-check form-switch m-0 ms-auto" style={{ transform: 'scale(1.2)' }}>
                <input className="form-check-input" type="checkbox" role="switch" defaultChecked={checked} style={{ cursor: 'pointer' }} />
            </div>
        </div>
    </div>
);

// Komponen List Menu Modern
const ListItem = ({ icon, title, isBorder = true, onClick }) => (
    <div 
        className={`d-flex align-items-center p-3 p-md-4 list-item-custom ${isBorder ? 'border-bottom' : ''}`} 
        onClick={onClick}
        style={{ borderColor: '#f1f5f9' }}
    >
        <div className="icon-wrapper bg-primary bg-opacity-10 text-primary rounded-circle d-flex justify-content-center align-items-center me-3" style={{ width: '40px', height: '40px' }}>
            <i className={`${icon} fs-5`}></i>
        </div>
        <div className="flex-grow-1 fw-semibold text-dark" style={{ fontSize: '0.95rem' }}>{title}</div>
        <i className="bi bi-chevron-right text-muted fs-5"></i>
    </div>
);

export default function Profile() {
    const [userName, setUserName] = useState('');
    const [email, setEmail] = useState('');
    const [topicCount, setTopicCount] = useState(0);
    const [loadingProfile, setLoadingProfile] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [tempName, setTempName] = useState('');
    const [tempEmail, setTempEmail] = useState('');
    const [saveLoading, setSaveLoading] = useState(false);
    const [saveError, setSaveError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchProfile();
        fetchTopicCount();
    }, []);

    const fetchProfile = async () => {
        setLoadingProfile(true);
        try {
            const res = await fetch('/api/profile/me');
            if (!res.ok) {
                // Jika tidak terautentikasi, arahkan ke login
                if (res.status === 401 || res.status === 403) {
                    navigate('/login');
                }
                return;
            }
            const data = await res.json();
            const user = data.user ?? data;
            setUserName(user.name ?? '');
            setEmail(user.email ?? '');
            if (user.role) {
                localStorage.setItem('role', user.role);
            }
        } catch {
            // Gagal fetch, biarkan user tetap di halaman dengan data kosong
        } finally {
            setLoadingProfile(false);
        }
    };

    const fetchTopicCount = async () => {
        try {
            const res = await fetch('/api/topics');
            if (!res.ok) return;
            const data = await res.json();
            const topics = data.data ?? data ?? [];
            setTopicCount(Array.isArray(topics) ? topics.length : 0);
        } catch {
            // Gagal fetch topics, biarkan count tetap 0
        }
    };

    const handleLogout = async () => {
        if (!window.confirm('Apakah anda yakin ingin keluar?')) return;
        try {
            await fetch('/api/logout', { method: 'POST' });
        } catch {
            // Tetap lanjutkan logout meski request gagal
        }
        localStorage.removeItem('userName');
        localStorage.removeItem('userEmail');
        navigate('/login');
    };

    const handleSaveProfile = async () => {
        if (!tempName.trim() || !tempEmail.trim()) {
            setSaveError('Nama dan email tidak boleh kosong!');
            return;
        }
        setSaveLoading(true);
        setSaveError('');
        try {
            const res = await fetch('/api/profile/me', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: tempName.trim(), email: tempEmail.trim() })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                setSaveError(data.message || 'Gagal menyimpan perubahan. Coba lagi.');
                return;
            }
            const updated = data.user ?? data;
            setUserName(updated.name ?? tempName);
            setEmail(updated.email ?? tempEmail);
            // Update localStorage agar navbar Home juga sinkron
            localStorage.setItem('userName', updated.name ?? tempName);
            setIsEditing(false);
        } catch {
            setSaveError('Tidak dapat terhubung ke server. Coba lagi.');
        } finally {
            setSaveLoading(false);
        }
    };

    // ==========================================
    // TAMPILAN MODE EDIT PROFIL
    // ==========================================
    if (isEditing) {
        return (
            <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', display: 'flex', fontFamily: "'Inter', system-ui, sans-serif" }}>
                
                {/* INJECTED CSS */}
                <style>
                    {`
                    @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                    .animate-fade-up { opacity: 0; animation: fadeInUp 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; }
                    .input-custom { border: 1px solid #cbd5e1; border-radius: 12px; background: #f8fafc; padding: 14px 16px; font-size: 0.95rem; transition: all 0.3s ease; }
                    .input-custom:focus { border-color: #3b82f6; background: #ffffff; box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1); outline: none; }
                    .btn-primary-custom { background: linear-gradient(135deg, #02237D 0%, #1e40a6 100%); color: #ffffff; border-radius: 12px; font-weight: 600; padding: 14px; transition: all 0.3s ease; border: none; }
                    .btn-primary-custom:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 10px 20px rgba(2, 35, 125, 0.2); color: white; }
                    .btn-primary-custom:disabled { opacity: 0.7; cursor: not-allowed; }
                    `}
                </style>

                <Sidebar activePage="profile" />

                <div className="flex-grow-1 d-flex flex-column" style={{ overflowX: 'hidden', paddingBottom: '90px' }}>
                    {/* Top Navbar */}
                    <div className="d-flex align-items-center justify-content-between text-white py-3 px-4 shadow-sm w-100 flex-shrink-0" style={{ background: 'linear-gradient(135deg, #02237D 0%, #1e40a6 100%)', zIndex: 10 }}>
                        <div className="d-flex align-items-center gap-3">
                            <div 
                                className="d-flex justify-content-center align-items-center rounded-circle" 
                                style={{ width: '36px', height: '36px', backgroundColor: 'rgba(255,255,255,0.1)', cursor: 'pointer', transition: 'all 0.2s' }}
                                onClick={() => setIsEditing(false)}
                                onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.2)'}
                                onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'}
                            >
                                <i className="bi bi-arrow-left fs-5"></i>
                            </div>
                            <span className="fw-bold fs-5">Edit Profil</span>
                        </div>
                        <TimerBadge />
                    </div>

                    <div className="container mt-5 px-4 mx-auto animate-fade-up" style={{ maxWidth: '600px' }}>
                        <div className="card border-0 shadow-sm p-4 p-md-5" style={{ borderRadius: '24px', backgroundColor: '#ffffff' }}>
                            <div className="mb-5 text-center">
                                <div className="position-relative d-inline-block">
                                    <div className="rounded-circle bg-primary d-flex align-items-center justify-content-center shadow mb-2" style={{ width: '100px', height: '100px', fontSize: '2.5rem', color: 'white', margin: '0 auto', border: '4px solid #eff6ff' }}>
                                        {tempName.charAt(0).toUpperCase() || '?'}
                                    </div>
                                    <div className="position-absolute bg-white rounded-circle shadow-sm d-flex justify-content-center align-items-center" style={{ width: '32px', height: '32px', bottom: '0', right: '0', cursor: 'pointer', color: '#02237D' }}>
                                        <i className="bi bi-camera-fill"></i>
                                    </div>
                                </div>
                                <h5 className="fw-bold mt-3 text-dark">Informasi Dasar</h5>
                                <p className="text-muted small">Perbarui foto dan detail personal Anda di sini.</p>
                            </div>

                            {saveError && (
                                <div className="alert alert-danger py-3 d-flex align-items-center rounded-3 mb-4" style={{ fontSize: '0.9rem' }}>
                                    <i className="bi bi-exclamation-triangle-fill me-2 fs-5"></i>
                                    <div>{saveError}</div>
                                </div>
                            )}

                            <div className="mb-4">
                                <label className="form-label text-dark fw-bold" style={{ fontSize: '0.9rem' }}>Nama Lengkap</label>
                                <input type="text" className="form-control input-custom" value={tempName} onChange={e => setTempName(e.target.value)} placeholder="Masukkan nama" />
                            </div>
                            <div className="mb-5">
                                <label className="form-label text-dark fw-bold" style={{ fontSize: '0.9rem' }}>Email Address</label>
                                <input type="email" className="form-control input-custom" value={tempEmail} onChange={e => setTempEmail(e.target.value)} placeholder="Masukkan email" />
                            </div>

                            <button
                                className="btn w-100 btn-primary-custom d-flex justify-content-center align-items-center gap-2"
                                onClick={handleSaveProfile}
                                disabled={saveLoading}
                            >
                                {saveLoading ? (
                                    <><span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Menyimpan...</>
                                ) : (
                                    <><i className="bi bi-check2-circle fs-5"></i> Simpan Perubahan</>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // ==========================================
    // TAMPILAN MODE LIHAT PROFIL (VIEW)
    // ==========================================
    return (
        <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', display: 'flex', fontFamily: "'Inter', system-ui, sans-serif" }}>
            
            {/* INJECTED CSS UNTUK ANIMASI & STYLING */}
            <style>
                {`
                @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                .animate-fade-up { opacity: 0; animation: fadeInUp 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; }
                
                @keyframes spinGradient { 100% { transform: rotate(360deg); } }
                .profile-avatar-wrapper { position: relative; display: inline-block; }
                .profile-avatar-glow { position: absolute; inset: -4px; background: linear-gradient(135deg, #3b82f6, #8b5cf6, #ec4899, #3b82f6); background-size: 200% 200%; border-radius: 50%; z-index: 0; animation: spinGradient 4s linear infinite; opacity: 0.8; filter: blur(4px); }
                
                .hover-lift { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
                .hover-lift:hover { transform: translateY(-3px); box-shadow: 0 12px 24px rgba(0,0,0,0.06) !important; border-color: #cbd5e1 !important; }
                
                .list-item-custom { cursor: pointer; transition: all 0.2s ease; background-color: transparent; }
                .list-item-custom:hover { background-color: #f8fafc; }
                .list-item-custom:hover .icon-wrapper { background-color: #02237D !important; color: white !important; transform: scale(1.1); }
                
                .btn-danger-outline { color: #ef4444; border: 2px solid #fecaca; background: white; transition: all 0.3s ease; }
                .btn-danger-outline:hover { background: #fee2e2; border-color: #ef4444; transform: translateY(-2px); }
                `}
            </style>

            <Sidebar activePage="profile" />

            <div className="flex-grow-1 d-flex flex-column" style={{ overflowX: 'hidden', paddingBottom: '90px' }}>
                
                {/* Top Navbar */}
                <div className="d-flex align-items-center justify-content-between text-white py-3 px-4 shadow-sm position-relative w-100 flex-shrink-0" style={{ background: 'linear-gradient(135deg, #02237D 0%, #1e40a6 100%)', zIndex: 10 }}>
                    <div className="d-flex align-items-center gap-3">
                        <div 
                            className="d-lg-none d-flex justify-content-center align-items-center rounded-circle" 
                            style={{ width: '36px', height: '36px', backgroundColor: 'rgba(255,255,255,0.1)', cursor: 'pointer' }}
                            onClick={() => navigate(-1)}
                        >
                            <i className="bi bi-arrow-left fs-5"></i>
                        </div>
                        <div className="d-flex flex-column">
                            <span style={{ fontSize: '0.75rem', color: '#cbd5e1', fontWeight: 600, letterSpacing: '0.5px' }}>PENGATURAN AKUN</span>
                            <span className="fw-bold fs-6">Profil Saya</span>
                        </div>
                    </div>
                    <TimerBadge />
                </div>

                <div className="container mt-4 px-3 px-md-4 mx-auto" style={{ maxWidth: '800px' }}>
                    
                    {/* Profile Header (Avatar & Nama) */}
                    <div className="text-center mb-5 animate-fade-up">
                        {loadingProfile ? (
                            <div className="py-5">
                                <div className="spinner-border text-primary" role="status"></div>
                            </div>
                        ) : (
                            <div className="d-flex flex-column align-items-center bg-white p-4 rounded-4 shadow-sm border" style={{ borderColor: '#e2e8f0' }}>
                                <div className="profile-avatar-wrapper mb-3">
                                    <div className="profile-avatar-glow"></div>
                                    <div className="rounded-circle bg-primary d-flex align-items-center justify-content-center position-relative shadow" style={{ width: '96px', height: '96px', fontSize: '2.5rem', color: 'white', border: '4px solid #ffffff', zIndex: 1 }}>
                                        {userName.charAt(0).toUpperCase() || '?'}
                                    </div>
                                    {/* VIP Star Badge */}
                                    <div className="position-absolute bg-warning rounded-circle d-flex align-items-center justify-content-center shadow" style={{ width: '28px', height: '28px', bottom: '0', right: '-4px', border: '3px solid #ffffff', zIndex: 2 }}>
                                        <i className="bi bi-star-fill text-white" style={{ fontSize: '12px' }}></i>
                                    </div>
                                </div>
                                <h4 className="fw-bold mt-2 mb-1 text-dark">{userName || '—'}</h4>
                                <p className="text-secondary mb-3" style={{ fontSize: '0.95rem' }}>{email || '—'}</p>
                                <span className="badge bg-primary bg-opacity-10 text-primary border border-primary-subtle rounded-pill px-3 py-2 fw-semibold">
                                    Pelajar Aktif
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Stats Section */}
                    <div className="row g-3 mb-5 animate-fade-up" style={{ animationDelay: '0.1s' }}>
                        <div className="col-4">
                            <div className="card h-100 border-0 shadow-sm text-center py-3 hover-lift" style={{ backgroundColor: '#ffffff', borderRadius: '16px' }}>
                                <h4 className="fw-bold mb-1 text-primary">{topicCount}</h4>
                                <div className="text-secondary fw-semibold" style={{ fontSize: '0.75rem' }}>Topik Belajar</div>
                            </div>
                        </div>
                        <div className="col-4">
                            <div className="card h-100 border-0 shadow-sm text-center py-3 hover-lift" style={{ backgroundColor: '#ffffff', borderRadius: '16px' }}>
                                <h4 className="fw-bold mb-1 text-success"><i className="bi bi-infinity"></i></h4>
                                <div className="text-secondary fw-semibold" style={{ fontSize: '0.75rem' }}>Modul Selesai</div>
                            </div>
                        </div>
                        <div className="col-4">
                            <div className="card h-100 border-0 shadow-sm text-center py-3 hover-lift" style={{ backgroundColor: '#ffffff', borderRadius: '16px' }}>
                                <h4 className="fw-bold mb-1 text-warning"><i className="bi bi-clock-history"></i></h4>
                                <div className="text-secondary fw-semibold" style={{ fontSize: '0.75rem' }}>Jam Fokus</div>
                            </div>
                        </div>
                    </div>

                    {/* Pengaturan Belajar Section */}
                    <div className="mb-5 animate-fade-up" style={{ animationDelay: '0.2s' }}>
                        <h6 className="text-dark fw-bold mb-3 d-flex align-items-center gap-2">
                            <i className="bi bi-sliders text-primary"></i> Preferensi Belajar
                        </h6>
                        <SettingToggle title="Pomodoro Default" subtitle="Aktifkan timer 25 menit fokus otomatis" checked={true} />
                        <SettingToggle title="Notifikasi Review" subtitle="Pengingat belajar harian dari StudyBuddy" />
                        <SettingToggle title="Feynman Technique" subtitle="Jelaskan ulang materi untuk dinilai oleh AI" />
                        <SettingToggle title="Spaced Repetition" subtitle="Jadwalkan review flashcard secara cerdas" checked={true} />
                    </div>

                    {/* Lainnya Section */}
                    <div className="mb-5 animate-fade-up" style={{ animationDelay: '0.3s' }}>
                        <h6 className="text-dark fw-bold mb-3 d-flex align-items-center gap-2">
                            <i className="bi bi-grid-1x2-fill text-primary"></i> Pengaturan Akun & Umum
                        </h6>
                        <div className="card border-0 shadow-sm overflow-hidden" style={{ borderRadius: '16px', backgroundColor: '#ffffff' }}>
                            <ListItem icon="bi bi-person-fill" title="Edit Informasi Profil" onClick={() => { setTempName(userName); setTempEmail(email); setSaveError(''); setIsEditing(true); }} />
                            <ListItem icon="bi bi-bar-chart-fill" title="Laporan Statistik Belajar" />
                            <ListItem icon="bi bi-file-earmark-arrow-down-fill" title="Unduh Rangkuman Materi" />
                            <ListItem icon="bi bi-translate" title="Pengaturan Bahasa" />
                            <ListItem icon="bi bi-question-circle-fill" title="Pusat Bantuan (Help Center)" isBorder={false} />
                        </div>
                    </div>

                    {/* Logout Button */}
                    <div className="mb-5 pb-4 text-center animate-fade-up" style={{ animationDelay: '0.4s' }}>
                        <button onClick={handleLogout} className="btn btn-danger-outline w-100 py-3 fw-bold rounded-4" style={{ fontSize: '1rem' }}>
                            <i className="bi bi-box-arrow-right me-2"></i> Keluar dari Akun
                        </button>
                    </div>
                </div>

                {/* Mobile Sticky Bottom Navbar */}
                <div className="fixed-bottom bg-white shadow-lg d-flex d-lg-none justify-content-around py-2 w-100" style={{ borderTop: '1px solid #e2e8f0', paddingBottom: 'calc(env(safe-area-inset-bottom) + 8px)', zIndex: 1000 }}>
                    <div className="text-center pt-2 text-secondary" style={{ cursor: 'pointer' }} onClick={() => navigate('/home')}>
                        <i className="bi bi-grid-fill fs-5"></i>
                        <div style={{ fontSize: '0.7rem', fontWeight: 500, marginTop: '2px' }}>Beranda</div>
                    </div>
                    <div className="text-center pt-2 text-secondary" style={{ cursor: 'pointer' }} onClick={() => navigate('/flashcards')}>
                        <i className="bi bi-files fs-5"></i>
                        <div style={{ fontSize: '0.7rem', fontWeight: 500, marginTop: '2px' }}>Flashcard</div>
                    </div>
                    <div className="text-center pt-2" style={{ color: '#02237D', cursor: 'pointer' }}>
                        <i className="bi bi-person-circle fs-5"></i>
                        <div style={{ fontSize: '0.7rem', fontWeight: 700, marginTop: '2px' }}>Profil</div>
                    </div>
                </div>

            </div>
        </div>
    );
}