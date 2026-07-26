import { useNavigate, useLocation } from 'react-router-dom';

export default function AdminSidebar() {
    const navigate = useNavigate();
    const location = useLocation();
    const activePage = location.pathname;

    const getLinkClass = (pagePath) => {
        if (activePage === pagePath) {
            return "nav-link active d-flex align-items-center py-2 px-3 shadow-sm text-white";
        }
        return "nav-link text-dark d-flex align-items-center py-2 px-3";
    };

    const getLinkStyle = (pagePath) => {
        if (activePage === pagePath) {
            return { backgroundColor: '#02237D', borderRadius: '12px' };
        }
        return { borderRadius: '12px' };
    };

    return (
        <div className="d-none d-lg-flex flex-column flex-shrink-0 p-3 bg-white shadow-sm border-end" style={{ width: '220px', minHeight: '100vh', zIndex: 10 }}>
            <div className="d-flex align-items-center mb-4 mt-1 px-2 text-decoration-none" style={{ cursor: 'pointer' }} onClick={() => navigate('/admin/users')}>
                <img src="/logo.png" alt="Logo" style={{ width: '42px', height: '42px', borderRadius: '5px' }} className="me-2" />
                <span className="fs-5 fw-bold" style={{ letterSpacing: '0.02rem', display: 'flex', flexDirection: 'column', lineHeight: '1.2' }}>
                    <span style={{ color: '#00288E', fontSize: '0.9rem' }}>Admin</span>
                    <span style={{ color: '#02237D', fontSize: '1rem' }}>Panel</span>
                </span>
            </div>
            <ul className="nav flex-column mb-auto gap-2">
                <li className="nav-item">
                    <a href="#" className={getLinkClass('/admin/users')} onClick={(e) => { e.preventDefault(); navigate('/admin/users'); }} style={getLinkStyle('/admin/users')}>
                        <i className={`bi bi-people-fill fs-6 me-3 ${activePage === '/admin/users' ? '' : 'text-secondary'}`}></i>
                        <span className={`fw-bold ${activePage === '/admin/users' ? '' : 'text-muted'}`} style={{ fontSize: '0.9rem' }}>Manajemen Users</span>
                    </a>
                </li>
                <li className="nav-item">
                    <a href="#" className={getLinkClass('/admin/ai-monitor')} onClick={(e) => { e.preventDefault(); navigate('/admin/ai-monitor'); }} style={getLinkStyle('/admin/ai-monitor')}>
                        <i className={`bi bi-cpu-fill fs-6 me-3 ${activePage === '/admin/ai-monitor' ? '' : 'text-secondary'}`}></i>
                        <span className={`fw-bold ${activePage === '/admin/ai-monitor' ? '' : 'text-muted'}`} style={{ fontSize: '0.9rem' }}>AI Monitor</span>
                    </a>
                </li>
                <li className="nav-item mt-4">
                    <a href="#" className="nav-link text-danger d-flex align-items-center py-2 px-3" onClick={(e) => { e.preventDefault(); navigate('/home'); }} style={{ borderRadius: '12px' }}>
                        <i className="bi bi-box-arrow-left fs-6 me-3"></i>
                        <span className="fw-bold" style={{ fontSize: '0.9rem' }}>Exit Admin</span>
                    </a>
                </li>
            </ul>
        </div>
    );
}
