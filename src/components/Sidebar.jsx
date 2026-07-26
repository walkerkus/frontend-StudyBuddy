import { useNavigate } from 'react-router-dom';

export default function Sidebar({ activePage }) {
    const navigate = useNavigate();

    const getLinkClass = (pageName) => {
        if (activePage === pageName) {
            return "nav-link active d-flex align-items-center py-2 px-3 shadow-sm text-white";
        }
        return "nav-link text-dark d-flex align-items-center py-2 px-3";
    };

    const getLinkStyle = (pageName) => {
        if (activePage === pageName) {
            return { backgroundColor: '#02237D', borderRadius: '12px' };
        }
        return { borderRadius: '12px' };
    };

    return (
        <div className="d-none d-lg-flex flex-column flex-shrink-0 p-3 bg-white shadow-sm border-end" style={{ width: '220px', minHeight: '100vh', zIndex: 10 }}>
            <div className="d-flex align-items-center mb-4 mt-1 px-2 text-decoration-none">
                <img src="/logo.png" alt="Logo" style={{ width: '42px', height: '42px', borderRadius: '5px' }} className="me-2" />
                <span className="fs-5 fw-bold" style={{ letterSpacing: '0.02rem' }}>
                    <span style={{ color: '#00288E' }}>Study</span>
                    <span style={{ color: '#CADFFF' }}>Buddy</span>
                </span>
            </div>
            <ul className="nav flex-column mb-auto gap-2">
                <li className="nav-item">
                    <a href="#" className={getLinkClass('dashboard')} onClick={(e) => { e.preventDefault(); navigate('/home'); }} style={getLinkStyle('dashboard')}>
                        <i className={`bi bi-grid fs-6 me-3 ${activePage === 'dashboard' ? '' : 'text-secondary'}`}></i>
                        <span className={`fw-bold ${activePage === 'dashboard' ? '' : 'text-muted'}`} style={{ fontSize: '0.9rem' }}>Dashboard</span>
                    </a>
                </li>
                <li className="nav-item">
                    <a href="#" className={getLinkClass('flashcard')} onClick={(e) => { e.preventDefault(); navigate('/flashcards'); }} style={getLinkStyle('flashcard')}>
                        <i className={`bi bi-files fs-6 me-3 ${activePage === 'flashcard' ? '' : 'text-secondary'}`}></i>
                        <span className={`fw-bold ${activePage === 'flashcard' ? '' : 'text-muted'}`} style={{ fontSize: '0.9rem' }}>Flashcard</span>
                    </a>
                </li>
                <li className="nav-item">
                    <a href="#" className={getLinkClass('profile')} onClick={(e) => { e.preventDefault(); navigate('/profile'); }} style={getLinkStyle('profile')}>
                        <i className={`bi bi-person-circle fs-6 me-3 ${activePage === 'profile' ? '' : 'text-secondary'}`}></i>
                        <span className={`fw-bold ${activePage === 'profile' ? '' : 'text-muted'}`} style={{ fontSize: '0.9rem' }}>Profile</span>
                    </a>
                </li>
            </ul>
        </div>
    );
}
