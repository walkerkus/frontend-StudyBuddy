import React, { useState, useEffect } from 'react';
import AdminSidebar from '../components/AdminSidebar';

export default function AdminUsers() {
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('Semua');
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showAddForm, setShowAddForm] = useState(false);
    const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'user' });
    const [formLoading, setFormLoading] = useState(false);
    const [formError, setFormError] = useState('');
    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch('/api/admin/users');
            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                setError(errData.message || `Gagal memuat data user (HTTP ${res.status}).`);
                return;
            }
            const data = await res.json();
            setUsers(data.data ?? data ?? []);
        } catch {
            setError('Tidak dapat terhubung ke server. Periksa koneksi dan coba lagi.');
        } finally {
            setLoading(false);
        }
    };

    const handleAddSubmit = async (e) => {
        e.preventDefault();
        setFormLoading(true);
        setFormError('');
        try {
            const res = await fetch('/api/admin/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                setShowAddForm(false);
                setFormData({ name: '', email: '', password: '', role: 'user' });
                fetchUsers();
            } else {
                const errData = await res.json().catch(() => ({}));
                setFormError(errData.message || 'Gagal menambahkan user');
            }
        } catch (err) {
            setFormError('Terjadi kesalahan jaringan.');
        } finally {
            setFormLoading(false);
        }
    };

    const activeUsers = users.filter(u => u.role !== 'banned').length;
    const thisMonth = new Date().getMonth();
    const thisYear = new Date().getFullYear();
    const newUsersMonth = users.filter(u => {
        if (!u.created_at) return false;
        const d = new Date(u.created_at);
        return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
    }).length;

    const filteredUsers = users.filter(user => {
        const matchesSearch = (user.name ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (user.email ?? '').toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'Semua' ||
            (statusFilter === 'Admin' ? user.role === 'admin' : user.role !== 'admin');
        return matchesSearch && matchesStatus;
    });

    const formatDate = (dateStr) => {
        if (!dateStr) return '—';
        return new Date(dateStr).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' });
    };

    return (
        <div style={{ backgroundColor: '#f5f7fa', minHeight: '100vh', display: 'flex' }}>
            {/* Sidebar */}
            <AdminSidebar />

            <div className="flex-grow-1 d-flex flex-column" style={{ overflowX: 'hidden' }}>
                {/* Top Navbar */}
                <div className="d-flex align-items-center justify-content-between text-white py-3 py-lg-2 px-3 px-lg-4 shadow-sm w-100" style={{ backgroundColor: '#02237D', zIndex: 10 }}>
                    <div className="d-flex align-items-center gap-2">
                        <span className="fw-semibold fs-5">Manajemen Users</span>
                    </div>
                    <div className="d-flex align-items-center gap-3">
                        <div className="bg-light text-dark px-3 py-1 rounded-pill fw-bold" style={{ fontSize: '0.8rem' }}>
                            <i className="bi bi-shield-lock-fill me-1 text-primary"></i> Admin Mode
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="container-fluid px-4 px-lg-5 pb-5 pt-4">

                    {/* Error State */}
                    {error && (
                        <div className="alert alert-danger d-flex align-items-center gap-2 mb-4" style={{ borderRadius: '12px' }}>
                            <i className="bi bi-exclamation-triangle-fill fs-5"></i>
                            <div>
                                {error}
                                <button className="btn btn-sm btn-outline-danger ms-3" onClick={fetchUsers}>Coba Lagi</button>
                            </div>
                        </div>
                    )}

                    {/* Stats Cards */}
                    <div className="row mb-4 gx-3">
                        <div className="col-12 col-md-4 mb-3 mb-md-0">
                            <div className="card border-0 shadow-sm p-4 rounded-4 d-flex flex-row align-items-center bg-white h-100">
                                <div className="rounded-circle d-flex justify-content-center align-items-center me-3" style={{ width: '50px', height: '50px', backgroundColor: '#e0e7ff', color: '#4f46e5' }}>
                                    <i className="bi bi-people-fill fs-4"></i>
                                </div>
                                <div>
                                    <h6 className="text-muted mb-1 fw-semibold">Total Users</h6>
                                    <h3 className="mb-0 fw-bold">{loading ? '—' : users.length}</h3>
                                </div>
                            </div>
                        </div>
                        <div className="col-12 col-md-4 mb-3 mb-md-0">
                            <div className="card border-0 shadow-sm p-4 rounded-4 d-flex flex-row align-items-center bg-white h-100">
                                <div className="rounded-circle d-flex justify-content-center align-items-center me-3" style={{ width: '50px', height: '50px', backgroundColor: '#dcfce7', color: '#16a34a' }}>
                                    <i className="bi bi-person-check-fill fs-4"></i>
                                </div>
                                <div>
                                    <h6 className="text-muted mb-1 fw-semibold">User Aktif</h6>
                                    <h3 className="mb-0 fw-bold">{loading ? '—' : activeUsers}</h3>
                                </div>
                            </div>
                        </div>
                        <div className="col-12 col-md-4">
                            <div className="card border-0 shadow-sm p-4 rounded-4 d-flex flex-row align-items-center bg-white h-100">
                                <div className="rounded-circle d-flex justify-content-center align-items-center me-3" style={{ width: '50px', height: '50px', backgroundColor: '#fef3c7', color: '#d97706' }}>
                                    <i className="bi bi-person-plus-fill fs-4"></i>
                                </div>
                                <div>
                                    <h6 className="text-muted mb-1 fw-semibold">User Baru (Bulan Ini)</h6>
                                    <h3 className="mb-0 fw-bold">{loading ? '—' : newUsersMonth}</h3>
                                </div>
                            </div>
                        </div>
                    </div>

                    {showAddForm && (
                        <div className="card mb-4 border-0 shadow-sm rounded-4 bg-white">
                            <div className="card-body p-4 p-md-5">
                                <div className="d-flex justify-content-between align-items-center mb-4">
                                    <h5 className="fw-bold mb-0" style={{ color: '#1a1e23' }}>Tambah Akun Baru</h5>
                                    <button type="button" className="btn-close shadow-none" aria-label="Close" onClick={() => setShowAddForm(false)}></button>
                                </div>
                                {formError && (
                                    <div className="alert alert-danger d-flex align-items-center gap-2 mb-4" style={{ borderRadius: '12px' }}>
                                        <i className="bi bi-exclamation-triangle-fill"></i>
                                        <div>{formError}</div>
                                    </div>
                                )}
                                <form onSubmit={handleAddSubmit}>
                                    <div className="row g-4 mb-4">
                                        <div className="col-12 col-md-6">
                                            <label className="form-label fw-semibold text-muted mb-2" style={{ fontSize: '0.9rem' }}>Nama Lengkap</label>
                                            <input type="text" className="form-control bg-light border-0 shadow-none px-3 py-2" style={{ borderRadius: '10px' }} value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="Masukkan nama" required />
                                        </div>
                                        <div className="col-12 col-md-6">
                                            <label className="form-label fw-semibold text-muted mb-2" style={{ fontSize: '0.9rem' }}>Alamat Email</label>
                                            <input type="email" className="form-control bg-light border-0 shadow-none px-3 py-2" style={{ borderRadius: '10px' }} value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} placeholder="nama@email.com" required />
                                        </div>
                                        <div className="col-12 col-md-6">
                                            <label className="form-label fw-semibold text-muted mb-2" style={{ fontSize: '0.9rem' }}>Password</label>
                                            <input type="password" className="form-control bg-light border-0 shadow-none px-3 py-2" style={{ borderRadius: '10px' }} value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} placeholder="Minimal 6 karakter" minLength="6" required />
                                        </div>
                                        <div className="col-12 col-md-6">
                                            <label className="form-label fw-semibold text-muted mb-2" style={{ fontSize: '0.9rem' }}>Role Pengguna</label>
                                            <select className="form-select bg-light border-0 shadow-none px-3 py-2" style={{ borderRadius: '10px' }} value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })}>
                                                <option value="user">User Biasa</option>
                                                <option value="admin">Administrator</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="d-flex gap-3 justify-content-end border-top pt-4">
                                        <button type="button" onClick={() => setShowAddForm(false)} className="btn btn-light px-4 fw-semibold" style={{ borderRadius: '10px' }}>
                                            Batal
                                        </button>
                                        <button type="submit" className="btn text-white px-4 fw-semibold d-flex align-items-center gap-2" style={{ backgroundColor: '#02237D', borderRadius: '10px' }} disabled={formLoading}>
                                            {formLoading ? <><span className="spinner-border spinner-border-sm"></span> Menyimpan...</> : <><i className="bi bi-save"></i> Simpan Akun</>}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}

                    {/* Table Section */}
                    <div className="card border-0 shadow-sm rounded-4 bg-white">
                        <div className="card-header bg-white border-0 py-3 px-4 d-flex justify-content-between align-items-center rounded-top-4 flex-wrap gap-2">
                            <div className="d-flex align-items-center gap-3">
                                <h5 className="fw-bold mb-0" style={{ color: '#1a1e23' }}>Daftar Pengguna</h5>
                                <button className="btn btn-sm text-white px-3 fw-semibold shadow-sm d-flex align-items-center gap-1" style={{ backgroundColor: '#02237D', borderRadius: '8px' }} onClick={() => setShowAddForm(true)}>
                                    <i className="bi bi-plus-lg"></i> <span className="d-none d-sm-inline">Tambah Akun</span>
                                </button>
                            </div>
                            <div className="d-flex gap-2 align-items-center">
                                <div className="input-group" style={{ width: '250px' }}>
                                    <span className="input-group-text bg-light border-0"><i className="bi bi-search text-muted"></i></span>
                                    <input
                                        type="text"
                                        className="form-control bg-light border-0 shadow-none"
                                        placeholder="Cari nama atau email..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                                <select
                                    className="form-select bg-light border-0 shadow-none w-auto"
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                >
                                    <option value="Semua">Semua Role</option>
                                    <option value="Admin">Admin</option>
                                    <option value="User">User</option>
                                </select>
                                <button className="btn btn-sm btn-outline-secondary rounded-pill px-3" onClick={fetchUsers} title="Refresh">
                                    <i className="bi bi-arrow-clockwise"></i>
                                </button>
                            </div>
                        </div>
                        <div className="card-body p-0">
                            {loading ? (
                                <div className="text-center py-5 text-muted">
                                    <div className="spinner-border spinner-border-sm me-2" role="status"></div>
                                    Memuat data user dari database...
                                </div>
                            ) : (
                                <div className="table-responsive">
                                    <table className="table table-hover align-middle mb-0">
                                        <thead className="bg-light text-muted" style={{ fontSize: '0.85rem' }}>
                                            <tr>
                                                <th className="px-4 py-3 border-0 rounded-start">NAMA PENGGUNA</th>
                                                <th className="px-4 py-3 border-0">EMAIL</th>
                                                <th className="px-4 py-3 border-0">TANGGAL DAFTAR</th>
                                                <th className="px-4 py-3 border-0">ROLE</th>
                                                <th className="px-4 py-3 border-0">TOPIK</th>
                                                <th className="px-4 py-3 border-0 text-end rounded-end">AKSI</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredUsers.length > 0 ? filteredUsers.map((user) => (
                                                <tr key={user.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                                    <td className="px-4 py-3">
                                                        <div className="d-flex align-items-center gap-3">
                                                            <div className="rounded-circle bg-secondary text-white d-flex align-items-center justify-content-center fw-bold" style={{ width: '36px', height: '36px', fontSize: '0.9rem', flexShrink: 0 }}>
                                                                {(user.name ?? 'U').charAt(0).toUpperCase()}
                                                            </div>
                                                            <span className="fw-semibold text-dark">{user.name ?? '—'}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3 text-secondary">{user.email ?? '—'}</td>
                                                    <td className="px-4 py-3 text-secondary">{formatDate(user.created_at)}</td>
                                                    <td className="px-4 py-3">
                                                        <span className={`badge rounded-pill px-3 py-1 ${user.role === 'admin' ? 'bg-primary bg-opacity-10 text-primary' : 'bg-success bg-opacity-10 text-success'}`}>
                                                            {user.role === 'admin' ? 'Admin' : 'User'}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-secondary fw-semibold">{user.project_count ?? 0} <i className="bi bi-journal-text"></i></td>
                                                    <td className="px-4 py-3 text-end">
                                                        <button className="btn btn-sm btn-outline-primary me-2 rounded-pill px-3">Lihat</button>
                                                    </td>
                                                </tr>
                                            )) : (
                                                <tr>
                                                    <td colSpan="6" className="text-center py-5 text-muted">
                                                        <i className="bi bi-inbox fs-2 mb-2 d-block"></i>
                                                        {searchQuery || statusFilter !== 'Semua' ? 'Tidak ada user yang sesuai filter.' : 'Belum ada data user.'}
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                        {/* Footer */}
                        <div className="card-footer bg-white border-0 py-3 px-4 d-flex justify-content-between align-items-center">
                            <span className="text-muted" style={{ fontSize: '0.85rem' }}>Menampilkan {filteredUsers.length} dari {users.length} user</span>
                        </div>
                    </div>
                </div>

                {/* Mobile Bottom Navbar (Admin) */}
                <div className="fixed-bottom bg-white shadow-lg d-flex d-lg-none justify-content-around py-3 w-100" style={{ borderTop: '1px solid #eee', zIndex: 1000 }}>
                    <div className="text-center" style={{ color: '#02237D', cursor: 'pointer' }}>
                        <i className="bi bi-people-fill fs-4"></i>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700 }}>Users</div>
                    </div>
                    <div className="text-center text-secondary" style={{ cursor: 'pointer' }} onClick={() => window.location.href = '/admin/ai-monitor'}>
                        <i className="bi bi-cpu fs-4"></i>
                        <div style={{ fontSize: '0.75rem', fontWeight: 600 }}>AI Monitor</div>
                    </div>
                </div>
            </div>
        </div>
    );
}
