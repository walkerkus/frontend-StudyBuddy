import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function LandingPage() {
    const navigate = useNavigate();
    const [scrolled, setScrolled] = useState(false);

    // Efek untuk mengubah navbar saat di-scroll
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const features = [
        {
            title: 'Manajemen Topik',
            desc: 'Susun materi belajarmu dalam modul terstruktur dan pantau progresnya hingga 100% selesai.',
            icon: 'bi-grid-fill',
            color: '#4285F4',
            bg: '#e8f0fe'
        },
        {
            title: 'Pomodoro Timer',
            desc: 'Fokus maksimal tanpa kelelahan. Gunakan teknik Pomodoro bawaan untuk mengatur ritme belajarmu.',
            icon: 'bi-stopwatch-fill',
            color: '#d97706',
            bg: '#fffbeb'
        },
        {
            title: 'Tanya AI',
            desc: 'Stuck pada soal sulit? Asisten AI cerdas kami siap membantumu kapan saja secara real-time.',
            icon: 'bi-robot',
            color: '#2563eb',
            bg: '#eff6ff'
        },
        {
            title: 'Flashcards',
            desc: 'Hafal materi lebih cepat dengan fitur Flashcard interaktif. Uji ingatanmu setiap hari.',
            icon: 'bi-files',
            color: '#10b981',
            bg: '#ecfdf5'
        }
    ];

    return (
        <div style={{ backgroundColor: '#f5f7fa', minHeight: '100vh', overflowX: 'hidden' }}>
            {/* --- INJECTED CSS UNTUK ANIMASI KELAS DEWA --- */}
            <style>
                {`
                @keyframes float {
                    0% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(-20px) rotate(2deg); }
                    100% { transform: translateY(0px) rotate(0deg); }
                }
                @keyframes floatReverse {
                    0% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(20px) rotate(-2deg); }
                    100% { transform: translateY(0px) rotate(0deg); }
                }
                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(30px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes pulseGlow {
                    0% { box-shadow: 0 0 0 0 rgba(66, 133, 244, 0.4); }
                    70% { box-shadow: 0 0 0 20px rgba(66, 133, 244, 0); }
                    100% { box-shadow: 0 0 0 0 rgba(66, 133, 244, 0); }
                }
                .fade-in-up {
                    opacity: 0;
                    animation: fadeInUp 0.8s ease-out forwards;
                }
                .delay-1 { animation-delay: 0.2s; }
                .delay-2 { animation-delay: 0.4s; }
                .delay-3 { animation-delay: 0.6s; }
                
                .hover-card {
                    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                }
                .hover-card:hover {
                    transform: translateY(-15px);
                    box-shadow: 0 20px 40px rgba(2, 35, 125, 0.1) !important;
                }
                
                .btn-gradient {
                    background: linear-gradient(135deg, #4285F4 0%, #02237D 100%);
                    transition: transform 0.3s ease, box-shadow 0.3s ease;
                }
                .btn-gradient:hover {
                    transform: scale(1.05);
                    box-shadow: 0 10px 20px rgba(2, 35, 125, 0.3);
                }
                `}
            </style>

            {/* NAVBAR STICKY */}
            <nav className={`navbar navbar-expand-lg fixed-top transition-all ${scrolled ? 'bg-white shadow-sm py-2' : 'bg-transparent py-4'}`} style={{ transition: 'all 0.3s ease', zIndex: 1030 }}>
                <div className="container px-4 px-lg-5">
                    <div className="d-flex align-items-center gap-2 cursor-pointer" onClick={() => window.scrollTo(0, 0)} style={{ cursor: 'pointer' }}>
                        {/* LOGO DIPERBARUI DI SINI */}
                        <img 
                            src="/logo.png" 
                            alt="StudyBuddy Logo" 
                            className="bg-white p-1 shadow-sm" 
                            style={{ width: '40px', height: '40px', borderRadius: '10px', objectFit: 'cover' }} 
                        />
                        <span className={`fw-bold fs-4 ${scrolled ? 'text-dark' : 'text-white'}`} style={{ letterSpacing: '-0.5px' }}>StudyBuddy</span>
                    </div>
                    <button className="btn d-lg-none text-white" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                        <i className={`bi bi-list fs-2 ${scrolled ? 'text-dark' : 'text-white'}`}></i>
                    </button>
                    <div className="collapse navbar-collapse justify-content-end" id="navbarNav">
                        <ul className="navbar-nav align-items-center gap-3 mt-3 mt-lg-0">
                            <li className="nav-item">
                                <a className={`nav-link fw-semibold ${scrolled ? 'text-secondary' : 'text-white-50'}`} href="#features">Fitur</a>
                            </li>
                            <li className="nav-item">
                                <button onClick={() => navigate('/login')} className="btn fw-bold px-4 py-2 shadow-sm" style={{ backgroundColor: scrolled ? '#02237D' : '#fff', color: scrolled ? '#fff' : '#02237D', borderRadius: '12px' }}>
                                    Masuk ke Dashboard
                                </button>
                            </li>
                        </ul>
                    </div>
                </div>
            </nav>

            {/* HERO SECTION */}
            <section className="position-relative overflow-hidden w-100" style={{ backgroundColor: '#02237D', minHeight: '100vh', display: 'flex', alignItems: 'center', paddingTop: '80px' }}>
                {/* Background Ornaments */}
                <div className="position-absolute rounded-circle" style={{ width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(66,133,244,0.3) 0%, rgba(2,35,125,0) 70%)', top: '-10%', left: '-10%', animation: 'float 6s ease-in-out infinite' }}></div>
                <div className="position-absolute rounded-circle" style={{ width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(217,119,6,0.15) 0%, rgba(2,35,125,0) 70%)', bottom: '10%', right: '-5%', animation: 'floatReverse 8s ease-in-out infinite' }}></div>

                <div className="container px-4 px-lg-5 position-relative z-1">
                    <div className="row align-items-center">
                        <div className="col-lg-6 text-center text-lg-start mb-5 mb-lg-0">
                            <div className="badge bg-white text-primary mb-3 px-3 py-2 rounded-pill fade-in-up fw-bold shadow-sm" style={{ fontSize: '0.9rem' }}>
                                <i className="bi bi-stars text-warning me-2"></i> Belajar Lebih Cerdas, Bukan Lebih Keras
                            </div>
                            <h1 className="display-4 fw-bold text-white mb-4 fade-in-up delay-1" style={{ lineHeight: '1.2' }}>
                                Teman Belajar <span style={{ color: '#4285F4' }}>Pintar</span> Untuk Hasil <span style={{ color: '#d97706' }}>Maksimal</span>
                            </h1>
                            <p className="lead text-white-50 mb-5 fade-in-up delay-2" style={{ fontSize: '1.15rem' }}>
                                StudyBuddy menggabungkan manajemen waktu Pomodoro, AI Assistant, dan pelacakan progres dalam satu dashboard modern. Berhenti menunda, mulai berkarya.
                            </p>
                            <div className="d-flex flex-column flex-sm-row gap-3 justify-content-center justify-content-lg-start fade-in-up delay-3">
                                <button onClick={() => navigate('/login')} className="btn btn-gradient text-white btn-lg px-5 py-3 fw-bold border-0" style={{ borderRadius: '14px', animation: 'pulseGlow 2s infinite' }}>
                                    Mulai Sekarang Gratis <i className="bi bi-arrow-right ms-2"></i>
                                </button>
                                <a href="#features" className="btn btn-outline-light btn-lg px-5 py-3 fw-bold" style={{ borderRadius: '14px' }}>
                                    Pelajari Fitur
                                </a>
                            </div>
                        </div>

                        {/* Floating Dashboard Mockup */}
                        <div className="col-lg-6 fade-in-up delay-2">
                            <div className="position-relative" style={{ animation: 'float 5s ease-in-out infinite' }}>
                                <div className="card border-0 shadow-lg" style={{ borderRadius: '24px', background: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(10px)', overflow: 'hidden' }}>
                                    <div className="card-header bg-light border-0 py-3 d-flex align-items-center gap-2">
                                        <div className="rounded-circle bg-danger" style={{ width: '12px', height: '12px' }}></div>
                                        <div className="rounded-circle bg-warning" style={{ width: '12px', height: '12px' }}></div>
                                        <div className="rounded-circle bg-success" style={{ width: '12px', height: '12px' }}></div>
                                    </div>
                                    <div className="card-body p-4">
                                        <div className="d-flex justify-content-between align-items-center mb-4">
                                            <div>
                                                <h5 className="fw-bold text-dark mb-0">Selamat datang kembali! 👋</h5>
                                                <small className="text-muted">Progres belajarmu minggu ini</small>
                                            </div>
                                            <div className="badge px-3 py-2 rounded-pill bg-primary bg-opacity-10 text-primary">
                                                <i className="bi bi-fire me-1 text-danger"></i> 5 Hari Beruntun
                                            </div>
                                        </div>
                                        
                                        {/* Mockup Progress Bar */}
                                        <div className="p-3 rounded-4 mb-3" style={{ border: '1px solid #eee' }}>
                                            <div className="d-flex justify-content-between mb-2">
                                                <span className="fw-bold" style={{ color: '#02237D' }}>React Fundamental</span>
                                                <span className="fw-bold text-primary">80%</span>
                                            </div>
                                            <div className="progress" style={{ height: '8px' }}>
                                                <div className="progress-bar bg-primary" style={{ width: '80%' }}></div>
                                            </div>
                                        </div>

                                        {/* Mockup Widgets */}
                                        <div className="row g-3">
                                            <div className="col-6">
                                                <div className="p-3 rounded-4 d-flex align-items-center gap-3" style={{ backgroundColor: '#fffbeb' }}>
                                                    <div className="rounded-circle d-flex justify-content-center align-items-center bg-white shadow-sm" style={{ width: '40px', height: '40px', color: '#d97706' }}>
                                                        <i className="bi bi-stopwatch-fill"></i>
                                                    </div>
                                                    <div className="fw-bold text-dark">Pomodoro</div>
                                                </div>
                                            </div>
                                            <div className="col-6">
                                                <div className="p-3 rounded-4 d-flex align-items-center gap-3" style={{ backgroundColor: '#eff6ff' }}>
                                                    <div className="rounded-circle d-flex justify-content-center align-items-center bg-white shadow-sm" style={{ width: '40px', height: '40px', color: '#2563eb' }}>
                                                        <i className="bi bi-robot"></i>
                                                    </div>
                                                    <div className="fw-bold text-dark">Tanya AI</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Curved Bottom Separator */}
                <div className="position-absolute bottom-0 w-100" style={{ lineHeight: 0 }}>
                    <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" style={{ width: '100%', height: '80px' }}>
                        <path d="M0,60 C320,120 420,0 720,0 C1020,0 1120,120 1440,60 L1440,120 L0,120 Z" fill="#f5f7fa"></path>
                    </svg>
                </div>
            </section>

            {/* FEATURES SECTION */}
            <section id="features" className="py-5" style={{ backgroundColor: '#f5f7fa' }}>
                <div className="container px-4 px-lg-5 py-5">
                    <div className="text-center mb-5 fade-in-up">
                        <h2 className="fw-bold display-6" style={{ color: '#02237D' }}>Semua Yang Kamu Butuhkan</h2>
                        <p className="text-muted mx-auto" style={{ maxWidth: '600px', fontSize: '1.1rem' }}>
                            StudyBuddy didesain khusus untuk menghilangkan distraksi dan memberikan fitur produktivitas modern dalam satu genggaman.
                        </p>
                    </div>

                    <div className="row g-4">
                        {features.map((feat, idx) => (
                            <div key={idx} className={`col-md-6 col-lg-3 fade-in-up delay-${(idx % 4) + 1}`}>
                                <div className="card h-100 border-0 shadow-sm p-4 hover-card" style={{ borderRadius: '20px', backgroundColor: '#fff' }}>
                                    <div className="rounded-4 d-flex justify-content-center align-items-center mb-4" style={{ width: '70px', height: '70px', backgroundColor: feat.bg, color: feat.color, transition: 'transform 0.3s ease' }}>
                                        <i className={`bi ${feat.icon} fs-1`}></i>
                                    </div>
                                    <h4 className="fw-bold mb-3" style={{ color: '#1a1e23' }}>{feat.title}</h4>
                                    <p className="text-secondary mb-0" style={{ lineHeight: '1.6' }}>{feat.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA / FOOTER SECTION */}
            <section className="py-5 position-relative overflow-hidden text-center" style={{ backgroundColor: '#fff' }}>
                {/* Decorative BG for CTA */}
                <div className="position-absolute top-0 start-0 w-100 h-100" style={{ background: 'radial-gradient(circle at center, rgba(66,133,244,0.05) 0%, rgba(255,255,255,1) 100%)' }}></div>
                
                <div className="container px-4 py-5 position-relative z-1 fade-in-up">
                    <div className="mx-auto" style={{ maxWidth: '800px' }}>
                        <h2 className="display-5 fw-bold mb-4" style={{ color: '#02237D' }}>Siap Mengubah Cara Belajarmu?</h2>
                        <p className="lead text-muted mb-5">
                            Bergabunglah bersama kami. Atur topik belajarmu, nyalakan timer Pomodoro, dan biarkan AI membimbingmu mencapai target tanpa rasa pusing.
                        </p>
                        <button onClick={() => navigate('/login')} className="btn btn-lg text-white px-5 py-3 fw-bold hover-card" style={{ backgroundColor: '#02237D', borderRadius: '16px', fontSize: '1.2rem', boxShadow: '0 10px 20px rgba(2, 35, 125, 0.2)' }}>
                            <i className="bi bi-box-arrow-in-right me-2"></i> Masuk dan Mulai Sekarang
                        </button>
                    </div>
                </div>
                
                <div className="mt-5 pt-4 border-top text-muted text-center" style={{ fontSize: '0.9rem' }}>
                    &copy; 2026 StudyBuddy. Teman Setia Produktivitasmu.
                </div>
            </section>
        </div>
    );
}