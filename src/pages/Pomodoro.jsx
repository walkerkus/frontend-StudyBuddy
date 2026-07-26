import { useState, useContext } from 'react';
import TimerBadge from '../components/TimerBadge';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { PomodoroContext } from '../context/PomodoroContext';

export default function Pomodoro() {
    const navigate = useNavigate();
    
    // Get from Global Context
    const { 
        phase, timeLeft, isRunning, cyclesCompleted, targetCycles, currentCycle, 
        formatTime, startTimer, pauseTimer, stopTimer, setTargetCycles 
    } = useContext(PomodoroContext);

    const [isEditingTarget, setIsEditingTarget] = useState(false);

    // Hitung total waktu berdasarkan fase
    const getTotalTimeForPhase = () => {
        if (phase === 'focus') return 25 * 60;
        if (phase === 'short_break') return 5 * 60;
        if (phase === 'long_break') return 15 * 60;
        return 25 * 60; // default for idle
    };

    const totalTime = getTotalTimeForPhase();
    const isStarted = phase !== 'idle';

    const handleGiveUp = () => {
        if (window.confirm('Yakin ingin berhenti dari sesi ini?')) {
            stopTimer();
        }
    };

    const progressPercentage = ((totalTime - timeLeft) / totalTime) * 100;
    const radius = 135;
    const strokeDasharray = 2 * Math.PI * radius;
    const strokeDashoffset = strokeDasharray - (progressPercentage / 100) * strokeDasharray;

    return (
        <div style={{ backgroundColor: '#f8fafc', height: '100vh', display: 'flex', fontFamily: "'Inter', system-ui, sans-serif", overflow: 'hidden' }}>

            {/* --- INJECTED CSS UNTUK UI PROFESIONAL --- */}
            <style>
                {`
                @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                .animate-fade-up { opacity: 0; animation: fadeInUp 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; }
                
                .hover-lift { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
                .hover-lift:hover { transform: translateY(-4px); box-shadow: 0 12px 24px rgba(0,0,0,0.06) !important; border-color: #cbd5e1 !important; }
                
                .btn-primary-custom { background: linear-gradient(135deg, #02237D 0%, #1e40a6 100%); color: #ffffff; border-radius: 16px; font-weight: 600; padding: 14px; transition: all 0.3s ease; border: none; }
                .btn-primary-custom:hover { transform: translateY(-2px); box-shadow: 0 10px 20px rgba(2, 35, 125, 0.2); color: white; }
                
                .btn-danger-outline { color: #ef4444; border: 2px solid #fecaca; background: white; border-radius: 16px; font-weight: 600; transition: all 0.3s ease; }
                .btn-danger-outline:hover { background: #fee2e2; border-color: #ef4444; transform: translateY(-2px); }

                .timer-ring-bg { stroke: #e2e8f0; }
                .timer-ring-progress { stroke: #3b82f6; filter: drop-shadow(0 0 6px rgba(59, 130, 246, 0.4)); transition: stroke-dashoffset 1s linear, stroke 0.3s ease; }
                
                /* Jika fase break, ubah warna ring jadi hijau */
                .timer-ring-break { stroke: #10b981; filter: drop-shadow(0 0 6px rgba(16, 185, 129, 0.4)); }
                `}
            </style>

            <Sidebar activePage="dashboard" />

            {/* Main Content */}
            <div className="flex-grow-1 d-flex flex-column position-relative" style={{ overflowX: 'hidden', height: '100vh' }}>

                {/* Top Navbar (Blue Professional Gradient) */}
                <div className="d-flex align-items-center justify-content-between text-white py-3 px-4 shadow-sm w-100 flex-shrink-0" style={{ background: 'linear-gradient(135deg, #02237D 0%, #1e40a6 100%)', zIndex: 10 }}>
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
                        <div className="d-flex flex-column">
                            <span style={{ fontSize: '0.75rem', color: '#cbd5e1', fontWeight: 600, letterSpacing: '0.5px' }}>PRODUKTIVITAS</span>
                            <span className="fw-bold fs-6">Pomodoro Timer</span>
                        </div>
                    </div>
                    <div className="d-flex align-items-center gap-3 flex-shrink-0">
                        <TimerBadge />
                        <div className="d-none d-md-flex align-items-center justify-content-center rounded-circle" style={{ width: '36px', height: '36px', backgroundColor: 'rgba(255,255,255,0.1)', cursor: 'pointer' }}>
                            <i className="bi bi-gear-fill fs-6"></i>
                        </div>
                    </div>
                </div>

                {/* Body Contents */}
                <div className="container-fluid flex-grow-1 d-flex flex-column justify-content-center align-items-center mx-auto px-4 py-4 p-lg-5 w-100 pb-5 mb-5" style={{ maxWidth: '1000px', overflowY: 'auto' }}>

                    {!isStarted ? (
                        <div className="row w-100 align-items-center animate-fade-up">
                            <div className="col-12 col-lg-6 d-flex flex-column align-items-center mb-5 mb-lg-0">
                                <div className="text-center mb-4">
                                    <span className="badge bg-primary bg-opacity-10 text-primary border border-primary-subtle px-3 py-2 rounded-pill mb-3 fw-bold" style={{ letterSpacing: '1px' }}>
                                        <i className="bi bi-lightning-charge-fill me-1"></i> SESI FOKUS
                                    </span>
                                    <h3 className="fw-bold text-dark">Siap untuk belajar?</h3>
                                    <p className="text-secondary" style={{ fontSize: '0.95rem' }}>Fokus 25 menit, istirahat 5 menit.</p>
                                </div>

                                {/* Idle Timer Circle */}
                                <div
                                    className="rounded-circle d-flex justify-content-center align-items-center mb-2 shadow-sm border"
                                    style={{ width: '280px', height: '280px', backgroundColor: '#ffffff', borderColor: '#e2e8f0', position: 'relative' }}
                                >
                                    <div className="position-absolute rounded-circle" style={{ width: '250px', height: '250px', border: '2px dashed #cbd5e1' }}></div>
                                    <span className="fw-bold" style={{ fontSize: '4.5rem', color: '#0f172a', zIndex: 1 }}>
                                        25:00
                                    </span>
                                </div>
                            </div>

                            <div className="col-12 col-lg-6 d-flex flex-column justify-content-center px-lg-4">
                                <div className="card border-0 shadow-sm p-4 rounded-4 mb-4 hover-lift" style={{ backgroundColor: '#ffffff' }}>
                                    <div className="d-flex align-items-center gap-3 mb-1">
                                        <div className="d-flex align-items-center justify-content-center rounded-3 bg-primary bg-opacity-10 text-primary" style={{ width: '45px', height: '45px' }}>
                                            <i className="bi bi-bullseye fs-4"></i>
                                        </div>
                                        <div className="flex-grow-1">
                                            <div className="fw-bold text-dark" style={{ fontSize: '1.05rem' }}>Target Siklus</div>
                                            <div className="text-secondary" style={{ fontSize: '0.85rem' }}>Berapa banyak pomodoro hari ini?</div>
                                        </div>
                                        {isEditingTarget ? (
                                            <input
                                                type="number"
                                                value={targetCycles}
                                                onChange={(e) => setTargetCycles(Math.max(1, parseInt(e.target.value) || 1))}
                                                onBlur={() => setIsEditingTarget(false)}
                                                onKeyDown={(e) => e.key === 'Enter' && setIsEditingTarget(false)}
                                                className="form-control text-center fw-bold text-primary shadow-sm"
                                                style={{ fontSize: '1.1rem', width: '60px', backgroundColor: '#f8fafc', border: '2px solid #3b82f6', borderRadius: '10px' }}
                                                autoFocus
                                                min="1"
                                            />
                                        ) : (
                                            <div
                                                className="fw-bold bg-light border px-3 py-2 rounded-3 text-primary d-flex align-items-center gap-1"
                                                style={{ fontSize: '1.1rem', cursor: 'pointer', transition: 'all 0.2s' }}
                                                title="Klik untuk mengubah target"
                                                onClick={() => setIsEditingTarget(true)}
                                                onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#eff6ff'}
                                                onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#f8f9fa'}
                                            >
                                                {targetCycles} <span style={{fontSize: '0.8rem', color: '#64748b'}}>sesi</span>
                                                <i className="bi bi-pencil-fill ms-1" style={{ fontSize: '0.7rem', color: '#94a3b8' }}></i>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <button className="btn btn-primary-custom w-100 d-flex justify-content-center align-items-center gap-2" onClick={startTimer}>
                                    <i className="bi bi-play-fill fs-5"></i> Mulai Sesi Sekarang
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="row w-100 align-items-center animate-fade-up">
                            <div className="col-12 col-lg-6 d-flex flex-column align-items-center mb-5 mb-lg-0">
                                {/* Active Timer Circle with SVG Ring */}
                                <div className="position-relative d-flex justify-content-center align-items-center mb-4" style={{ width: '300px', height: '300px' }}>
                                    <svg width="300" height="300" style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
                                        <circle cx="150" cy="150" r="135" className="timer-ring-bg" strokeWidth="10" fill="none" />
                                        <circle
                                            cx="150" cy="150" r="135" 
                                            className={`timer-ring-progress ${phase.includes('break') ? 'timer-ring-break' : ''}`}
                                            strokeWidth="10" fill="none"
                                            strokeDasharray={strokeDasharray} 
                                            strokeDashoffset={strokeDashoffset}
                                            strokeLinecap="round" 
                                        />
                                    </svg>
                                    <div className="rounded-circle d-flex flex-column justify-content-center align-items-center shadow-sm" style={{ width: '250px', height: '250px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0' }}>
                                        <span className="fw-bold" style={{ fontSize: '4.5rem', color: phase.includes('break') ? '#10b981' : '#0f172a', lineHeight: '1' }}>
                                            {formatTime(timeLeft)}
                                        </span>
                                        <span className="text-muted fw-semibold mt-2" style={{ fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '2px' }}>
                                            {phase.replace('_', ' ')}
                                        </span>
                                    </div>
                                </div>

                                {/* Session Indicators */}
                                <div className="text-center mb-2 bg-white px-4 py-3 rounded-pill shadow-sm border" style={{ borderColor: '#e2e8f0' }}>
                                    <div className="d-flex gap-2 justify-content-center align-items-center mb-1">
                                        {[...Array(targetCycles)].map((_, i) => (
                                            <div key={i} className="rounded-circle" style={{ 
                                                width: i === currentCycle - 1 ? '12px' : '8px', 
                                                height: i === currentCycle - 1 ? '12px' : '8px', 
                                                backgroundColor: i < cyclesCompleted ? '#10b981' : (i === currentCycle - 1 && phase === 'focus' ? '#3b82f6' : '#cbd5e1'),
                                                transition: 'all 0.3s ease'
                                            }}></div>
                                        ))}
                                    </div>
                                    <div className="fw-bold mt-2" style={{ fontSize: '0.85rem', color: '#64748b' }}>Siklus {currentCycle} dari {targetCycles}</div>
                                </div>
                            </div>

                            <div className="col-12 col-lg-6 d-flex flex-column justify-content-center px-lg-4">
                                {/* Current Status Banner */}
                                <div className="card border-0 shadow-sm p-4 rounded-4 mb-4" style={{ backgroundColor: '#ffffff' }}>
                                    <div className="d-flex align-items-center gap-3">
                                        <div className={`d-flex align-items-center justify-content-center rounded-3 ${phase.includes('break') ? 'bg-success text-success' : 'bg-primary text-primary'} bg-opacity-10`} style={{ width: '50px', height: '50px' }}>
                                            <i className={`bi ${phase === 'focus' ? 'bi-brain' : 'bi-cup-hot-fill'} fs-3`}></i>
                                        </div>
                                        <div>
                                            <div className="fw-bold text-dark" style={{ fontSize: '1.1rem' }}>
                                                {phase === 'focus' ? 'Fokus Penuh!' : 'Waktunya Istirahat'}
                                            </div>
                                            <div className="text-secondary" style={{ fontSize: '0.9rem' }}>
                                                {phase === 'focus' ? 'Jauhkan distraksi dan kerjakan tugasmu.' : 'Regangkan badan dan minum air.'}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="d-flex gap-3 w-100">
                                    <button className="btn btn-danger-outline flex-grow-1 py-3" onClick={handleGiveUp}>
                                        <i className="bi bi-x-circle me-2"></i> Hentikan Sesi
                                    </button>
                                    <button 
                                        className="btn flex-shrink-0 d-flex justify-content-center align-items-center shadow-sm" 
                                        style={{ width: '64px', height: '64px', borderRadius: '16px', backgroundColor: isRunning ? '#fef3c7' : '#dbeafe', border: `2px solid ${isRunning ? '#fde68a' : '#bfdbfe'}`, transition: 'all 0.2s' }} 
                                        onClick={() => isRunning ? pauseTimer() : startTimer()}
                                    >
                                        <i className={`bi ${isRunning ? 'bi-pause-fill text-warning' : 'bi-play-fill text-primary'}`} style={{ fontSize: '2rem' }}></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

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
                    <div className="text-center pt-2 text-secondary" style={{ cursor: 'pointer' }} onClick={() => navigate('/profile')}>
                        <i className="bi bi-person-circle fs-5"></i>
                        <div style={{ fontSize: '0.7rem', fontWeight: 500, marginTop: '2px' }}>Profil</div>
                    </div>
                </div>

            </div>
        </div>
    );
}