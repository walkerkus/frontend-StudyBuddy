import React, { useState, useEffect, useCallback } from 'react';
import AdminSidebar from '../components/AdminSidebar';

export default function AdminAIMonitor() {
    const [autoRefresh, setAutoRefresh] = useState(false);
    
    // API Keys State
    const [apiKeys, setApiKeys] = useState([]);
    const [keysLoading, setKeysLoading] = useState(true);
    
    const [logs, setLogs] = useState([]);
    const [logsLoading, setLogsLoading] = useState(true);
    const [logsError, setLogsError] = useState('');

    // Modal States
    const [showAddModal, setShowAddModal] = useState(false);
    const [newKeyName, setNewKeyName] = useState('');
    const [newKeyValue, setNewKeyValue] = useState('');

    const fetchLogs = useCallback(async () => {
        setLogsLoading(true);
        setLogsError('');
        try {
            const res = await fetch('/api/admin/logs');
            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                setLogsError(errData.message || `Gagal memuat log (HTTP ${res.status}).`);
                return;
            }
            const data = await res.json();
            setLogs(data?.data ?? (Array.isArray(data) ? data : []));
        } catch {
            setLogsError('Tidak dapat terhubung ke server untuk mengambil log.');
        } finally {
            setLogsLoading(false);
        }
    }, []);

    const fetchApiKeys = useCallback(async () => {
        setKeysLoading(true);
        try {
            const res = await fetch('/api/admin/api-keys');
            if (!res.ok) return;
            const data = await res.json();
            setApiKeys(Array.isArray(data) ? data : []);
        } catch {
            // failed to load keys
        } finally {
            setKeysLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchLogs();
        fetchApiKeys();
    }, [fetchLogs, fetchApiKeys]);

    useEffect(() => {
        if (!autoRefresh) return;
        const interval = setInterval(() => {
            fetchApiKeys(); // Real-time refresh API keys stats
        }, 10000);
        return () => clearInterval(interval);
    }, [autoRefresh, fetchApiKeys]);

    const handleAddKey = async () => {
        if (!newKeyName || !newKeyValue) return alert('Nama dan Key tidak boleh kosong!');
        try {
            const res = await fetch('/api/admin/api-keys', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newKeyName, key: newKeyValue })
            });
            if (res.ok) {
                setShowAddModal(false);
                setNewKeyName('');
                setNewKeyValue('');
                fetchApiKeys();
            } else {
                const err = await res.json();
                alert(err.error || 'Gagal menambahkan key');
            }
        } catch (e) {
            alert('Terjadi kesalahan jaringan');
        }
    };

    const handleToggleKey = async (id, currentStatus) => {
        try {
            const res = await fetch(`/api/admin/api-keys/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ is_active: !currentStatus })
            });
            if (res.ok) {
                fetchApiKeys();
            }
        } catch (e) {
            alert('Gagal mengubah status');
        }
    };

    const handleDeleteKey = async (id) => {
        if (!window.confirm('Yakin ingin menghapus API Key ini?')) return;
        try {
            const res = await fetch(`/api/admin/api-keys/${id}`, {
                method: 'DELETE'
            });
            if (res.ok) {
                fetchApiKeys();
            }
        } catch (e) {
            alert('Gagal menghapus key');
        }
    };

    const formatTime = (dateStr) => {
        if (!dateStr) return '—';
        return new Date(dateStr).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    };

    const getLogTypeLabel = (type) => {
        const labels = {
            generate_topic: 'Generate Topic',
            tanya_ai: 'Chat Inference',
            regenerate_subtopic: 'Regenerate Subtopic',
            active_recall: 'Active Recall',
        };
        return labels[type] ?? type;
    };

    const activeKeys = apiKeys.filter(k => k.is_active && k.is_valid && !k.is_cooling).length;
    const coolingKeys = apiKeys.filter(k => k.is_cooling).length;
    const totalKeys = apiKeys.length;
    
    // Warning if all keys are cooling or inactive, or active keys <= 1
    const showWarning = totalKeys > 0 && activeKeys <= 1;

    return (
        <div style={{ backgroundColor: '#f5f7fa', minHeight: '100vh', display: 'flex' }}>
            <AdminSidebar />

            <div className="flex-grow-1 d-flex flex-column" style={{ overflowX: 'hidden' }}>
                <div className="d-flex align-items-center justify-content-between text-white py-3 py-lg-2 px-3 px-lg-4 shadow-sm w-100" style={{ backgroundColor: '#02237D', zIndex: 10 }}>
                    <div className="d-flex align-items-center gap-2">
                        <span className="fw-semibold fs-5">AI Monitor</span>
                    </div>
                </div>

                <div className="container-fluid px-4 px-lg-5 pb-5 pt-4">
                    {showWarning && (
                        <div className="alert alert-danger d-flex align-items-center border-0 shadow-sm rounded-4 mb-4">
                            <i className="bi bi-exclamation-triangle-fill fs-3 me-3 text-danger"></i>
                            <div>
                                <strong>Peringatan!</strong> Stok API Key Gemini yang aktif dan siap digunakan sangat rendah ({activeKeys} key tersedia).
                                Silakan tambahkan API Key baru untuk menghindari gangguan layanan akibat Rate Limit.
                            </div>
                        </div>
                    )}

                    <div className="row mb-4">
                        <div className="col-12 col-xl-8 mb-4 mb-xl-0">
                            <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white h-100 position-relative overflow-hidden">
                                <div className="position-absolute" style={{ top: '-50px', right: '-50px', width: '200px', height: '200px', borderRadius: '50%', backgroundColor: '#f1f5f9', opacity: '0.4' }}></div>

                                <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center position-relative z-1 mb-4">
                                    <div>
                                        <h4 className="fw-bold mb-1" style={{ color: '#1a1e23' }}>Sistem AI Terintegrasi</h4>
                                        <p className="text-muted mb-0">Pantau performa dan penggunaan API Key secara real-time</p>
                                    </div>
                                    <div className="form-check form-switch mt-3 mt-md-0 d-flex align-items-center gap-2">
                                        <input className="form-check-input shadow-none" type="checkbox" id="autoRefreshToggle" style={{ cursor: 'pointer' }} checked={autoRefresh} onChange={() => setAutoRefresh(!autoRefresh)} />
                                        <label className="form-check-label text-muted fw-semibold" htmlFor="autoRefreshToggle" style={{ fontSize: '0.9rem' }}>Auto-refresh (10s)</label>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-12 col-xl-4">
                            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100 d-flex flex-column">
                                <h5 className="fw-bold mb-4"><i className="bi bi-key-fill me-2 text-primary"></i>Pool Status</h5>

                                <div className="d-flex flex-column gap-3 flex-grow-1">
                                    <div className="d-flex justify-content-between align-items-center p-3 rounded-3" style={{ backgroundColor: '#f1f5f9' }}>
                                        <div className="d-flex align-items-center gap-2">
                                            <div className="rounded-circle bg-primary" style={{ width: '10px', height: '10px' }}></div>
                                            <span className="fw-semibold">Total API Keys</span>
                                        </div>
                                        <h5 className="fw-bold mb-0">{totalKeys}</h5>
                                    </div>
                                    <div className="d-flex justify-content-between align-items-center p-3 rounded-3" style={{ backgroundColor: '#fff7ed' }}>
                                        <div className="d-flex align-items-center gap-2">
                                            <div className="rounded-circle bg-warning" style={{ width: '10px', height: '10px' }}></div>
                                            <span className="fw-semibold">Rate Limited / Cooldown</span>
                                        </div>
                                        <h5 className="fw-bold mb-0">{coolingKeys}</h5>
                                    </div>
                                    <div className="d-flex justify-content-between align-items-center p-3 rounded-3" style={{ backgroundColor: '#f0fdf4' }}>
                                        <div className="d-flex align-items-center gap-2">
                                            <div className="rounded-circle bg-success" style={{ width: '10px', height: '10px' }}></div>
                                            <span className="fw-semibold">Ready / Active</span>
                                        </div>
                                        <h5 className="fw-bold mb-0">{activeKeys}</h5>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* API Keys Management */}
                    <div className="card border-0 shadow-sm rounded-4 bg-white mb-4">
                        <div className="card-header bg-white border-0 py-4 px-4 d-flex justify-content-between align-items-center">
                            <h5 className="fw-bold mb-0">Manajemen API Key Gemini</h5>
                            <div>
                                <button className="btn btn-sm btn-outline-secondary rounded-pill px-3 me-2" onClick={fetchApiKeys} title="Refresh Keys">
                                    <i className="bi bi-arrow-clockwise me-1"></i> Refresh
                                </button>
                                <button className="btn btn-sm text-white rounded-pill px-3" style={{backgroundColor: '#02237D'}} onClick={() => setShowAddModal(true)}>
                                    <i className="bi bi-plus-lg me-1"></i> Tambah Key
                                </button>
                            </div>
                        </div>
                        <div className="card-body p-0">
                            {keysLoading ? (
                                <div className="text-center py-5 text-muted">
                                    <div className="spinner-border spinner-border-sm me-2" role="status"></div>
                                    Memuat API Keys...
                                </div>
                            ) : (
                                <div className="table-responsive">
                                    <table className="table table-hover align-middle mb-0">
                                        <thead className="bg-light text-muted" style={{ fontSize: '0.85rem' }}>
                                            <tr>
                                                <th className="px-4 py-3 border-0 rounded-start">NAMA</th>
                                                <th className="px-4 py-3 border-0">KEY</th>
                                                <th className="px-4 py-3 border-0">STATUS</th>
                                                <th className="px-4 py-3 border-0">LIMIT (REALTIME)</th>
                                                <th className="px-4 py-3 border-0">TOTAL (SEPANJANG WAKTU)</th>
                                                <th className="px-4 py-3 border-0 text-end rounded-end">AKSI</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {apiKeys.length > 0 ? apiKeys.map((key) => {
                                                const rpmLimit = 5;
                                                const tpmLimit = 250000;
                                                const rpdLimit = 20;
                                                
                                                return (
                                                <tr key={key.ID} style={{ borderBottom: '1px solid #f3f4f6', backgroundColor: key.is_current_key ? '#f0fdf4' : 'transparent' }}>
                                                    <td className="px-4 py-3 fw-semibold text-dark">
                                                        {key.name}
                                                        {key.is_current_key && <span className="ms-2 badge bg-success" style={{fontSize: '0.7rem'}}>DIGUNAKAN SEKARANG</span>}
                                                    </td>
                                                    <td className="px-4 py-3 font-monospace text-secondary" style={{fontSize: '0.85rem'}}>{key.key}</td>
                                                    <td className="px-4 py-3">
                                                        <span className={`badge rounded-pill px-3 py-1 ${
                                                            key.status_str === 'Aktif' ? 'bg-success bg-opacity-10 text-success' : 
                                                            key.status_str === 'Rate Limited' ? 'bg-warning bg-opacity-10 text-warning' : 
                                                            key.status_str === 'Invalid' ? 'bg-danger bg-opacity-10 text-danger' : 
                                                            'bg-secondary bg-opacity-10 text-secondary'
                                                        }`}>
                                                            {key.status_str}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="small text-muted mb-1">RPM: <strong className={key.usage_rpm >= rpmLimit ? 'text-danger' : 'text-dark'}>{key.usage_rpm}</strong> / {rpmLimit}</div>
                                                        <div className="small text-muted mb-1">TPM: <strong className={key.usage_tpm >= tpmLimit ? 'text-danger' : 'text-dark'}>{key.usage_tpm.toLocaleString()}</strong> / {tpmLimit.toLocaleString()}</div>
                                                        <div className="small text-muted mb-0">RPD: <strong className={key.usage_rpd >= rpdLimit ? 'text-danger' : 'text-dark'}>{key.usage_rpd}</strong> / {rpdLimit}</div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="small text-muted fw-semibold">Req: <span className="text-dark">{key.total_requests.toLocaleString()}</span></div>
                                                        <div className="small text-muted fw-semibold mt-1">Tokens: <span className="text-dark">{key.total_tokens.toLocaleString()}</span></div>
                                                    </td>
                                                    <td className="px-4 py-3 text-end">
                                                        <button 
                                                            onClick={() => handleToggleKey(key.ID, key.is_active)}
                                                            className={`btn btn-sm rounded-pill me-2 ${key.is_active ? 'btn-outline-warning' : 'btn-outline-success'}`}
                                                            title={key.is_active ? "Nonaktifkan" : "Aktifkan"}
                                                        >
                                                            {key.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                                        </button>
                                                        <button 
                                                            onClick={() => handleDeleteKey(key.ID)}
                                                            className="btn btn-sm btn-outline-danger rounded-pill"
                                                            title="Hapus Key"
                                                        >
                                                            <i className="bi bi-trash"></i>
                                                        </button>
                                                    </td>
                                                </tr>
                                            )}) : (
                                                <tr>
                                                    <td colSpan="5" className="text-center py-5 text-muted">
                                                        <i className="bi bi-key fs-2 mb-2 d-block"></i>
                                                        Belum ada API Key yang didaftarkan.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Logs Table */}
                    <div className="card border-0 shadow-sm rounded-4 bg-white">
                        <div className="card-header bg-white border-0 py-4 px-4 d-flex justify-content-between align-items-center">
                            <h5 className="fw-bold mb-0">Log Aktivitas AI Terakhir</h5>
                            <button className="btn btn-sm btn-outline-secondary rounded-pill px-3" onClick={fetchLogs} title="Refresh Log">
                                <i className="bi bi-arrow-clockwise me-1"></i> Refresh
                            </button>
                        </div>
                        <div className="card-body p-0">
                            {logsError && (
                                <div className="alert alert-warning mx-4 my-3" style={{ fontSize: '0.85rem' }}>
                                    <i className="bi bi-exclamation-triangle me-1"></i> {logsError}
                                </div>
                            )}
                            {logsLoading ? (
                                <div className="text-center py-5 text-muted">
                                    <div className="spinner-border spinner-border-sm me-2" role="status"></div>
                                    Memuat log aktivitas...
                                </div>
                            ) : (
                                <div className="table-responsive" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                                    <table className="table table-hover align-middle mb-0">
                                        <thead className="bg-light text-muted" style={{ fontSize: '0.85rem' }}>
                                            <tr>
                                                <th className="px-4 py-3 border-0 position-sticky top-0 bg-light" style={{ zIndex: 1 }}>ID REQUEST</th>
                                                <th className="px-4 py-3 border-0 position-sticky top-0 bg-light" style={{ zIndex: 1 }}>TIPE LAYANAN</th>
                                                <th className="px-4 py-3 border-0 position-sticky top-0 bg-light" style={{ zIndex: 1 }}>USER / APLIKASI</th>
                                                <th className="px-4 py-3 border-0 position-sticky top-0 bg-light" style={{ zIndex: 1 }}>WAKTU</th>
                                                <th className="px-4 py-3 border-0 text-end position-sticky top-0 bg-light" style={{ zIndex: 1 }}>STATUS</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {logs.length > 0 ? logs.map((log) => (
                                                <tr key={log.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                                    <td className="px-4 py-3 text-secondary" style={{ fontSize: '0.9rem' }}>#{log.id}</td>
                                                    <td className="px-4 py-3 fw-semibold text-dark">{getLogTypeLabel(log.type)}</td>
                                                    <td className="px-4 py-3 text-secondary">{log.user_email || 'System'}</td>
                                                    <td className="px-4 py-3 text-secondary">
                                                        <i className="bi bi-clock me-1"></i> {formatTime(log.created_at)}
                                                    </td>
                                                    <td className="px-4 py-3 text-end">
                                                        <span className={`badge rounded-pill px-3 py-1 ${log.status === 'completed' ? 'bg-success bg-opacity-10 text-success' : log.status === 'pending' ? 'bg-warning bg-opacity-10 text-warning' : 'bg-danger bg-opacity-10 text-danger'}`}>
                                                            {log.status === 'completed' ? <><i className="bi bi-check-circle me-1"></i>Selesai</> : log.status === 'pending' ? <><i className="bi bi-hourglass me-1"></i>Pending</> : <><i className="bi bi-x-circle me-1"></i>{log.status}</>}
                                                        </span>
                                                    </td>
                                                </tr>
                                            )) : (
                                                <tr>
                                                    <td colSpan="5" className="text-center py-5 text-muted">
                                                        <i className="bi bi-inbox fs-2 mb-2 d-block"></i>
                                                        Belum ada log aktivitas AI.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>

                </div>
            </div>

            {/* Add API Key Modal */}
            {showAddModal && (
                <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }} tabIndex="-1">
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow-lg rounded-4">
                            <div className="modal-header border-bottom-0 pb-0">
                                <h5 className="modal-title fw-bold">Tambah API Key Gemini</h5>
                                <button type="button" className="btn-close shadow-none" onClick={() => setShowAddModal(false)}></button>
                            </div>
                            <div className="modal-body p-4">
                                <div className="mb-3">
                                    <label className="form-label fw-semibold text-secondary small">Nama Pengenal / Keterangan</label>
                                    <input 
                                        type="text" 
                                        className="form-control" 
                                        placeholder="Contoh: Akun Google Utama" 
                                        value={newKeyName}
                                        onChange={(e) => setNewKeyName(e.target.value)}
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold text-secondary small">Gemini API Key</label>
                                    <input 
                                        type="text" 
                                        className="form-control" 
                                        placeholder="AIzaSy..." 
                                        value={newKeyValue}
                                        onChange={(e) => setNewKeyValue(e.target.value)}
                                    />
                                    <div className="form-text mt-2" style={{fontSize: '0.8rem'}}>
                                        Key yang ditambahkan akan otomatis dimasukkan ke pool dan digunakan secara rotasi untuk menangani Rate Limits.
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer border-top-0 pt-0">
                                <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setShowAddModal(false)}>Batal</button>
                                <button type="button" className="btn text-white rounded-pill px-4 fw-bold" style={{backgroundColor: '#02237D'}} onClick={handleAddKey}>Simpan Key</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
