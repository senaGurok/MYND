
import React, { useEffect, useState } from 'react';
import { logService } from '../../../services/logService';
import { SystemStats, SystemLog } from '../../../types/admin';
import { 
  Activity, Users, AlertTriangle, Database, ShieldCheck, 
  Terminal, Clock, ArrowUp, Zap, Search, RefreshCw 
} from 'lucide-react';

const DashboardTab: React.FC = () => {
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [recentLogs, setRecentLogs] = useState<SystemLog[]>([]);
  const [filter, setFilter] = useState('');
  const [animatePulse, setAnimatePulse] = useState(false);
  const [chartData, setChartData] = useState<number[]>([]);

  const refreshData = () => {
    const rawStats = logService.getStats();
    const logs = logService.getAllLogs();
    
    setStats(rawStats);
    setRecentLogs(logs);
    setAnimatePulse(true);
    setTimeout(() => setAnimatePulse(false), 1000);

    // Process logs for activity chart (Last 24h broken into buckets)
    // This assumes 40 buckets for the visual graph
    const buckets = new Array(40).fill(0);
    const now = Date.now();
    const timeWindow = 24 * 60 * 60 * 1000; // 24 hours
    
    logs.forEach(log => {
        const age = now - log.timestamp;
        if (age < timeWindow) {
            const bucketIndex = Math.floor((1 - (age / timeWindow)) * 40);
            if (bucketIndex >= 0 && bucketIndex < 40) {
                buckets[bucketIndex]++;
            }
        }
    });
    setChartData(buckets);
  };

  useEffect(() => {
    refreshData();
    const listener = () => refreshData();
    window.addEventListener('nexus-log-update', listener);
    const interval = setInterval(refreshData, 5000); // Auto-refresh
    return () => {
        window.removeEventListener('nexus-log-update', listener);
        clearInterval(interval);
    };
  }, []);

  if (!stats) return <div className="p-10 text-center text-zinc-500 animate-pulse">ESTABLISHING UPLINK...</div>;

  const getSeverityColor = (sev: string) => {
      switch(sev) {
          case 'critical': return 'text-red-500 bg-red-500/10 border-red-500/20';
          case 'error': return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
          case 'warning': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
          case 'success': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
          default: return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      }
  };

  const filteredLogs = recentLogs.filter(l => 
    l.action.toLowerCase().includes(filter.toLowerCase()) || 
    l.category.includes(filter.toLowerCase()) ||
    l.userId?.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full space-y-6 animate-in fade-in duration-500">
        
        {/* HEADER */}
        <div className="flex justify-between items-center pb-4 border-b border-white/10">
            <div>
                <h3 className="text-xl font-black uppercase tracking-[0.2em] text-white flex items-center gap-3">
                    <Activity size={24} className="text-emerald-500"/> MYND COMMAND
                </h3>
                <p className="text-[10px] text-zinc-500 font-mono mt-1 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> SYSTEM ONLINE
                    <span className="text-zinc-700">|</span>
                    UPTIME: 99.9%
                </p>
            </div>
            <button onClick={refreshData} className={`p-2 rounded-full bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-all ${animatePulse ? 'rotate-180' : ''}`}>
                <RefreshCw size={18}/>
            </button>
        </div>

        {/* KPI CARDS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-[#0c0c0e] border border-white/10 p-4 rounded-xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity"><Users size={48}/></div>
                <div className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider mb-1">Total Operators</div>
                <div className="text-2xl font-mono text-white font-bold flex items-end gap-2">
                    {stats.totalUsers}
                    <span className="text-[10px] text-emerald-400 mb-1 flex items-center"><ArrowUp size={10}/></span>
                </div>
            </div>

            <div className="bg-[#0c0c0e] border border-white/10 p-4 rounded-xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity"><ShieldCheck size={48}/></div>
                <div className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider mb-1">Security Events</div>
                <div className="text-2xl font-mono text-white font-bold flex items-end gap-2">
                    {stats.totalLogs}
                    <span className="text-[10px] text-blue-400 mb-1 flex items-center">LOGGED</span>
                </div>
            </div>

            <div className="bg-[#0c0c0e] border border-white/10 p-4 rounded-xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity"><AlertTriangle size={48} className={stats.errorRate > 5 ? 'text-red-500' : 'text-zinc-500'}/></div>
                <div className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider mb-1">Error Rate (24h)</div>
                <div className={`text-2xl font-mono font-bold flex items-end gap-2 ${stats.errorRate > 5 ? 'text-red-400' : 'text-emerald-400'}`}>
                    {stats.errorRate.toFixed(1)}%
                    <span className="text-[10px] text-zinc-500 mb-1">{stats.errorRate < 2 ? 'STABLE' : 'WARN'}</span>
                </div>
            </div>

            <div className="bg-[#0c0c0e] border border-white/10 p-4 rounded-xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity"><Database size={48}/></div>
                <div className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider mb-1">Local Storage</div>
                <div className="text-2xl font-mono text-white font-bold flex items-end gap-2">
                    {stats.storageUsage.toFixed(0)} <span className="text-sm text-zinc-500 font-normal">KB</span>
                </div>
                <div className="w-full bg-zinc-900 h-1 mt-2 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500" style={{ width: `${Math.min((stats.storageUsage / 5000) * 100, 100)}%` }}></div>
                </div>
            </div>
        </div>

        {/* GRAPHS ROW */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-64">
            {/* System Pulse Graph - NOW REAL DATA */}
            <div className="col-span-2 bg-[#0c0c0e] border border-white/10 rounded-xl p-5 flex flex-col relative overflow-hidden">
                <div className="flex justify-between items-center mb-4 z-10">
                    <h4 className="text-xs font-bold uppercase text-zinc-400 flex items-center gap-2"><Zap size={14} className="text-yellow-400"/> Activity Spectrum (24h)</h4>
                    <span className="text-[9px] bg-yellow-500/10 text-yellow-500 px-2 py-0.5 rounded border border-yellow-500/20 animate-pulse">LIVE</span>
                </div>
                <div className="flex-1 flex items-end gap-1 relative z-10 opacity-80">
                    {chartData.map((val, i) => {
                        // Normalize height based on max value in set, ensure at least 5%
                        const maxVal = Math.max(...chartData, 1);
                        const height = Math.max(5, (val / maxVal) * 100);
                        return (
                            <div 
                                key={i} 
                                className="flex-1 bg-gradient-to-t from-emerald-500/20 to-emerald-400/80 rounded-t-sm transition-all duration-500 hover:bg-emerald-400" 
                                style={{ height: `${height}%`, opacity: 0.5 + (val/maxVal)*0.5 }}
                                title={`${val} events`}
                            ></div>
                        )
                    })}
                </div>
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none"></div>
            </div>

            {/* Category Breakdown (Simple estimates for now) */}
            <div className="bg-[#0c0c0e] border border-white/10 rounded-xl p-5 flex flex-col">
                <h4 className="text-xs font-bold uppercase text-zinc-400 flex items-center gap-2 mb-4"><Terminal size={14} className="text-purple-400"/> Event Protocol</h4>
                <div className="flex-1 flex flex-col justify-center gap-3">
                    {[
                        { label: 'SYSTEM', val: 10, col: 'bg-zinc-500' },
                        { label: 'AUTH', val: 20, col: 'bg-blue-500' },
                        { label: 'MODEL', val: 65, col: 'bg-purple-500' },
                        { label: 'ERR', val: 5, col: 'bg-red-500' }
                    ].map(c => (
                        <div key={c.label} className="flex flex-col gap-1">
                            <div className="flex justify-between text-[9px] font-bold text-zinc-500">
                                <span>{c.label}</span>
                                <span>{c.val}%</span>
                            </div>
                            <div className="w-full h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                                <div className={`h-full ${c.col}`} style={{ width: `${c.val}%` }}></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>

        {/* LOGS TABLE */}
        <div className="flex-1 flex flex-col bg-[#0c0c0e] border border-white/10 rounded-xl overflow-hidden min-h-[300px]">
            <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/[0.02]">
                <h4 className="text-xs font-bold uppercase text-zinc-400 flex items-center gap-2"><Clock size={14}/> Event Horizon</h4>
                <div className="relative">
                    <input 
                        value={filter}
                        onChange={e => setFilter(e.target.value)}
                        placeholder="Filter stream..."
                        className="bg-black border border-white/10 rounded-lg pl-8 pr-3 py-1.5 text-[10px] text-white focus:border-emerald-500 outline-none w-48"
                    />
                    <Search size={12} className="absolute left-2.5 top-2 text-zinc-600"/>
                </div>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
                <table className="w-full text-left border-collapse">
                    <thead className="text-[9px] uppercase text-zinc-600 sticky top-0 bg-[#0c0c0e] z-10 font-bold tracking-wider">
                        <tr>
                            <th className="p-3">Time</th>
                            <th className="p-3">Level</th>
                            <th className="p-3">Source</th>
                            <th className="p-3">Action</th>
                            <th className="p-3">Operator</th>
                        </tr>
                    </thead>
                    <tbody className="text-xs font-mono">
                        {filteredLogs.slice(0, 50).map(log => (
                            <tr key={log.id} className="border-b border-white/[0.02] hover:bg-white/[0.02] transition-colors group">
                                <td className="p-3 text-zinc-500 whitespace-nowrap">
                                    {new Date(log.timestamp).toLocaleTimeString()}
                                    <span className="text-[8px] text-zinc-700 ml-1">.{log.timestamp.toString().slice(-3)}</span>
                                </td>
                                <td className="p-3">
                                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase border ${getSeverityColor(log.severity)}`}>
                                        {log.severity}
                                    </span>
                                </td>
                                <td className="p-3 uppercase text-zinc-400 text-[10px]">{log.category}</td>
                                <td className="p-3 text-zinc-200 group-hover:text-white">
                                    {log.action}
                                    {log.details && <span className="ml-2 text-zinc-600 text-[9px] truncate max-w-[200px] inline-block align-bottom">{JSON.stringify(log.details)}</span>}
                                </td>
                                <td className="p-3 text-zinc-500 text-[10px]">{log.userId}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredLogs.length === 0 && (
                    <div className="text-center py-10 text-zinc-600 text-xs font-mono">NO SIGNAL DETECTED</div>
                )}
            </div>
        </div>
    </div>
  );
};

export default DashboardTab;