import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

export default function AddTopic() {
    const [formData, setFormData] = useState({ title: '', feynman: true, spaced: true });
    
    // State untuk Materi Belajar
    const [activeTab, setActiveTab] = useState('file'); // 'file' | 'url' | 'ai'
    const [file, setFile] = useState(null);
    const [urlInput, setUrlInput] = useState('');
    const [aiPrompt, setAiPrompt] = useState('');
    
    const [loading, setLoading] = useState(false);
    const [showDisableFeynmanModal, setShowDisableFeynmanModal] = useState(false);
    
    const fileInputRef = useRef(null);
    const navigate = useNavigate();

    const handleFeynmanToggle = (e) => {
        if (!e.target.checked) {
            setShowDisableFeynmanModal(true);
        } else {
            setFormData({ ...formData, feynman: true });
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files.length > 0) {
            setFile(e.target.files[0]);
        }
    };

    const removeFile = () => {
        setFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    // Validasi Dinamis: Aktifkan tombol submit jika Title dan salah satu Materi terisi
    const hasMaterial = () => {
        if (activeTab === 'file') return file !== null;
        if (activeTab === 'url') return urlInput.trim() !== '';
        if (activeTab === 'ai') return aiPrompt.trim() !== '';
        return false;
    };
    
    const isFormValid = formData.title.trim() !== '' && hasMaterial();

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!isFormValid) {
            alert('Mohon lengkapi Nama Topik dan sumber materi sebelum melanjutkan.');
            return;
        }

        setLoading(true);
        try {
            const body = new FormData();
            body.append('title', formData.title.trim());
            
            // Append data berdasarkan tab yang sedang aktif
            if (activeTab === 'file' && file) {
                body.append('file', file);
            } else if (activeTab === 'url' && urlInput.trim()) {
                body.append('prompt_text', urlInput.trim());
            } else if (activeTab === 'ai' && aiPrompt.trim()) {
                body.append('prompt_text', aiPrompt.trim());
            }

            body.append('feynman', formData.feynman);
            body.append('spaced_repetition', formData.spaced);

            const res = await fetch('/api/topics/generate', {
                method: 'POST',
                body,
            });

            if (res.ok) {
                const rawData = await res.json();
                const data = rawData.data ?? rawData;
                if (data && data.project && data.project.id) {
                    navigate(`/projects/${data.project.id}/modules`);
                } else {
                    navigate('/dashboard');
                }
            } else {
                const data = await res.json().catch(() => ({}));
                alert(data.error || data.message || 'Gagal membuat rute belajar. Pastikan server merespons dalam batas waktu.');
            }
        } catch (error) {
            alert('Terjadi kesalahan jaringan (Network error)');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', display: 'flex', fontFamily: "'Inter', system-ui, sans-serif" }}>
            
            {/* --- INJECTED CSS UNTUK UI PROFESIONAL --- */}
            <style>
                {`
                @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                .animate-fade-up { opacity: 0; animation: fadeInUp 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; }
                
                .hover-lift { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
                .hover-lift:hover { transform: translateY(-2px); box-shadow: 0 10px 20px rgba(0,0,0,0.05) !important; }

                /* Input & Textarea Kustom */
                .input-custom { border: 1px solid #cbd5e1; border-radius: 12px; background: #f8fafc; padding: 14px 16px; font-size: 0.95rem; transition: all 0.3s ease; }
                .input-custom:focus { border-color: #3b82f6; background: #ffffff; box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1); outline: none; }

                /* Upload Zone Kustom */
                .upload-zone { border: 2px dashed #cbd5e1; border-radius: 16px; background-color: #f8fafc; transition: all 0.3s ease; cursor: pointer; text-align: center; padding: 3rem 1.5rem; }
                .upload-zone:hover { border-color: #3b82f6; background-color: #eff6ff; }
                
                /* Tabs ala iOS/macOS */
                .custom-tab-container { background: #e2e8f0; border-radius: 14px; padding: 6px; display: flex; gap: 8px; width: 100%; }
                .custom-tab { flex: 1; border: none; background: transparent; padding: 10px 0; border-radius: 10px; font-weight: 600; color: #64748b; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); font-size: 0.9rem; }
                .custom-tab.active { background: #ffffff; color: #02237D; box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
                .custom-tab:hover:not(.active) { color: #0f172a; }

                /* Tombol Kustom */
                .btn-primary-custom { background: linear-gradient(135deg, #02237D 0%, #1e40a6 100%); color: #ffffff; border-radius: 14px; font-weight: 600; padding: 16px; transition: all 0.3s ease; border: none; font-size: 1.05rem; }
                .btn-primary-custom:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 10px 20px rgba(2, 35, 125, 0.2); color: white; }
                .btn-primary-custom:disabled { opacity: 0.6; cursor: not-allowed; background: #94a3b8; }

                /* Toggle Switch Kustom */
                .form-check-input { width: 3rem !important; height: 1.5rem !important; cursor: pointer; }
                .form-check-input:checked { background-color: #10b981; border-color: #10b981; }

                .setting-item { padding: 1.25rem; border: 1px solid #e2e8f0; border-radius: 12px; margin-bottom: 1rem; transition: all 0.2s; }
                .setting-item:hover { border-color: #cbd5e1; background-color: #f8fafc; }
                `}
            </style>

            <Sidebar activePage="dashboard" />

            {/* Main Content Area */}
            <div className="flex-grow-1 d-flex flex-column" style={{ overflowX: 'hidden', paddingBottom: '90px' }}>
                
                {/* Top Navbar */}
                <div className="d-flex align-items-center justify-content-between py-3 px-4 shadow-sm w-100 flex-shrink-0" style={{ background: 'linear-gradient(135deg, #02237D 0%, #1e40a6 100%)', zIndex: 10 }}>
                    <div className="d-flex align-items-center gap-3 text-white">
                        <div 
                            className="d-flex justify-content-center align-items-center rounded-circle" 
                            style={{ width: '36px', height: '36px', backgroundColor: 'rgba(255,255,255,0.1)', cursor: 'pointer', transition: 'all 0.2s' }}
                            onClick={() => navigate(-1)}
                            onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.2)'}
                            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'}
                        >
                            <i className="bi bi-arrow-left fs-5"></i>
                        </div>
                        <div className="d-flex flex-column">
                            <span style={{ fontSize: '0.75rem', color: '#cbd5e1', fontWeight: 600, letterSpacing: '0.5px' }}>DASHBOARD</span>
                            <span className="fw-bold fs-6">Tambah Topik Baru</span>
                        </div>
                    </div>
                </div>

                {/* Form Container */}
                <div className="container mt-4 mt-md-5 mb-5 mx-auto px-3 px-md-4" style={{ maxWidth: '680px' }}>
                    
                    <div className="text-center mb-4 animate-fade-up">
                        <div className="d-inline-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary rounded-circle mb-3" style={{ width: '60px', height: '60px' }}>
                            <i className="bi bi-journal-plus fs-2"></i>
                        </div>
                        <h3 className="fw-bold text-dark">Buat Rute Belajar AI</h3>
                        <p className="text-muted" style={{ fontSize: '0.95rem' }}>Berikan materi mentah, dan AI kami akan menyusun rute pembelajaran komprehensif untukmu.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="bg-transparent">
                        
                        {/* 1. Nama Topik Card */}
                        <div className="card border-0 shadow-sm p-4 p-md-5 mb-4 rounded-4 animate-fade-up" style={{ animationDelay: '0.1s' }}>
                            <label className="fw-bold mb-2 text-dark" style={{ fontSize: '0.95rem' }}>Judul Topik Belajar</label>
                            <input 
                                type="text" 
                                className="form-control input-custom" 
                                placeholder="Contoh: Pengantar Basis Data Relasional"
                                value={formData.title} 
                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                            />
                        </div>

                        {/* 2. Sumber Materi Card */}
                        <div className="card border-0 shadow-sm p-4 p-md-5 mb-4 rounded-4 animate-fade-up" style={{ animationDelay: '0.2s' }}>
                            <label className="fw-bold mb-3 text-dark d-flex align-items-center justify-content-between" style={{ fontSize: '0.95rem' }}>
                                Sumber Referensi Materi
                                {hasMaterial() && <i className="bi bi-check-circle-fill text-success"></i>}
                            </label>
                            
                            {/* Tab Navigasi iOS Style */}
                            <div className="custom-tab-container mb-4 shadow-sm">
                                <button type="button" className={`custom-tab ${activeTab === 'file' ? 'active' : ''}`} onClick={() => setActiveTab('file')}>
                                    <i className="bi bi-file-earmark-text me-1"></i> File
                                </button>
                                <button type="button" className={`custom-tab ${activeTab === 'url' ? 'active' : ''}`} onClick={() => setActiveTab('url')}>
                                    <i className="bi bi-link-45deg me-1"></i> URL
                                </button>
                                <button type="button" className={`custom-tab ${activeTab === 'ai' ? 'active' : ''}`} onClick={() => setActiveTab('ai')}>
                                    <i className="bi bi-stars me-1"></i> Prompt
                                </button>
                            </div>

                            {/* Tab Konten */}
                            <div className="tab-content">
                                {/* Konten: File */}
                                {activeTab === 'file' && (
                                    <div>
                                        <input type="file" ref={fileInputRef} accept=".pdf,.pptx,.docx" style={{ display: 'none' }} onChange={handleFileChange} />
                                        
                                        {!file ? (
                                            <div className="upload-zone" onClick={() => fileInputRef.current?.click()}>
                                                <div className="mb-3">
                                                    <i className="bi bi-cloud-arrow-up-fill" style={{ fontSize: '3rem', color: '#94a3b8' }}></i>
                                                </div>
                                                <h6 className="fw-bold text-dark mb-1">Klik untuk mengunggah dokumen</h6>
                                                <p className="text-secondary mb-0" style={{ fontSize: '0.85rem' }}>Mendukung format PDF, PPTX, atau DOCX (Maks 10MB)</p>
                                            </div>
                                        ) : (
                                            <div className="d-flex align-items-center justify-content-between p-3 rounded-4" style={{ backgroundColor: '#f8fafc', border: '1px solid #cbd5e1' }}>
                                                <div className="d-flex align-items-center overflow-hidden">
                                                    <div className="d-flex align-items-center justify-content-center me-3 shadow-sm bg-white text-primary" style={{ width: '48px', height: '48px', borderRadius: '12px', fontSize: '1.5rem' }}>
                                                        <i className="bi bi-file-earmark-pdf-fill"></i>
                                                    </div>
                                                    <div className="overflow-hidden pe-3">
                                                        <h6 className="fw-bold mb-0 text-dark text-truncate" style={{ fontSize: '0.95rem' }}>{file.name}</h6>
                                                        <small className="text-secondary" style={{ fontSize: '0.8rem' }}>{(file.size / (1024 * 1024)).toFixed(2)} MB • File Siap</small>
                                                    </div>
                                                </div>
                                                <button type="button" className="btn btn-light text-danger rounded-circle p-2 flex-shrink-0 border shadow-sm" onClick={removeFile} title="Hapus file">
                                                    <i className="bi bi-trash3-fill"></i>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Konten: Tautan URL */}
                                {activeTab === 'url' && (
                                    <div>
                                        <div className="position-relative">
                                            <i className="bi bi-link-45deg position-absolute text-muted fs-4" style={{ left: '16px', top: '50%', transform: 'translateY(-50%)' }}></i>
                                            <input 
                                                type="url" 
                                                className="form-control input-custom" 
                                                style={{ paddingLeft: '48px' }}
                                                placeholder="Tempel tautan artikel atau YouTube di sini" 
                                                value={urlInput} 
                                                onChange={e => setUrlInput(e.target.value)} 
                                            />
                                        </div>
                                        <p className="text-secondary mt-2 mb-0" style={{ fontSize: '0.85rem' }}><i className="bi bi-info-circle me-1"></i> AI akan otomatis membaca teks atau transkrip dari tautan.</p>
                                    </div>
                                )}

                                {/* Konten: Prompt AI */}
                                {activeTab === 'ai' && (
                                    <div>
                                        <div className="position-relative">
                                            <textarea 
                                                className="form-control input-custom" 
                                                rows="5" 
                                                placeholder="Jelaskan apa yang ingin kamu pelajari...&#10;Contoh: Buatkan saya materi tentang cara kerja jaringan TCP/IP beserta contoh implementasinya." 
                                                style={{ resize: 'none' }} 
                                                value={aiPrompt} 
                                                onChange={e => setAiPrompt(e.target.value)}
                                            ></textarea>
                                            <div className="position-absolute text-primary" style={{ bottom: '16px', right: '16px' }}>
                                                <i className="bi bi-magic fs-5"></i>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* 3. Metode Belajar Card */}
                        <div className="card border-0 shadow-sm p-4 p-md-5 mb-4 rounded-4 animate-fade-up" style={{ animationDelay: '0.3s' }}>
                            <label className="fw-bold mb-3 text-dark d-flex align-items-center" style={{ fontSize: '0.95rem' }}>
                                <i className="bi bi-sliders text-primary me-2"></i> Preferensi Belajar
                            </label>

                            {/* Feynman Technique */}
                            <div className="setting-item d-flex justify-content-between align-items-center bg-white">
                                <div className="pe-3">
                                    <h6 className="fw-bold text-dark mb-1" style={{ fontSize: '0.95rem' }}>Feynman Technique</h6>
                                    <p className="text-secondary mb-0 lh-sm" style={{ fontSize: '0.85rem' }}>Kamu akan diuji untuk menjelaskan ulang materi dengan kata-kata sendiri.</p>
                                </div>
                                <div className="form-check form-switch m-0 p-0 flex-shrink-0">
                                    <input className="form-check-input ms-0 shadow-none" type="checkbox" role="switch" checked={formData.feynman} onChange={handleFeynmanToggle} />
                                </div>
                            </div>

                            {/* Spaced Repetition */}
                            <div className="setting-item d-flex justify-content-between align-items-center bg-white mb-0">
                                <div className="pe-3">
                                    <h6 className="fw-bold text-dark mb-1" style={{ fontSize: '0.95rem' }}>Spaced Repetition</h6>
                                    <p className="text-secondary mb-0 lh-sm" style={{ fontSize: '0.85rem' }}>Flashcard materi akan dijadwalkan ulang secara otomatis agar hafalan permanen.</p>
                                </div>
                                <div className="form-check form-switch m-0 p-0 flex-shrink-0">
                                    <input className="form-check-input ms-0 shadow-none" type="checkbox" role="switch" checked={formData.spaced} onChange={e => setFormData({ ...formData, spaced: e.target.checked })} />
                                </div>
                            </div>
                        </div>

                        {/* Tombol Generate */}
                        <div className="animate-fade-up" style={{ animationDelay: '0.4s' }}>
                            <button type="submit" className="btn btn-primary-custom w-100 d-flex justify-content-center align-items-center gap-2" disabled={loading || !isFormValid}>
                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                        Meracik Modul AI...
                                    </>
                                ) : (
                                    <>
                                        <i className="bi bi-rocket-takeoff-fill"></i> Buat Rute Pembelajaran Sekarang
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Modal Nonaktifkan Feynman (Glassmorphism & Clean) */}
            {showDisableFeynmanModal && (
                <div className="modal-backdrop show" style={{ backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)', zIndex: 1040, display: 'block', position: 'fixed', top: 0, left: 0, width: '100%', height: '100%' }}></div>
            )}
            {showDisableFeynmanModal && (
                <div className="modal show d-block" tabIndex="-1" style={{ zIndex: 1050, display: 'flex', alignItems: 'center' }}>
                    <div className="modal-dialog modal-dialog-centered mx-auto animate-fade-up" style={{ maxWidth: '420px', padding: '0 20px', animationDelay: '0s' }}>
                        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '24px', overflow: 'hidden' }}>
                            
                            <div className="modal-body p-4 p-md-5 text-center bg-white">
                                <div className="mx-auto mb-4 bg-warning bg-opacity-10 d-flex justify-content-center align-items-center rounded-circle" style={{ width: '80px', height: '80px' }}>
                                    <i className="bi bi-exclamation-triangle-fill text-warning" style={{ fontSize: '2.5rem' }}></i>
                                </div>
                                <h5 className="fw-bold mb-3 text-dark">Nonaktifkan Feynman?</h5>
                                <p className="text-secondary mb-4" style={{ fontSize: '0.95rem', lineHeight: '1.6' }}>
                                    Penelitian menunjukkan bahwa menjelaskan ulang materi meningkatkan pemahaman hingga <strong>90%</strong>. Tanpa metode ini, pembelajaran berisiko menjadi pasif.
                                </p>
                                
                                <div className="d-flex flex-column gap-3 mb-2">
                                    <button 
                                        type="button" 
                                        className="btn w-100 fw-bold shadow-sm" 
                                        style={{ backgroundColor: '#10b981', color: '#fff', borderRadius: '12px', padding: '14px' }} 
                                        onClick={() => setShowDisableFeynmanModal(false)}
                                    >
                                        Batal, Tetap Aktifkan
                                    </button>
                                    <button 
                                        type="button" 
                                        className="btn w-100 fw-semibold" 
                                        style={{ backgroundColor: '#f1f5f9', color: '#64748b', borderRadius: '12px', padding: '14px', border: '1px solid #e2e8f0' }} 
                                        onClick={() => {
                                            setFormData({ ...formData, feynman: false });
                                            setShowDisableFeynmanModal(false);
                                        }}
                                    >
                                        Ya, Saya Paham (Matikan)
                                    </button>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            )}

            {/* Mobile Bottom Navbar Component (Optional: if needed in AddTopic page) */}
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
    );
}