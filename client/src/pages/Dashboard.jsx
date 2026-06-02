import { useAuth } from '../context/AuthContext';
import { LogOut, User, ShieldCheck, LayoutDashboard, CarFront } from 'lucide-react';
import AdminParking from '../components/AdminParking';
import AttendantParking from '../components/AttendantParking';

const Dashboard = () => {
    const { user, logout } = useAuth();

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-gradient)' }}>
            <nav className="glass-card" style={{ padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 20px 40px', borderRadius: '0 0 16px 16px', borderTop: 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ background: 'var(--primary)', padding: '8px', borderRadius: '8px' }}>
                        <ShieldCheck color="white" size={24} />
                    </div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>XWZ Parking</h2>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: '0.875rem', fontWeight: '600' }}>{user?.firstName} {user?.lastName}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{user?.role}</div>
                        </div>
                        <div style={{ background: 'rgba(255, 255, 255, 0.1)', p: '8px', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <User size={20} />
                        </div>
                    </div>
                    <button onClick={logout} className="btn" style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--error)', gap: '8px', padding: '8px 16px' }}>
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>
            </nav>

            <main className="container">
                {user?.role === 'admin' ? <AdminParking /> : <AttendantParking />}
            </main>
        </div>
    );
};

export default Dashboard;
