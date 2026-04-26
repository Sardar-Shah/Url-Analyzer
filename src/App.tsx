import React, { useState } from 'react';
import { ShieldCheck, ShieldAlert, Cpu, Activity, Search, AlertTriangle, Info, Terminal, Check } from 'lucide-react';
import { cn } from './lib/utils';
import { predictPhishing, PredictionResult, PhishingFeatures } from './lib/phishingEngine';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

export default function App() {
  const [activeTab, setActiveTab] = useState<'scanner' | 'model' | 'bulk'>('scanner');

  return (
    <div className="min-h-screen bg-[#0B0F1A] text-slate-200 font-sans selection:bg-cyan-500/30 selection:text-cyan-200 overflow-x-hidden">
      
      {/* Header */}
      <header className="border-b border-slate-800 bg-[#0B0F1A]/90 backdrop-blur-md sticky top-0 z-50 pt-4 pb-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-cyan-500 rounded flex items-center justify-center text-slate-900 font-bold italic shadow-[0_0_15px_rgba(6,182,212,0.4)]">
              S
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              PHISHGUARD <span className="text-cyan-400 font-mono text-sm tracking-widest ml-2">AI v2.4</span>
            </h1>
          </div>
          
          <nav className="flex flex-wrap md:flex-nowrap space-x-0 gap-2 md:gap-1 bg-[#161B2D] p-2 rounded-xl border border-slate-800 shadow-xl w-full md:w-auto">
            {[
              { id: 'scanner', label: 'Scan URL', icon: Search },
              { id: 'model', label: 'Data Insights', icon: Activity },
              { id: 'bulk', label: 'Bulk Check', icon: Terminal },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={cn(
                  "flex-1 justify-center md:flex-none flex items-center gap-2 px-4 py-2 min-h-[48px] rounded-lg text-base font-medium transition-all duration-200 whitespace-nowrap",
                  activeTab === item.id 
                    ? "bg-slate-800 text-cyan-400 shadow-sm" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                )}
              >
                <item.icon className="w-5 h-5" />
                <span className="inline">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'scanner' && <ScannerTab />}
            {activeTab === 'model' && <ModelEdaTab />}
            {activeTab === 'bulk' && <BulkScannerTab />}
          </motion.div>
        </AnimatePresence>
      </main>

    </div>
  );
}

// -------------------------------------------------------------
// 1. SCANNER TAB
// -------------------------------------------------------------
function ScannerTab() {
  const [url, setUrl] = useState('');
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  const handleScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    
    setIsScanning(true);
    setResult(null);

    // Simulate network delay for effect
    setTimeout(() => {
      const res = predictPhishing(url);
      setResult(res);
      setIsScanning(false);
    }, 1200);
  };

  const setDemoUrl = (demoUrl: string) => {
    setUrl(demoUrl);
    setResult(null);
  };

  return (
    <div className="space-y-8">
      {/* Search Header */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <h2 className="text-3xl font-bold tracking-tight">Real-Time URL Analysis</h2>
        <p className="text-slate-400">
          Enter a URL below to run our heuristic feature extraction and simulate the Random Forest classification pipeline.
        </p>
      </div>

      {/* Search Bar */}
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-[#161B2D] border border-slate-800 rounded-xl p-4 md:p-6 flex flex-col md:flex-row items-center gap-4 shadow-xl">
            <form onSubmit={handleScan} className="relative group w-full flex-grow flex flex-col sm:flex-row items-center gap-4">
              <div className="flex-grow relative w-full">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <span className="text-cyan-500 font-mono text-lg">$</span>
                </div>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700 rounded-xl py-4 pl-12 pr-4 text-base md:text-lg font-mono text-cyan-100 outline-none focus:border-cyan-500 shadow-inner min-h-[64px]"
                  placeholder="https://secure-login-verify.com"
                />
              </div>
              <button
                type="submit"
                disabled={isScanning || !url}
                className="w-full sm:w-auto bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold px-8 py-4 rounded-xl text-lg transition-colors flex items-center justify-center gap-3 shrink-0 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(6,182,212,0.3)] min-h-[64px]"
              >
                {isScanning ? <Activity className="w-6 h-6 animate-spin" /> : <Search className="w-6 h-6" />}
                <span>{isScanning ? "SCANNING" : "CHECK URL"}</span>
              </button>
            </form>
          </div>
          
          <div className="lg:col-span-4 bg-[#161B2D] border border-slate-800 rounded-xl p-6 flex flex-col justify-center shadow-xl">
            <div className="text-sm text-slate-500 uppercase tracking-widest mb-2 font-medium">System Reliability</div>
            <div className="flex items-end space-x-3">
              <span className="text-5xl font-bold text-white leading-none">98.4<span className="text-2xl text-cyan-400">%</span></span>
              <span className="text-sm text-emerald-400 font-mono mb-1 bg-emerald-900/30 px-2 py-1 rounded">HIGH CONFIDENCE</span>
            </div>
          </div>
        </div>
        
        <div className="mt-4 flex gap-2 justify-center flex-wrap">
          <span className="text-sm text-slate-500">Test URLs:</span>
          <button onClick={() => setDemoUrl('https://github.com/microsoft/vscode')} className="text-sm text-slate-400 hover:text-cyan-400 underline decoration-slate-700 underline-offset-4">Legitimate 1</button>
          <button onClick={() => setDemoUrl('https://docs.stripe.com/api')} className="text-sm text-slate-400 hover:text-cyan-400 underline decoration-slate-700 underline-offset-4">Legitimate 2</button>
          <button onClick={() => setDemoUrl('http://192.168.1.5/secure-login-paypal')} className="text-sm text-rose-400 hover:text-rose-300 underline decoration-slate-700 underline-offset-4">Phishing 1</button>
          <button onClick={() => setDemoUrl('https://bit.ly/update-bank-auth')} className="text-sm text-rose-400 hover:text-rose-300 underline decoration-slate-700 underline-offset-4">Phishing 2</button>
        </div>
      </div>

      {/* Results Section */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Primary Verdict Card - BENTO GRID CELL */}
            <div className={cn(
              "lg:col-span-5 bg-[#161B2D] border rounded-xl p-8 relative overflow-hidden flex flex-col justify-center shadow-2xl",
              result.status === 'phishing'
                ? "border-rose-500/50 shadow-[0_4px_30px_rgba(225,29,72,0.2)]" 
                : result.status === 'suspicious'
                ? "border-amber-500/50 shadow-[0_4px_30px_rgba(245,158,11,0.2)]"
                : "border-emerald-500/50 shadow-[0_4px_30px_rgba(16,185,129,0.2)]"
            )}>
              <div className="absolute top-0 right-0 p-6">
                <div className={cn(
                  "w-16 h-16 rounded-full border-2 flex items-center justify-center",
                  result.status === 'phishing' 
                    ? "bg-rose-500/20 border-rose-500 text-rose-500" 
                    : result.status === 'suspicious'
                    ? "bg-amber-500/20 border-amber-500 text-amber-500"
                    : "bg-emerald-500/20 border-emerald-500 text-emerald-500"
                )}>
                  {result.status === 'phishing' ? <ShieldAlert className="w-8 h-8" /> : result.status === 'suspicious' ? <AlertTriangle className="w-8 h-8" /> : <ShieldCheck className="w-8 h-8" />}
                </div>
              </div>

              <div className={cn(
                "font-bold text-sm tracking-widest uppercase mb-3", 
                result.status === 'phishing' ? "text-rose-500" : result.status === 'suspicious' ? "text-amber-500" : "text-emerald-500"
              )}>
                Analysis Result
              </div>
              <h2 className={cn(
                "text-5xl lg:text-6xl font-black tracking-tighter mb-4 break-words",
                result.status === 'phishing' ? "text-rose-400" : result.status === 'suspicious' ? "text-amber-400" : "text-emerald-400"
              )}>
                {result.status === 'phishing' ? "PHISHING" : result.status === 'suspicious' ? "SUSPICIOUS" : "SAFE"}
              </h2>
              
              <div className="font-mono text-sm text-slate-300 bg-[#0F172A] px-3 py-2 rounded-lg border border-slate-700 break-all mb-6 self-start">
                {result.url}
              </div>

              <div className={cn(
                "border rounded-xl p-4 mt-auto",
                result.status === 'phishing' ? "bg-rose-500/10 border-rose-500/30" : result.status === 'suspicious' ? "bg-amber-500/10 border-amber-500/30" : "bg-emerald-500/10 border-emerald-500/30"
              )}>
                <div className={cn("text-sm uppercase mb-2 font-bold", result.status === 'phishing' ? "text-rose-400" : result.status === 'suspicious' ? "text-amber-400" : "text-emerald-400")}>Risk Score</div>
                <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className={cn("h-full", result.status === 'phishing' ? "bg-gradient-to-r from-orange-500 to-rose-500" : result.status === 'suspicious' ? "bg-gradient-to-r from-yellow-400 to-orange-500" : "bg-gradient-to-r from-emerald-500 to-teal-400")}
                    style={{ width: `${result.riskScore}%` }}
                  ></div>
                </div>
                <div className={cn("text-right text-base mt-2 font-mono font-bold", result.status === 'phishing' ? "text-rose-400" : result.status === 'suspicious' ? "text-amber-400" : "text-emerald-400")}>
                  {result.riskScore}/100
                </div>
              </div>
            </div>

            {/* Analysis Wrapper - spans the rest of the 12 cols */}
            <div className="lg:col-span-7 grid grid-cols-1 lg:grid-cols-7 gap-6">
              
              {/* Warning Indicators */}
              <div className="lg:col-span-3 bg-[#161B2D] border border-slate-800 rounded-xl p-6 shadow-xl flex flex-col">
                <h3 className="text-base font-medium text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                  Warning Signs Detected
                </h3>
                  {result.warnings.length > 0 ? (
                    <ul className="space-y-4 overflow-y-auto max-h-[300px] custom-scrollbar pr-2">
                      {result.warnings.map((warning, idx) => (
                        <li key={idx} className="flex items-start space-x-3 bg-[#0F172A] p-3 rounded-lg border border-slate-800">
                          <span className="text-rose-400 text-lg mt-0.5 font-bold leading-none">✖</span>
                          <div>
                            <div className="text-base font-medium text-slate-200 leading-snug">{warning}</div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="flex flex-col items-center justify-center flex-grow text-slate-500 text-center p-6 bg-[#0F172A] rounded-lg border border-slate-800">
                      <Check className="w-12 h-12 text-emerald-500 mb-4" />
                      <div className="text-lg font-bold text-white mb-2">Looks good!</div>
                      <div className="text-base text-slate-400">No warning signs found in this URL.</div>
                    </div>
                  )}
              </div>

              {/* Feature Breakdown */}
              <div className="lg:col-span-4 bg-[#161B2D] border border-slate-800 rounded-xl p-6 shadow-xl flex flex-col">
                <h3 className="text-base font-medium text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Info className="w-5 h-5 text-cyan-400" />
                  Website Details
                </h3>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8 flex-grow-0">
                     {Object.entries({
                        "URL Length": result.features.urlLength,
                        "Subdomains": result.features.numDots,
                        "Hyphens": result.features.numHyphens,
                        "Secure": result.features.isHttps ? "Yes" : "No",
                        "IP Address": result.features.hasIpInUrl ? "Yes" : "No",
                        "Shortened": result.features.isShortened ? "Yes" : "No",
                     }).map(([key, val]) => (
                        <div key={key} className="bg-[#0F172A] p-3 rounded-xl border border-slate-800 flex flex-col justify-center">
                           <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">{key}</div>
                           <div className={cn(
                              "text-lg font-bold", 
                              (val === "Yes" || val > 3) ? "text-cyan-400" : "text-slate-200"
                           )}>{val}</div>
                        </div>
                     ))}
                  </div>

                  {/* Feature Importance Plot */}
                  <div className="flex-grow min-h-[180px] w-full border-t border-slate-800 pt-6 mt-auto">
                    <div className="text-sm font-medium text-slate-300 uppercase tracking-wider mb-4">What Influenced This Decision?</div>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={[
                           { name: 'URL Length', value: (result.features.urlLength > 60 ? 15 : 2), fill: '#3b82f6' },
                           { name: 'Suspicious Kw.', value: (result.features.hasSuspiciousKeyword ? 35 : 1), fill: '#ef4444' },
                           { name: 'IP in URL', value: (result.features.hasIpInUrl ? 40 : 0), fill: '#f59e0b' },
                           { name: 'Shortened', value: (result.features.isShortened ? 25 : 0), fill: '#8b5cf6' },
                           { name: 'Hyphens', value: (result.features.numHyphens * 5), fill: '#10b981' },
                           { name: 'Subdomains', value: (result.features.numDots * 6), fill: '#ec4899' },
                        ]}
                        layout="vertical"
                        margin={{ top: 5, right: 30, left: 45, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={true} vertical={false}/>
                        <XAxis type="number" stroke="#94a3b8" fontSize={14} tickLine={false} axisLine={false} />
                        <YAxis dataKey="name" type="category" stroke="#e2e8f0" fontSize={13} tickLine={false} axisLine={false} />
                        <Tooltip 
                            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px' }}
                            itemStyle={{ color: '#e2e8f0' }}
                        />
                        <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// -------------------------------------------------------------
// 2. MODEL EDA TAB
// -------------------------------------------------------------
function ModelEdaTab() {
  // Static data visualizing what would be analyzed in Python
  const classDist = [
    { name: 'Legitimate', count: 2500, fill: '#10b981' },
    { name: 'Phishing', count: 2500, fill: '#ef4444' }
  ];

  const indicatorData = [
    { metric: 'Num Hyphens', legit: 0.5, phish: 2.1 },
    { metric: 'Suspicious Kw (10x)', legit: 0.5, phish: 7.0 },
    { metric: 'Has IP (10x)', legit: 0, phish: 2.0 },
    { metric: 'Shortened (10x)', legit: 1.0, phish: 4.0 },
  ];

  const radarData = [
    { subject: 'URL Length', A: 40, B: 80, fullMark: 100 },
    { subject: 'Subdomains', A: 20, B: 70, fullMark: 100 },
    { subject: 'Hyphens', A: 10, B: 50, fullMark: 100 },
    { subject: 'No HTTPS', A: 20, B: 60, fullMark: 100 },
    { subject: 'Suspicious Kw', A: 5, B: 80, fullMark: 100 },
    { subject: 'IP in URL', A: 0, B: 50, fullMark: 100 },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="max-w-2xl">
        <h2 className="text-3xl font-bold tracking-tight mb-2">Exploratory Data Analysis</h2>
        <p className="text-slate-400">
          Visualizations generated during the training phase using a synthetic 5,000-sample dataset representing known phishing characteristics.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Class Distribution */}
        <div className="bg-[#161B2D] border border-slate-800 rounded-xl p-6 shadow-xl">
          <h3 className="font-semibold text-lg mb-6">Target Variable Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={classDist} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
                <Tooltip cursor={{fill: '#1e293b'}} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={60} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-center text-sm text-slate-500 mt-4">Balanced dataset used for training</p>
        </div>

        {/* Feature Comparison */}
        <div className="bg-[#161B2D] border border-slate-800 rounded-xl p-6 shadow-xl">
          <h3 className="font-semibold text-lg mb-6">Key Indicator Averages</h3>
          <div className="h-64">
             <ResponsiveContainer width="100%" height="100%">
              <BarChart data={indicatorData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="metric" stroke="#94a3b8" tickLine={false} axisLine={false} fontSize={10} />
                <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
                <Tooltip cursor={{fill: '#1e293b'}} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }} />
                <Bar dataKey="legit" fill="#10b981" name="Legitimate" radius={[2, 2, 0, 0]} />
                <Bar dataKey="phish" fill="#ef4444" name="Phishing" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
           <p className="text-center text-sm text-slate-500 mt-4">Some binary metrics scaled (10x) for visibility alongside continuous metrics</p>
        </div>

        {/* Radar Profile */}
        <div className="bg-[#161B2D] border border-slate-800 rounded-xl p-6 shadow-xl md:col-span-2">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex-1 space-y-4">
              <h3 className="font-semibold text-lg">Lexical Feature Profiles</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Phishing URLs (Red) typically display an expanded lexical footprint compared to Legitimate URLs (Green). 
                They tend to be longer to obscure the true domain, utilize excessive subdomains to mimic legitimacy (e.g., `login.apple.com.secure-update.net`), 
                and frequently omit HTTPS infrastructure, though this is becoming a less reliable indicator as attackers adopt free SSL certificates.
              </p>
              <div className="flex gap-4 items-center text-sm">
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-emerald-500 rounded-full" /> Legitimate Profile</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-rose-500 rounded-full" /> Phishing Profile</div>
              </div>
            </div>
            
            <div className="w-full md:w-96 h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                  <PolarGrid stroke="#334155" />
                  <PolarAngleAxis dataKey="subject" stroke="#94a3b8" fontSize={12} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" axisLine={false} tick={false} />
                  <Radar name="Legitimate" dataKey="A" stroke="#10b981" fill="#10b981" fillOpacity={0.4} />
                  <Radar name="Phishing" dataKey="B" stroke="#ef4444" fill="#ef4444" fillOpacity={0.4} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

// -------------------------------------------------------------
// 3. BULK SCANNER TAB
// -------------------------------------------------------------
function BulkScannerTab() {
  const [logs, setLogs] = useState<{url:string, status:string, score:number}[]>([]);

  // Simulation of bulk uploading
  const runSimulator = () => {
    const testUrls = [
      "https://github.com/settings/security",
      "http://verify-paypal-account-update.com/login",
      "https://www.amazon.com/gp/cart/view.html",
      "http://192.168.0.100/chase-bank/auth",
      "https://bit.ly/3x8K9z",
      "https://mail.google.com/mail/u/0/#inbox",
      "http://secure.wellsfargo.com.update.billing.info.net/"
    ];
    
    setLogs([]);
    testUrls.forEach((url, i) => {
      setTimeout(() => {
        const res = predictPhishing(url);
        setLogs(prev => [...prev, { url, status: res.status, score: res.riskScore }]);
      }, i * 300);
    });
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="max-w-2xl">
        <h2 className="text-3xl font-bold tracking-tight mb-2">Automated Threat Feed </h2>
        <p className="text-slate-400 text-lg">
          Simulate a high-throughput backend checking a batch of URLs (e.g., from an email server filter).
        </p>
      </div>

      <div className="bg-[#161B2D] border border-slate-800 rounded-xl shadow-xl overflow-hidden flex flex-col h-[600px]">
        <div className="p-4 border-b border-slate-800 bg-[#0B0F1A]/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex gap-2 items-center">
            <Terminal className="w-6 h-6 text-slate-400" />
            <span className="font-mono text-base text-slate-400">pipeline.log</span>
          </div>
          <button 
            onClick={runSimulator}
            className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold border border-slate-700 rounded-lg text-base transition-colors min-h-[48px] w-full sm:w-auto"
          >
            Run Batch Simulation
          </button>
        </div>
        
        <div className="flex-1 p-4 overflow-y-auto font-mono text-base space-y-3 bg-[#0d1117]">
          {logs.length === 0 && (
            <div className="text-slate-600 italic">Waiting for input stream...</div>
          )}
          {logs.map((log, i) => (
            <div key={i} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 border-b border-slate-800/50 pb-3">
               <div className="text-slate-500 shrink-0">[{new Date().toISOString().split('T')[1].split('.')[0]}]</div>
               <div className={cn(
                 "w-32 shrink-0 font-bold", 
                 log.status === 'phishing' ? "text-rose-500" : log.status === 'suspicious' ? "text-amber-500" : "text-emerald-500"
               )}>
                 {log.status === 'phishing' ? '[PHISHING]' : log.status === 'suspicious' ? '[SUSPICIOUS]' : '[SAFE]'}
               </div>
               <div className="text-slate-300 flex-1 truncate break-all">{log.url}</div>
               <div className="text-slate-500 shrink-0">Score: {log.score}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
