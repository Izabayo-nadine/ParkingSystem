import { useState, useEffect } from 'react';
import reportingService from '../services/reportingService';
import { Calendar, Download, ChevronLeft, ChevronRight, Filter, FileSpreadsheet, Mail } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, ComposedChart } from 'recharts';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const Reports = () => {
    const [type, setType] = useState('entries'); // 'entries' or 'exits'
    const [startDate, setStartDate] = useState(new Date(new Date().setDate(new Date().getDate() - 7)).toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
    const [data, setData] = useState({ transactions: [], pagination: {} });
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(1);
    const [emailStatus, setEmailStatus] = useState({ type: '', message: '' });
    const [isSendingEmail, setIsSendingEmail] = useState(false);

    useEffect(() => {
        fetchReports();
    }, [type, startDate, endDate, page]);

    const fetchReports = async () => {
        setLoading(true);
        try {
            let res;
            if (type === 'entries') {
                res = await reportingService.getEntryReports(startDate, endDate, page);
            } else {
                res = await reportingService.getExitReports(startDate, endDate, page);
            }
            setData(res);
        } catch (err) {
            console.error('Failed to fetch reports:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleExportCSV = () => {
        if (!data.transactions.length) return;

        let csvContent = "data:text/csv;charset=utf-8,";
        
        // Headers
        const headers = ["Plate Number", "Parking Code", "Entry Date", "Exit Date", "Amount (RWF)", "Status"];
        csvContent += headers.join(",") + "\r\n";

        // Rows
        data.transactions.forEach(t => {
            const formatDate = (date) => {
                if (!date) return '-';
                const d = new Date(date);
                return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
            };

            const entry = formatDate(t.entryTime);
            const exit = formatDate(t.exitTime);
            const row = [`"${t.plateNumber}"`, `"${t.parkingCode}"`, `"${entry}"`, `"${exit}"`, t.amountCharged || 0, `"${t.status}"`];
            csvContent += row.join(",") + "\r\n";
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `parking_report_${startDate}_to_${endDate}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleEmailReport = async () => {
        setIsSendingEmail(true);
        setEmailStatus({ type: '', message: '' });
        try {
            await reportingService.emailReport(startDate, endDate, type);
            setEmailStatus({ type: 'success', message: 'Report sent to admin successfully!' });
            setTimeout(() => setEmailStatus({ type: '', message: '' }), 5000);
        } catch (error) {
            setEmailStatus({ type: 'error', message: "Failed to send email: " + (error.response?.data?.message || error.message) });
        } finally {
            setIsSendingEmail(false);
        }
    };

    const handleExportPDF = () => {
        if (!data.transactions.length) return;

        const doc = new jsPDF();
        const tableColumn = ["Plate Number", "Parking Code", "Entry Time", "Exit Time", "Amount (RWF)", "Status"];
        const tableRows = [];

        data.transactions.forEach(t => {
            const rowData = [
                t.plateNumber,
                t.parkingCode,
                new Date(t.entryTime).toLocaleString(),
                t.exitTime ? new Date(t.exitTime).toLocaleString() : '-',
                `${t.amountCharged || 0} RWF`,
                t.status
            ];
            tableRows.push(rowData);
        });

        doc.setFontSize(18);
        doc.text(`Parking Report (${type.toUpperCase()})`, 14, 22);
        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text(`Period: ${startDate} to ${endDate}`, 14, 30);
        doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 36);

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 45,
            theme: 'grid',
            headStyles: { fillColor: [99, 102, 241], fontSize: 10, cellPadding: 4 },
            bodyStyles: { fontSize: 9, cellPadding: 3 },
            alternateRowStyles: { fillColor: [248, 250, 252] }
        });

        doc.save(`parking_report_${startDate}_to_${endDate}.pdf`);
    };

    const getChartData = () => {
        const grouped = {};
        data.transactions.forEach(t => {
            const dateObj = new Date(type === 'entries' ? t.entryTime : (t.exitTime || t.entryTime));
            const dateStr = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
            if (!grouped[dateStr]) {
                grouped[dateStr] = { date: dateStr, count: 0, revenue: 0 };
            }
            grouped[dateStr].count += 1;
            if (t.amountCharged) {
                grouped[dateStr].revenue += t.amountCharged;
            }
        });
        return Object.values(grouped);
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= data.pagination.pages) {
            setPage(newPage);
        }
    };

    return (
        <div className="glass-card" style={{ padding: '32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                <div>
                    <h2 style={{ fontSize: '1.75rem', marginBottom: '8px' }}>Analytics & Reports</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Monitor parking occupancy and revenue</p>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <button className="btn" disabled={isSendingEmail} style={{ background: 'rgba(255,255,255,0.05)', gap: '8px' }} onClick={handleEmailReport}>
                        <Mail size={18} />
                        {isSendingEmail ? 'Sending...' : 'Email Admin'}
                    </button>
                    <button className="btn" style={{ background: 'rgba(255,255,255,0.05)', gap: '8px' }} onClick={handleExportCSV}>
                        <FileSpreadsheet size={18} />
                        Export CSV
                    </button>
                    <button className="btn" style={{ background: 'rgba(255,255,255,0.05)', gap: '8px' }} onClick={handleExportPDF}>
                        <Download size={18} />
                        Export PDF
                    </button>
                </div>
            </div>

            {emailStatus.message && (
                <div style={{ 
                    padding: '12px 16px', 
                    borderRadius: '8px', 
                    marginBottom: '24px',
                    background: emailStatus.type === 'success' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    color: emailStatus.type === 'success' ? 'var(--success)' : 'var(--error)',
                    border: `1px solid ${emailStatus.type === 'success' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
                    fontSize: '0.875rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    {emailStatus.message}
                </div>
            )}

            <div style={{ display: 'flex', gap: '24px', marginBottom: '32px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', padding: '4px', borderRadius: '12px' }}>
                    <button 
                        className="btn" 
                        onClick={() => { setType('entries'); setPage(1); }}
                        style={{ 
                            background: type === 'entries' ? 'var(--primary)' : 'transparent',
                            color: type === 'entries' ? 'white' : 'var(--text-secondary)',
                            padding: '8px 20px'
                        }}
                    >
                        Entry Logs
                    </button>
                    <button 
                        className="btn" 
                        onClick={() => { setType('exits'); setPage(1); }}
                        style={{ 
                            background: type === 'exits' ? 'var(--primary)' : 'transparent',
                            color: type === 'exits' ? 'white' : 'var(--text-secondary)',
                            padding: '8px 20px'
                        }}
                    >
                        Exit Logs
                    </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ position: 'relative' }}>
                        <Calendar size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-secondary)' }} />
                        <input 
                            type="date" 
                            value={startDate} 
                            onChange={(e) => setStartDate(e.target.value)} 
                            style={{ padding: '8px 12px 8px 36px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'white' }} 
                        />
                    </div>
                    <span style={{ color: 'var(--text-secondary)' }}>to</span>
                    <div style={{ position: 'relative' }}>
                        <Calendar size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-secondary)' }} />
                        <input 
                            type="date" 
                            value={endDate} 
                            onChange={(e) => setEndDate(e.target.value)} 
                            style={{ padding: '8px 12px 8px 36px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'white' }} 
                        />
                    </div>
                </div>
            </div>

            {!loading && data.transactions.length > 0 && (
                <div style={{ width: '100%', height: 350, marginBottom: '40px', background: 'rgba(255,255,255,0.02)', padding: '24px', borderRadius: '16px', border: '1px solid var(--glass-border)', boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={getChartData()} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.8}/>
                                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.1}/>
                                </linearGradient>
                                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                            <XAxis 
                                dataKey="date" 
                                stroke="var(--text-secondary)" 
                                tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} 
                                axisLine={false} 
                                tickLine={false} 
                                dy={10}
                            />
                            <YAxis 
                                yAxisId="left" 
                                stroke="var(--text-secondary)" 
                                tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} 
                                axisLine={false} 
                                tickLine={false} 
                            />
                            {type === 'exits' && (
                                <YAxis 
                                    yAxisId="right" 
                                    orientation="right" 
                                    stroke="var(--primary)" 
                                    tick={{ fill: 'var(--primary)', fontSize: 12 }} 
                                    axisLine={false} 
                                    tickLine={false} 
                                />
                            )}
                            <Tooltip 
                                contentStyle={{ 
                                    background: 'rgba(15, 23, 42, 0.9)', 
                                    border: '1px solid var(--glass-border)', 
                                    borderRadius: '12px',
                                    backdropFilter: 'blur(8px)',
                                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)'
                                }}
                                itemStyle={{ fontSize: '0.875rem' }}
                            />
                            <Bar 
                                yAxisId="left" 
                                dataKey="count" 
                                name="Total Cars" 
                                fill="url(#colorCount)" 
                                radius={[6, 6, 0, 0]} 
                                barSize={40}
                            />
                            {type === 'exits' && (
                                <Area 
                                    yAxisId="right" 
                                    type="monotone" 
                                    dataKey="revenue" 
                                    name="Revenue (RWF)" 
                                    fill="url(#colorRevenue)" 
                                    stroke="#10b981" 
                                    strokeWidth={3}
                                />
                            )}
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            )}

            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', borderBottom: '1px solid var(--glass-border)' }}>
                            <th style={{ padding: '16px' }}>PLATE NUMBER</th>
                            <th style={{ padding: '16px' }}>PARKING CODE</th>
                            <th style={{ padding: '16px' }}>ENTRY DATE/TIME</th>
                            {type === 'exits' && <th style={{ padding: '16px' }}>EXIT DATE/TIME</th>}
                            {type === 'exits' && <th style={{ padding: '16px' }}>AMOUNT (RWF)</th>}
                            <th style={{ padding: '16px' }}>STATUS</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="6" style={{ textAlign: 'center', padding: '40px' }}>Loading reports...</td></tr>
                        ) : data.transactions.length === 0 ? (
                            <tr><td colSpan="6" style={{ textAlign: 'center', padding: '40px' }}>No records found for this period.</td></tr>
                        ) : data.transactions.map((t) => (
                            <tr key={t._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)', fontSize: '0.9375rem' }}>
                                <td style={{ padding: '16px', fontWeight: '600' }}>{t.plateNumber}</td>
                                <td style={{ padding: '16px' }}>{t.parkingCode}</td>
                                <td style={{ padding: '16px' }}>{new Date(t.entryTime).toLocaleString()}</td>
                                {type === 'exits' && <td style={{ padding: '16px' }}>{t.exitTime ? new Date(t.exitTime).toLocaleString() : '-'}</td>}
                                {type === 'exits' && <td style={{ padding: '16px', fontWeight: '700', color: 'var(--primary)' }}>{t.amountCharged ?? 0} RWF</td>}
                                <td style={{ padding: '16px' }}>
                                    <span style={{ 
                                        background: t.status === 'IN' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(255, 255, 255, 0.05)',
                                        color: t.status === 'IN' ? 'var(--success)' : 'var(--text-secondary)',
                                        padding: '4px 8px',
                                        borderRadius: '4px',
                                        fontSize: '0.75rem',
                                        fontWeight: '700'
                                    }}>
                                        {t.status || 'UNKNOWN'}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {data.pagination.pages > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', marginTop: '32px' }}>
                    <button 
                        className="btn" 
                        onClick={() => handlePageChange(page - 1)} 
                        disabled={page === 1}
                        style={{ padding: '8px', background: 'rgba(255,255,255,0.05)' }}
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <span style={{ fontSize: '0.875rem' }}>Page {page} of {data.pagination.pages}</span>
                    <button 
                        className="btn" 
                        onClick={() => handlePageChange(page + 1)} 
                        disabled={page === data.pagination.pages}
                        style={{ padding: '8px', background: 'rgba(255,255,255,0.05)' }}
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>
            )}
        </div>
    );
};

export default Reports;
