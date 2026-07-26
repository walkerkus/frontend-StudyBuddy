import { useState, useMemo } from 'react';
import TimerBadge from '../components/TimerBadge';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

export default function TopicDetail() {
    const navigate = useNavigate();
    const [isAIEnabled, setIsAIEnabled] = useState(false);

    const [materials, setMaterials] = useState([
        { id: 1, title: 'Konsep dasar objek dan kelas', status: 'completed' },
        { id: 2, title: 'Encapsulation (enkapsulasi)', status: 'completed' },
        { id: 3, title: 'Inheritance (pewarisan)', status: 'completed' },
        { id: 4, title: 'Polymorphism (polimorfisme)', status: 'completed' },
        { id: 5, title: 'Abstraction (abstraksi)', status: 'active' },
        { id: 6, title: 'Constructor dan destructor', status: 'locked' },
        { id: 7, title: 'Interface dan abstract class', status: 'locked' },
        { id: 8, title: 'Access modifier dan best practice OOP', status: 'locked' },
        { id: 9, title: 'Quiz Akhir', status: 'locked' }
    ]);

    // Dynamic progress calculation
    const completedCount = materials.filter(m => m.status === 'completed').length;
    const progress = useMemo(() => {
        return Math.round((completedCount / materials.length) * 100) || 0;
    }, [materials, completedCount]);

    const handleCTA = () => {
        const firstActive = materials.find(m => m.status === 'active');
        if (firstActive) {
            navigate(`/modules/${firstActive.id}`);
        }
    };

    return (
        <div style={{ backgroundColor: '#fcfcfd', minHeight: '100vh', display: 'flex' }}>
            <Sidebar activePage="dashboard" />

            <div className="flex-grow-1 d-flex flex-column" style={{ overflowX: 'hidden', paddingBottom: '90px' }}>
                {/* Top Navbar */}
                <div className="d-flex align-items-center justify-content-between text-white py-3 py-lg-2 px-3 px-lg-4 shadow-sm mx-auto w-100" style={{ backgroundColor: '#02237D' }}>
                    <div className="d-flex align-items-center gap-3">
                        <i className="bi bi-arrow-right fs-5" style={{ cursor: 'pointer' }} onClick={() => navigate(-1)}></i>
                        <span className="fw-semibold fs-5">Materi</span>
                    </div>
                    <div className="d-flex align-items-center gap-2 flex-shrink-0">
                        <TimerBadge />
                        <div
                            onClick={() => setIsAIEnabled(!isAIEnabled)}
                            className="bg-white text-dark px-2 py-1 rounded-pill fw-bold d-flex align-items-center"
                            style={{ fontSize: '0.75rem', cursor: 'pointer' }}
                        >
                            <i className="bi bi-robot me-1 text-primary"></i>
                            {isAIEnabled ? "Dengan AI" : "Tanpa AI"}
                        </div>
                    </div>
                </div>

                <div className="container mt-4 mx-auto" style={{ maxWidth: '800px', padding: '0 20px' }}>
                    {/* Header Information */}
                    <h3 className="fw-bold text-dark mb-3" style={{ fontSize: '1.4rem', lineHeight: '1.3' }}>Pemrograman Berorientasi Objek (OOP)</h3>
                    <p className="text-secondary mb-4" style={{ fontSize: '0.9rem', lineHeight: '1.5' }}>
                        Penjelasan mendalam mengenai empat pilar utama OOP (encapsulation, inheritance, polymorphism, dan abstraction) beserta penerapannya dalam merancang struktur kode yang rapi dan mudah dikembangkan.
                    </p>

                    {/* Progress Card */}
                    <div className="p-3 mb-4 d-flex align-items-center" style={{ backgroundColor: '#edf2ff', border: '2px dashed #4285F4', borderRadius: '12px' }}>
                        {/* Progress Circle (Mockup using conic-gradient) */}
                        <div className="rounded-circle d-flex justify-content-center align-items-center me-3"
                            style={{
                                width: '60px',
                                height: '60px',
                                background: `conic-gradient(#02237D ${progress}%, #c7d2fe 0)`,
                                position: 'relative'
                            }}>
                            <div className="rounded-circle bg-white d-flex justify-content-center align-items-center fw-bold" style={{ width: '48px', height: '48px', color: '#02237D', fontSize: '0.85rem' }}>
                                {progress}%
                            </div>
                        </div>
                        <div>
                            <div className="fw-bold" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>PROGRES KESELURUHAN</div>
                            <div className="fw-bold text-primary" style={{ fontSize: '1.1rem' }}>{completedCount} dari {materials.length} Materi</div>
                        </div>
                    </div>

                    {/* List Materi */}
                    <div className="mb-4">
                        <h6 className="fw-bold text-muted mb-3" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>DAFTAR MATERI</h6>

                        <div className="bg-light rounded-3 overflow-hidden">
                            {materials.map((item, index) => {
                                const isLast = index === materials.length - 1;

                                let icon, textClass, bgClass, idColor;
                                if (item.status === 'completed') {
                                    icon = <i className="bi bi-check-circle-fill fs-5" style={{ color: '#02237D' }}></i>;
                                    textClass = 'text-dark fw-bold';
                                    bgClass = 'bg-transparent';
                                    idColor = 'text-muted';
                                } else if (item.status === 'active') {
                                    icon = <i className="bi bi-book fs-5" style={{ color: '#02237D' }}></i>;
                                    textClass = 'fw-bold'
                                    bgClass = 'bg-white shadow-sm';
                                    idColor = 'text-primary';
                                } else {
                                    icon = <i className="bi bi-lock fs-5 text-muted"></i>;
                                    textClass = 'text-secondary';
                                    bgClass = 'bg-transparent';
                                    idColor = 'text-black-50';
                                }

                                return (
                                    <div key={item.id}
                                        onClick={() => {
                                            if (item.status === 'completed' || item.status === 'active') {
                                                navigate(`/modules/${item.id}`);
                                            }
                                        }}
                                        className={`d-flex align-items-center p-3 ${bgClass} ${!isLast && item.status !== 'active' && materials[index + 1]?.status !== 'active' ? 'border-bottom' : ''}`}
                                        style={{ borderColor: '#e2e8f0', cursor: item.status !== 'locked' ? 'pointer' : 'default', pointerEvents: item.status === 'locked' ? 'none' : 'auto' }}
                                    >
                                        <div className={`${idColor} fw-semibold me-3`} style={{ fontSize: '0.9rem', width: '20px' }}>{String(item.id).padStart(2, '0')}</div>
                                        <div className={`flex-grow-1 ${textClass}`} style={{ fontSize: '0.95rem', color: item.status === 'active' ? '#02237D' : '' }}>
                                            {item.title}
                                        </div>
                                        <div>
                                            {icon}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <button onClick={handleCTA} className="btn text-white w-100 py-3 mb-3 shadow-sm fw-bold" style={{ backgroundColor: '#02237D', borderRadius: '12px', fontSize: '0.95rem' }}>
                        Mulai Belajar Sekarang <i className="bi bi-arrow-right ms-1"></i>
                    </button>
                </div>

                {/* Sticky Bottom Navbar */}
                <div className="fixed-bottom bg-white shadow-sm d-flex d-lg-none justify-content-around py-2 w-100" style={{ borderTop: '1px solid #eee' }}>
                    <div className="text-center text-secondary" style={{ cursor: 'pointer' }} onClick={() => navigate('/home')}>
                        <i className="bi bi-grid fs-5"></i>
                        <div style={{ fontSize: '0.7rem', fontWeight: 600 }}>Dashboard</div>
                    </div>
                    <div className="text-center text-secondary" style={{ cursor: 'pointer' }} onClick={() => navigate('/flashcards')}>
                        <i className="bi bi-files fs-5"></i>
                        <div style={{ fontSize: '0.7rem', fontWeight: 600 }}>Flashcard</div>
                    </div>
                    <div className="text-center text-secondary" style={{ cursor: 'pointer', position: 'relative' }} onClick={() => navigate('/profile')}>
                        <i className="bi bi-person-circle fs-5"></i>
                        <div style={{ fontSize: '0.7rem', fontWeight: 600 }}>Profile</div>
                    </div>
                </div>
            </div>
        </div>
    );
}
