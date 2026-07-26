import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false); // State baru untuk interaksi password
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();

            if (res.ok) {
                console.log("LOGIN SUCCESS! Data received from API:", data);
                // Simpan nama di localstorage
                localStorage.setItem('userName', data.user.name);
                localStorage.setItem('role', data.user.role);
                
                if (data.user.role === 'admin') {
                    console.log("Redirecting to Admin Monitor...");
                    navigate('/admin/ai-monitor');
                } else {
                    console.log("Redirecting to Home...");
                    navigate('/home');
                }
            } else {
                alert(data.message || 'Login gagal!');
            }
        } catch (err) {
            alert('Network error');
        }
    };

    return (
        <div className="position-relative d-flex justify-content-center align-items-center" style={{ minHeight: '100vh', backgroundColor: '#f8fafd', overflow: 'hidden' }}>
            
            {/* --- INJECTED CSS UNTUK ANIMASI LOGIN --- */}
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
                .delay-3 { animation-delay: 0.3s; }
                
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
                .btn-login {
                    background: linear-gradient(135deg, #0b2e88 0%, #4285F4 100%);
                    border: none;
                    border-radius: 16px !important;
                    padding: 14px !important;
                    font-weight: 700;
                    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                }
                .btn-login:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 15px 30px rgba(11, 46, 136, 0.3);
                }
                .btn-login:active {
                    transform: translateY(0);
                }

                .btn-google {
                    border-radius: 16px !important;
                    padding: 12px !important;
                    border: 2px solid #e5e7eb !important;
                    background-color: #fff;
                    transition: all 0.3s ease;
                }
                .btn-google:hover {
                    background-color: #f3f4f6;
                    border-color: #d1d5db !important;
                    transform: translateY(-2px);
                    box-shadow: 0 8px 20px rgba(0,0,0,0.05);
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

            <div className="text-center w-100 px-3 position-relative" style={{ maxWidth: '440px', zIndex: 10 }}>
                
                {/* Header Logo Section */}
                <div className="mb-4 fade-up">
                    <div className="position-relative d-inline-block mb-3">
                        <div className="position-absolute w-100 h-100 bg-primary rounded-circle blur" style={{ opacity: 0.2, filter: 'blur(15px)', transform: 'scale(1.2)' }}></div>
                        <img src="/logo.png" alt="StudyBuddy Logo" className="position-relative shadow" style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '22px', border: '3px solid white' }} />
                    </div>
                    <h2 className="fw-bold mb-1" style={{ color: '#0b2e88', letterSpacing: '-0.5px' }}>StudyBuddy</h2>
                    <p className="text-secondary mb-0 fw-medium">Selamat datang kembali! 👋</p>
                </div>

                {/* Main Login Card */}
                <div className="glass-card text-start p-4 p-sm-5 mx-auto fade-up delay-1">
                    <form onSubmit={handleLogin}>
                        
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
                        <div className="mb-4">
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

                        {/* Forgot Password Link */}
                        <div className="d-flex justify-content-end mb-4">
                            <a href="#" className="text-decoration-none fw-bold hover-link" style={{ fontSize: '0.9rem', color: '#0b2e88' }}>
                                Lupa Password?
                            </a>
                        </div>

                        {/* Submit Button */}
                        <button type="submit" className="btn w-100 text-white btn-login shadow-sm">
                            Masuk Sekarang
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="d-flex align-items-center my-4 opacity-75">
                        <hr className="flex-grow-1" style={{ borderColor: '#d1d5db' }} />
                        <span className="mx-3 text-muted fw-bold" style={{ fontSize: '0.8rem', letterSpacing: '1px' }}>ATAU</span>
                        <hr className="flex-grow-1" style={{ borderColor: '#d1d5db' }} />
                    </div>

                    {/* Google Login Button */}
                    <button type="button" className="btn btn-google w-100 d-flex justify-content-center align-items-center gap-3 fw-bold text-dark">
                        <img src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg" alt="G" style={{ width: '22px' }} />
                        Lanjutkan dengan Google
                    </button>
                </div>

                {/* Register Link */}
                <div className="mt-4 text-center fade-up delay-2">
                    <p className="fw-medium text-secondary" style={{ fontSize: '0.95rem' }}>
                        Belum punya akun?{' '}
                        <Link to="/register" className="fw-bold text-decoration-none hover-link" style={{ color: '#0b2e88' }}>
                            Daftar Sekarang
                        </Link>
                    </p>
                </div>

            </div>
        </div>
    );
}