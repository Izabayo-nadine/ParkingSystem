import { useState } from 'react';
import { X, CheckCircle, Ticket, Receipt, CarFront } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CarOperations = ({ isOpen, onClose, type, parkingCode, onComplete }) => {
    const [plateNumber, setPlateNumber] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            // Lazy import to avoid circular dependencies if any
            const transactionService = (await import('../services/transactionService')).default;
            
            let data;
            if (type === 'entry') {
                data = await transactionService.registerEntry({ plateNumber, parkingCode });
            } else {
                data = await transactionService.registerExit({ plateNumber });
            }
            setResult(data);
            if (onComplete) onComplete();
        } catch (err) {
            setError(err.response?.data?.message || 'Operation failed');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
            <AnimatePresence>
                <motion.div 
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    className="glass-card" 
                    style={{ width: '100%', maxWidth: '500px', overflow: 'hidden' }}
                >
                    <div style={{ padding: '24px', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3 style={{ textTransform: 'capitalize' }}>Car {type}</h3>
                        <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                            <X size={24} />
                        </button>
                    </div>

                    <div style={{ padding: '32px' }}>
                        {!result ? (
                            <form onSubmit={handleSubmit}>
                                <div className="input-group">
                                    <label>Vehicle Plate Number</label>
                                    <div style={{ position: 'relative' }}>
                                        <CarFront size={18} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-secondary)' }} />
                                        <input 
                                            type="text" 
                                            placeholder="RAB 123 A" 
                                            value={plateNumber}
                                            onChange={(e) => setPlateNumber(e.target.value)}
                                            required
                                            style={{ paddingLeft: '40px' }}
                                            autoFocus
                                        />
                                    </div>
                                </div>
                                {error && <p style={{ color: 'var(--error)', fontSize: '0.875rem', marginBottom: '16px' }}>{error}</p>}
                                <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                                    {loading ? 'Processing...' : `Confirm ${type}`}
                                </button>
                            </form>
                        ) : (
                            <div style={{ textAlign: 'center' }}>
                                <CheckCircle size={64} color="var(--success)" style={{ marginBottom: '24px' }} />
                                <h2 style={{ marginBottom: '8px' }}>Success!</h2>
                                <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>{result.message}</p>

                                {type === 'entry' ? (
                                    <div style={{ background: 'rgba(255,255,255,0.05)', padding: '24px', borderRadius: '16px', border: '1px dashed var(--glass-border)', textAlign: 'left' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', color: 'var(--primary)' }}>
                                            <Ticket size={20} />
                                            <span style={{ fontWeight: '700', fontSize: '0.75rem', letterSpacing: '0.1em' }}>PARKING TICKET</span>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '0.875rem' }}>
                                            <div>
                                                <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>PLATE NUMBER</div>
                                                <div style={{ fontWeight: '600' }}>{result.ticket.plateNumber}</div>
                                            </div>
                                            <div>
                                                <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>PARKING CODE</div>
                                                <div style={{ fontWeight: '600' }}>{result.ticket.parkingCode}</div>
                                            </div>
                                            <div style={{ gridColumn: 'span 2' }}>
                                                <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>ENTRY TIME</div>
                                                <div style={{ fontWeight: '600' }}>{new Date(result.ticket.entryTime).toLocaleString()}</div>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div style={{ background: 'white', color: '#1e293b', padding: '32px', borderRadius: '4px', textAlign: 'left', position: 'relative', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
                                        <div style={{ borderBottom: '2px solid #e2e8f0', paddingBottom: '16px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Receipt size={24} color="var(--primary)" />
                                            <span style={{ fontWeight: '800', fontSize: '1.25rem' }}>BILLING</span>
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.875rem' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <span style={{ color: '#64748b' }}>Plate Number</span>
                                                <span style={{ fontWeight: '700' }}>{result.bill.plateNumber}</span>
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <span style={{ color: '#64748b' }}>Duration</span>
                                                <span style={{ fontWeight: '700' }}>{result.bill.durationHours} Hour(s)</span>
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <span style={{ color: '#64748b' }}>Rate</span>
                                                <span style={{ fontWeight: '700' }}>{result.bill.feePerHour} RWF/hr</span>
                                            </div>
                                            <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '2px dashed #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <span style={{ fontWeight: '800' }}>TOTAL AMOUNT</span>
                                                <span style={{ fontWeight: '900', fontSize: '1.5rem', color: 'var(--primary)' }}>{result.bill.totalAmount} RWF</span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <button onClick={onClose} className="btn btn-primary" style={{ width: '100%', marginTop: '32px' }}>
                                    Done
                                </button>
                            </div>
                        )}
                    </div>
                </motion.div>
            </AnimatePresence>
        </div>
    );
};

export default CarOperations;
