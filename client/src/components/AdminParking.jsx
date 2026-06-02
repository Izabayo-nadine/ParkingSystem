import { useState, useEffect } from 'react';
import parkingService from '../services/parkingService';
import { Plus, MapPin, DollarSign, LayoutGrid, BarChart3, Settings } from 'lucide-react';
import Reports from './Reports';


const AdminParking = () => {
    const [activeTab, setActiveTab] = useState('manage'); // 'manage' or 'reports'
    const [parkings, setParkings] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        code: '',
        name: '',
        location: '',
        totalSpaces: '',
        feePerHour: ''
    });
    
    const [loading, setLoading] = useState(false);
    const [fetchError, setFetchError] = useState(null);
    const [submitStatus, setSubmitStatus] = useState({ type: '', message: '' });

    useEffect(() => {
        fetchParkings();
    }, []);

    const fetchParkings = async () => {
        setLoading(true);
        setFetchError(null);
        try {
            const data = await parkingService.getAllParkings();
            const list = data.parkings || (Array.isArray(data) ? data : []);
            setParkings(list);
        } catch (err) {
            setFetchError(err.response?.data?.message || 'Failed to connect to Parking Service');
            console.error('Failed to fetch parkings:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setSubmitStatus({ type: '', message: '' });
        try {
            await parkingService.registerParking({
                ...formData,
                totalSpaces: Number(formData.totalSpaces),
                feePerHour: Number(formData.feePerHour)
            });
            setSubmitStatus({ type: 'success', message: 'Parking site registered successfully!' });
            setShowForm(false);
            setFormData({ code: '', name: '', location: '', totalSpaces: '', feePerHour: '' });
            fetchParkings();
        } catch (err) {
            setSubmitStatus({ type: 'error', message: err.response?.data?.message || 'Failed to register parking' });
            console.error('Failed to register parking:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '20px' }}>
            <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', padding: '4px', borderRadius: '12px', width: 'fit-content', marginBottom: '32px' }}>
                <button 
                    className="btn" 
                    onClick={() => setActiveTab('manage')}
                    style={{ 
                        background: activeTab === 'manage' ? 'var(--primary)' : 'transparent',
                        color: activeTab === 'manage' ? 'white' : 'var(--text-secondary)',
                        gap: '8px'
                    }}
                >
                    <Settings size={18} />
                    Manage Sites
                </button>
                <button 
                    className="btn" 
                    onClick={() => setActiveTab('reports')}
                    style={{ 
                        background: activeTab === 'reports' ? 'var(--primary)' : 'transparent',
                        color: activeTab === 'reports' ? 'white' : 'var(--text-secondary)',
                        gap: '8px'
                    }}
                >
                    <BarChart3 size={18} />
                    Analytics
                </button>
            </div>

            {activeTab === 'manage' ? (
                <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                        <h2 style={{ fontSize: '1.75rem' }}>Parking Sites</h2>
                        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)} style={{ gap: '8px' }}>
                            <Plus size={20} />
                            {showForm ? 'Cancel' : 'Register Site'}
                        </button>
                    </div>

                    {showForm && (
                        <div className="glass-card" style={{ padding: '32px', marginBottom: '40px' }}>
                            <h3 style={{ marginBottom: '24px' }}>Register New Parking Area</h3>
                            <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                                <div className="input-group">
                                    <label>Parking Code</label>
                                    <input 
                                        type="text" 
                                        placeholder="e.g. PKG-01" 
                                        value={formData.code} 
                                        onChange={(e) => setFormData({...formData, code: e.target.value})} 
                                        required 
                                    />
                                </div>
                                <div className="input-group">
                                    <label>Parking Name</label>
                                    <input 
                                        type="text" 
                                        placeholder="Downtown Plaza" 
                                        value={formData.name} 
                                        onChange={(e) => setFormData({...formData, name: e.target.value})} 
                                        required 
                                    />
                                </div>
                                <div className="input-group">
                                    <label>Location</label>
                                    <div style={{ position: 'relative' }}>
                                        <MapPin size={18} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-secondary)' }} />
                                        <input 
                                            type="text" 
                                            placeholder="Kigali, Rwanda" 
                                            value={formData.location} 
                                            onChange={(e) => setFormData({...formData, location: e.target.value})} 
                                            required 
                                            style={{ paddingLeft: '40px' }}
                                        />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label>Total Spaces</label>
                                    <div style={{ position: 'relative' }}>
                                        <LayoutGrid size={18} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-secondary)' }} />
                                        <input 
                                            type="number" 
                                            placeholder="50" 
                                            value={formData.totalSpaces} 
                                            onChange={(e) => setFormData({...formData, totalSpaces: e.target.value})} 
                                            required 
                                            style={{ paddingLeft: '40px' }}
                                        />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label>Fee Per Hour (RWF)</label>
                                    <div style={{ position: 'relative' }}>
                                        <DollarSign size={18} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-secondary)' }} />
                                        <input 
                                            type="number" 
                                            placeholder="1000" 
                                            value={formData.feePerHour} 
                                            onChange={(e) => setFormData({...formData, feePerHour: e.target.value})} 
                                            required 
                                            style={{ paddingLeft: '40px' }}
                                        />
                                    </div>
                                </div>
                                <div style={{ gridColumn: 'span 2' }}>
                                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                                        {loading ? 'Registering...' : 'Complete Registration'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {submitStatus.message && (
                        <div style={{ 
                            padding: '16px', 
                            borderRadius: '8px', 
                            marginBottom: '24px',
                            background: submitStatus.type === 'success' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                            color: submitStatus.type === 'success' ? 'var(--success)' : 'var(--error)',
                            border: `1px solid ${submitStatus.type === 'success' ? 'var(--success)' : 'var(--error)'}`
                        }}>
                            {submitStatus.message}
                        </div>
                    )}

                    {loading && !parkings.length ? (
                        <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>Loading parking sites...</div>
                    ) : fetchError ? (
                        <div style={{ textAlign: 'center', padding: '48px', color: 'var(--error)', background: 'rgba(239, 68, 68, 0.05)', borderRadius: '12px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                            <p style={{ fontWeight: '600', marginBottom: '8px' }}>Error Loading Sites</p>
                            <p style={{ fontSize: '0.875rem' }}>{fetchError}</p>
                            <button className="btn" onClick={fetchParkings} style={{ marginTop: '16px', fontSize: '0.875rem' }}>Try Again</button>
                        </div>
                    ) : parkings.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '80px 48px', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '2px dashed var(--glass-border)' }}>
                            <LayoutGrid size={48} style={{ color: 'var(--text-secondary)', marginBottom: '16px', opacity: 0.5 }} />
                            <h3 style={{ color: 'var(--text-secondary)', marginBottom: '8px' }}>No Parking Sites Found</h3>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Get started by registering your first parking location.</p>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
                            {parkings.map((p) => (
                                <div key={p.code} className="glass-card" style={{ padding: '24px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                                        <div>
                                            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--primary)', background: 'rgba(99, 102, 241, 0.1)', padding: '4px 8px', borderRadius: '4px', marginBottom: '8px', display: 'inline-block' }}>
                                                {p.code}
                                            </span>
                                            <h3 style={{ fontSize: '1.25rem' }}>{p.name}</h3>
                                        </div>
                                    </div>
                                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '20px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                                            <MapPin size={16} />
                                            {p.location}
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <DollarSign size={16} />
                                            {p.feePerHour} RWF / hour
                                        </div>
                                    </div>
                                    <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <span style={{ display: 'block', fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                                                {p.availableSpaces ?? 0} / {p.totalSpaces}
                                            </span>
                                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Available Spaces</span>
                                        </div>
                                        <div style={{ 
                                            width: '48px', 
                                            height: '48px', 
                                            borderRadius: '50%', 
                                            border: '4px solid var(--glass-border)',
                                            borderTopColor: 'var(--primary)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '0.75rem',
                                            fontWeight: '700'
                                        }}>
                                            {p.totalSpaces > 0 ? Math.round(((p.availableSpaces ?? 0) / p.totalSpaces) * 100) : 0}%
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            ) : (
                <Reports />
            )}
        </div>
    );
};

export default AdminParking;
