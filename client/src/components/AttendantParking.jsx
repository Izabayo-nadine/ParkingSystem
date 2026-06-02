import { useState, useEffect } from 'react';
import parkingService from '../services/parkingService';
import { MapPin, DollarSign, Search, CarFront, ArrowRightLeft } from 'lucide-react';
import CarOperations from './CarOperations';

const AttendantParking = () => {
    const [parkings, setParkings] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [operation, setOperation] = useState({ isOpen: false, type: 'entry', parkingCode: '' });
    const [loading, setLoading] = useState(false);
    const [fetchError, setFetchError] = useState(null);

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

    const handleOperation = (type, parkingCode) => {
        setOperation({ isOpen: true, type, parkingCode });
    };

    const filteredParkings = parkings.filter(p => 
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        p.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.code.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div style={{ padding: '20px' }}>
            <div style={{ marginBottom: '32px' }}>
                <h2 style={{ fontSize: '1.75rem', marginBottom: '8px' }}>Parking Operations</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Register vehicle arrivals and departures</p>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div className="input-group" style={{ maxWidth: '400px', marginBottom: 0 }}>
                        <div style={{ position: 'relative' }}>
                            <Search size={18} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-secondary)' }} />
                            <input 
                                type="text" 
                                placeholder="Search by name, code or location..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{ paddingLeft: '40px' }}
                            />
                        </div>
                    </div>
                    <button className="btn" onClick={() => handleOperation('exit', '')} style={{ background: 'rgba(168, 85, 247, 0.1)', color: 'var(--accent)', gap: '8px' }}>
                        <ArrowRightLeft size={20} />
                        Quick Exit (Any Parking)
                    </button>
                </div>
            </div>

            {loading && !parkings.length ? (
                <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>Loading parking sites...</div>
            ) : fetchError ? (
                <div style={{ textAlign: 'center', padding: '48px', color: 'var(--error)', background: 'rgba(239, 68, 68, 0.05)', borderRadius: '12px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                    <p style={{ fontWeight: '600', marginBottom: '8px' }}>Error Loading Sites</p>
                    <p style={{ fontSize: '0.875rem' }}>{fetchError}</p>
                    <button className="btn" onClick={fetchParkings} style={{ marginTop: '16px', fontSize: '0.875rem' }}>Try Again</button>
                </div>
            ) : filteredParkings.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '80px 48px', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '2px dashed var(--glass-border)' }}>
                    <CarFront size={48} style={{ color: 'var(--text-secondary)', marginBottom: '16px', opacity: 0.5 }} />
                    <h3 style={{ color: 'var(--text-secondary)', marginBottom: '8px' }}>No Parking Sites Found</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>There are no active parking sites available for management.</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '24px' }}>
                    {filteredParkings.map((p) => (
                        <div key={p.code} className="glass-card" style={{ padding: '24px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                                <div>
                                    <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--primary)', background: 'rgba(99, 102, 241, 0.1)', padding: '4px 8px', borderRadius: '4px', marginBottom: '8px', display: 'inline-block' }}>
                                        {p.code}
                                    </span>
                                    <h3 style={{ fontSize: '1.25rem' }}>{p.name}</h3>
                                </div>
                                <div style={{ 
                                    background: (p.availableSpaces ?? 0) > 0 ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                    color: (p.availableSpaces ?? 0) > 0 ? 'var(--success)' : 'var(--error)',
                                    padding: '4px 8px',
                                    borderRadius: '4px',
                                    fontSize: '0.75rem',
                                    fontWeight: '700'
                                }}>
                                    {(p.availableSpaces ?? 0) > 0 ? 'AVAILABLE' : 'FULL'}
                                </div>
                            </div>
                            
                            <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '16px', borderRadius: '12px', textAlign: 'center', marginBottom: '24px' }}>
                                <span style={{ display: 'block', fontSize: '2rem', fontWeight: '700', color: (p.availableSpaces ?? 0) > 0 ? 'var(--text-primary)' : 'var(--error)' }}>
                                    {p.availableSpaces ?? 0}
                                </span>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                                    Vacant Spaces Left
                                </span>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <button 
                                    className="btn btn-primary" 
                                    style={{ gap: '8px' }} 
                                    disabled={(p.availableSpaces ?? 0) <= 0}
                                    onClick={() => handleOperation('entry', p.code)}
                                >
                                    <CarFront size={18} />
                                    Registered Entry
                                </button>
                                <button 
                                    className="btn" 
                                    style={{ background: 'rgba(168, 85, 247, 0.1)', color: 'var(--accent)', gap: '8px' }}
                                    onClick={() => handleOperation('exit', p.code)}
                                >
                                    <ArrowRightLeft size={18} />
                                    Outgoing
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <CarOperations 
                isOpen={operation.isOpen} 
                type={operation.type} 
                parkingCode={operation.parkingCode} 
                onClose={() => setOperation({ ...operation, isOpen: false })}
                onComplete={fetchParkings}
            />
        </div>
    );
};

export default AttendantParking;
