import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Register() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false); // State untuk interaksi password
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });
            const data = await res.json();
            if (res.ok) {
                alert('Pendaftaran berhasil! Silakan login.');
                navigate('/login');
            } else {
                alert(data.message || 'Error occurred');
            }
        } catch (err) {
            alert('Network error');
        }
    };

    return (
        <div className="position-relative d-flex justify-content-center align-items-center" style={{ minHeight: '100vh', backgroundColor: '#f8fafd', overflow: 'hidden' }}>
            
            {/* --- INJECTED CSS UNTUK ANIMASI REGISTRASI --- */}
            <style>
                {`
                @keyframes floatAuth {
                    0% { transform: translateY(0px) scale(1) rotate(0deg); }
                    50% { transform: translateY(-25px) scale(1.05) rotate(5deg); }
                    100% { transform: translateY(0px) scale(1) rotate(0deg); }
                }
                @keyframes floatAuthReverse {
                    0% { transform: translateY(0px) scale(1) rotate(0deg); }
                    50% { transform: translateY(20px) scale(0.95) rotate(-5deg); }
                    100% { transform: translateY(0px) scale(1) rotate(0deg); }
                }
                @keyframes fadeInUpAuth {
                    from { opacity: 0; transform: translateY(40px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .fade-up {
                    opacity: 0;
                    animation: fadeInUpAuth 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }
                .delay-1 { animation-delay: 0.1s; }
                .delay-2 { animation-delay: 0.2s; }
                
                /* Efek interaktif pada input */
                .input-group-custom {
                    position: relative;
                    transition: all 0.3s ease;
                }
                .input-group-custom i.icon-left {
                    position: absolute;
                    left: 16px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: #9ca3af;
                    transition: all 0.3s ease;
                    z-index: 4;
                }
                .input-group-custom:focus-within i.icon-left {
                    color: #0b2e88;
                    transform: translateY(-50%) scale(1.1);
                }
                .input-custom {
                    border-radius: 14px !important;
                    padding: 14px 16px 14px 46px !important;
                    border: 2px solid #e5e7eb;
                    background-color: #f9fafb;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }
                .input-custom:focus {
                    border-color: #0b2e88;
                    background-color: #fff;
                    box-shadow: 0 0 0 4px rgba(11, 46, 136, 0.1);
                    outline: none;
                }

                /* Tombol interaktif */
                .btn-register {
                    background: linear-gradient(135deg, #0b2e88 0%, #4285F4 100%);
                    border: none;
                    border-radius: 16px !important;
                    padding: 14px !important;
                    font-weight: 700;
                    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                }
                .btn-register:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 15px 30px rgba(11, 46, 136, 0.3);
                }
                .btn-register:active {
                    transform: translateY(0);
                }

                /* Glassmorphism Card */
                .glass-card {
                    background: rgba(255, 255, 255, 0.85);
                    backdrop-filter: blur(20px);
                    -webkit-backdrop-filter: blur(20px);
                    border: 1px solid rgba(255, 255, 255, 0.5);
                    border-radius: 28px;
                    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.08);
                }
                
                .hover-link {
                    transition: all 0.3s ease;
                }
                .hover-link:hover {
                    color: #4285F4 !important;
                    text-shadow: 0 0 8px rgba(66, 133, 244, 0.3);
                }
                `}
            </style>

            {/* Background Ornaments */}
            <div className="position-absolute" style={{ width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(66,133,244,0.15) 0%, rgba(255,255,255,0) 70%)', top: '-10%', right: '-5%', animation: 'floatAuth 8s ease-in-out infinite', zIndex: 0 }}></div>
            <div className="position-absolute" style={{ width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(11,46,136,0.1) 0%, rgba(255,255,255,0) 70%)', bottom: '-15%', left: '-10%', animation: 'floatAuthReverse 10s ease-in-out infinite', zIndex: 0 }}></div>

            <div className="text-center w-100 px-3 position-relative py-4" style={{ maxWidth: '440px', zIndex: 10 }}>
                
                {/* Header Logo Section */}
                <div className="mb-4 fade-up">
                    <div className="position-relative d-inline-block mb-3">
                        <div className="position-absolute w-100 h-100 bg-primary rounded-circle blur" style={{ opacity: 0.2, filter: 'blur(15px)', transform: 'scale(1.2)' }}></div>
                        <img src="/logo.png" alt="StudyBuddy Logo" className="position-relative shadow" style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '22px', border: '3px solid white' }} />
                    </div>
                    <h2 className="fw-bold mb-1" style={{ color: '#0b2e88', letterSpacing: '-0.5px' }}>StudyBuddy</h2>
                    <p className="text-secondary mb-0 fw-medium">Mulai perjalanan belajarmu hari ini 🚀</p>
                </div>

                {/* Main Register Card */}
                <div className="glass-card text-start p-4 p-sm-5 mx-auto fade-up delay-1">
                    <form onSubmit={handleRegister}>
                        
                        {/* Name Input */}
                        <div className="mb-4">
                            <label className="form-label fw-bold text-dark" style={{ fontSize: '0.95rem' }}>Nama Lengkap</label>
                            <div className="input-group-custom">
                                <i className="bi bi-person icon-left fs-5"></i>
                                <input 
                                    type="text" 
                                    value={name} 
                                    onChange={e => setName(e.target.value)} 
                                    className="form-control input-custom" 
                                    placeholder="Masukkan nama lengkap" 
                                    required 
                                />
                            </div>
                        </div>

                        {/* Email Input */}
                        <div className="mb-4">
                            <label className="form-label fw-bold text-dark" style={{ fontSize: '0.95rem' }}>Email Address</label>
                            <div className="input-group-custom">
                                <i className="bi bi-envelope icon-left fs-5"></i>
                                <input 
                                    type="email" 
                                    value={email} 
                                    onChange={e => setEmail(e.target.value)} 
                                    className="form-control input-custom" 
                                    placeholder="nama@email.com" 
                                    required 
                                />
                            </div>
                        </div>

                        {/* Password Input */}
                        <div className="mb-5">
                            <label className="form-label fw-bold text-dark" style={{ fontSize: '0.95rem' }}>Password</label>
                            <div className="input-group-custom">
                                <i className="bi bi-lock icon-left fs-5"></i>
                                <input 
                                    type={showPassword ? "text" : "password"} 
                                    value={password} 
                                    onChange={e => setPassword(e.target.value)} 
                                    className="form-control input-custom" 
                                    placeholder="••••••••" 
                                    required 
                                    style={{ paddingRight: '46px' }} // Ruang untuk icon mata
                                />
                                {/* Toggle Show/Hide Password */}
                                <i 
                                    className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'} position-absolute`} 
                                    style={{ right: '16px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', color: '#9ca3af', zIndex: 4 }}
                                    onClick={() => setShowPassword(!showPassword)}
                                ></i>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button type="submit" className="btn w-100 text-white btn-register shadow-sm">
                            Daftar Sekarang
                        </button>
                    </form>
                </div>

                {/* Login Link */}
                <div className="mt-4 text-center fade-up delay-2">
                    <p className="fw-medium text-secondary" style={{ fontSize: '0.95rem' }}>
                        Sudah punya akun?{' '}
                        <Link to="/login" className="fw-bold text-decoration-none hover-link" style={{ color: '#0b2e88' }}>
                            Masuk Sekarang
                        </Link>
                    </p>
                </div>

            </div>
        </div>
    );
}