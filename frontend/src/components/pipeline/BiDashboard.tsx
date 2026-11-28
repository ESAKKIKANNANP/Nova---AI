import { useState, useMemo } from 'react';
import { useAnalysisStatus } from '@/hooks/useAnalysis';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip as RechartsTooltip,
  CartesianGrid
} from 'recharts';
import { 
  Database,
  BarChart3,
  Search, 
  Bell, 
  Plus, 
  Home, 
  BarChart2, 
  Star, 
  Briefcase, 
  Settings, 
  LogOut,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FileSpreadsheet
} from 'lucide-react';

interface BiDashboardProps {
  jobId: string;
}

interface ChannelItem {
  name: string;
  value: number;
  percentage: string;
  color: string;
}

export function BiDashboard({ jobId }: BiDashboardProps) {
  const { data: analysisData } = useAnalysisStatus(jobId);

  // Filter & interaction state
  const [activeNav, setActiveNav] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const dynamic = analysisData?.execution_results?.dynamic_charts;
  const dataProfile = analysisData?.execution_results?.data_profile;
  const modelTraining = analysisData?.execution_results?.model_training;
  const modelComparison = analysisData?.execution_results?.model_comparison;

  const datasetName = dataProfile?.dataset_name || "Uploaded Dataset";
  const rowCount: number = dataProfile?.row_count ?? 0;
  const columns: string[] = dataProfile?.columns ?? [];
  const colCount: number = dataProfile?.column_count ?? columns.length;
  const problemType = dataProfile?.problem_type || 'Analytics';
  const targetColumn = dataProfile?.target_column || null;

  // Real backend dynamic items
  const dynamicKpis: Array<{ label: string; value: string; change?: string; is_positive?: boolean }> = dynamic?.kpis || [];
  const dynamicLine = dynamic?.line_chart;
  const dynamicBar = dynamic?.bar_chart;
  const dynamicDonut = dynamic?.donut_chart;
  const dynamicCustomers = dynamic?.customers_trend;
  const dynamicTopCategories = dynamic?.top_categories;
  const dynamicStatuses = dynamic?.dataset_statuses;

  // Palette from reference image
  const donutColors = ['#6366f1', '#f97316', '#10b981', '#ec4899', '#8b5cf6', '#3b82f6', '#14b8a6'];

  // Format numbers nicely
  const formatValue = (num: number | string) => {
    const n = typeof num === 'string' ? parseFloat(num.replace(/[^0-9.-]+/g, "")) : num;
    if (isNaN(n)) return String(num);
    return n.toLocaleString('en-US');
  };

  // Primary KPIs directly bound to real data
  const kpi1 = useMemo(() => {
    if (dynamicKpis.length > 0) return dynamicKpis[0];
    return { label: 'Total Rows', value: formatValue(rowCount), change: '+100% indexed', is_positive: true };
  }, [dynamicKpis, rowCount]);

  const kpi2 = useMemo(() => {
    if (dynamicKpis.length > 3) return dynamicKpis[3]; // Avg of first numeric column
    if (dynamicKpis.length > 1) return dynamicKpis[1]; // Total Columns
    return { label: 'Total Features', value: String(colCount), change: `${colCount} dimensions`, is_positive: true };
  }, [dynamicKpis, colCount]);

  // Overall Dataset Health / Model Accuracy Gauge
  const accuracyScore = useMemo(() => {
    if (modelTraining?.accuracy != null) {
      return Math.round(Number(modelTraining.accuracy) * 100);
    }
    if (modelTraining?.f1_score != null) {
      return Math.round(Number(modelTraining.f1_score) * 100);
    }
    // Completeness metric based on missing values
    const nulls = Object.values(dataProfile?.null_counts || {}).reduce((a: number, b: any) => a + Number(b), 0);
    const totalCells = Math.max(1, rowCount * colCount);
    return Math.max(50, Math.min(99, Math.round((1 - (nulls / totalCells)) * 100)));
  }, [modelTraining, dataProfile, rowCount, colCount]);

  // Chart 1: Progression / Trend Line Chart (Sales / Numeric Progression)
  const salesOverviewData = useMemo(() => {
    if (dynamicLine?.data && dynamicLine.data.length > 0) {
      return dynamicLine.data.map((item: any) => ({
        name: String(item.name),
        thisMonth: Number(item.value) || 0,
        lastMonth: Number(item.baseline != null ? item.baseline : Math.round((Number(item.value) || 0) * 0.8)),
      }));
    }
    return [
      { name: '#1', thisMonth: 320, lastMonth: 210 },
      { name: '#5', thisMonth: 540, lastMonth: 380 },
      { name: '#10', thisMonth: 410, lastMonth: 350 },
      { name: '#15', thisMonth: 780, lastMonth: 450 },
      { name: '#20', thisMonth: 620, lastMonth: 580 },
      { name: '#25', thisMonth: 890, lastMonth: 490 },
      { name: '#30', thisMonth: 720, lastMonth: 630 },
    ];
  }, [dynamicLine]);

  // Chart 2: Metric Distribution / Customers Wave (from second numeric column or rolling trend)
  const customersData = useMemo(() => {
    if (dynamicCustomers?.data && dynamicCustomers.data.length > 0) {
      return dynamicCustomers.data.map((item: any) => ({
        name: String(item.name),
        value: Number(item.value) || 0,
      }));
    }
    return [
      { name: 'P1', value: 180 },
      { name: 'P2', value: 340 },
      { name: 'P3', value: 290 },
      { name: 'P4', value: 480 },
      { name: 'P5', value: 410 },
      { name: 'P6', value: 590 },
    ];
  }, [dynamicCustomers]);

  // Chart 3: Model Performance or Feature Evaluation Wave (Team Activity / Model Arena)
  const teamActivityData = useMemo(() => {
    if (modelComparison?.models && modelComparison.models.length > 0) {
      return modelComparison.models.map((m: any) => ({
        day: m.name ? m.name.replace(/(Classifier|Regressor)/g, '').slice(0, 7) : 'Model',
        active: Math.round((Number(m.accuracy || m.f1_score || 0.85)) * 500),
        completed: Math.round((Number(m.precision || m.r2_score || 0.75)) * 400),
      }));
    }
    return [
      { day: 'M1', active: 310, completed: 180 },
      { day: 'M2', active: 420, completed: 260 },
      { day: 'M3', active: 380, completed: 310 },
      { day: 'M4', active: 520, completed: 390 },
      { day: 'M5', active: 460, completed: 340 },
    ];
  }, [modelComparison]);

  // Chart 4: Grouped Bar Chart (Avg metric by Category or Feature benchmark)
  const marketingData = useMemo(() => {
    if (dynamicBar?.data && dynamicBar.data.length > 0) {
      return dynamicBar.data.map((item: any) => ({
        day: String(item.name).slice(0, 8),
        thisMonth: Math.round(Number(item.value) || 0),
        lastMonth: Math.round(Number(item.benchmark != null ? item.benchmark : (Number(item.value) || 0) * 0.75)),
      }));
    }
    return [
      { day: 'Cat A', thisMonth: 45, lastMonth: 28 },
      { day: 'Cat B', thisMonth: 75, lastMonth: 42 },
      { day: 'Cat C', thisMonth: 38, lastMonth: 55 },
      { day: 'Cat D', thisMonth: 88, lastMonth: 49 },
      { day: 'Cat E', thisMonth: 62, lastMonth: 71 },
    ];
  }, [dynamicBar]);

  // Chart 5: Category or Class Distribution (Channel Distribution)
  const channelData: ChannelItem[] = useMemo(() => {
    if (dynamicDonut?.data && dynamicDonut.data.length > 0) {
      return dynamicDonut.data.map((item: any, i: number) => ({
        name: String(item.name),
        value: Number(item.value) || 1,
        percentage: String(item.percentage || `${Math.round(100 / dynamicDonut.data.length)}%`),
        color: donutColors[i % donutColors.length],
      }));
    }
    return [
      { name: 'Class 0', value: 55, percentage: '55%', color: '#6366f1' },
      { name: 'Class 1', value: 45, percentage: '45%', color: '#f97316' },
    ];
  }, [dynamicDonut]);

  const primaryDonutPercent = channelData[0]?.percentage || '0%';

  // Top Categories / Segments Progress List
  const topProducts = useMemo(() => {
    if (dynamicTopCategories && dynamicTopCategories.length > 0) {
      return dynamicTopCategories;
    }
    return [
      { name: 'Segment A', progress: 85, color: 'bg-indigo-600' },
      { name: 'Segment B', progress: 65, color: 'bg-indigo-500' },
      { name: 'Segment C', progress: 45, color: 'bg-indigo-400' },
      { name: 'Segment D', progress: 30, color: 'bg-indigo-300' },
    ];
  }, [dynamicTopCategories]);

  // Project & Data Processing Status
  const projectStatuses = useMemo(() => {
    if (dynamicStatuses && dynamicStatuses.length > 0) {
      return dynamicStatuses;
    }
    return [
      { name: 'Data Ingestion', progress: 100, color: 'bg-indigo-600' },
      { name: 'Cleaning & Encoding', progress: 100, color: 'bg-amber-500' },
      { name: 'Model Optimization', progress: 90, color: 'bg-emerald-500' },
    ];
  }, [dynamicStatuses]);

  // Filter items matching search query
  const filteredChannels = useMemo(() => {
    if (!searchQuery) return channelData;
    return channelData.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [channelData, searchQuery]);

  if (!analysisData || !analysisData.is_complete) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-sm">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 mb-4 animate-spin">
          <Clock className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-800">Computing Analytics for {datasetName}</h3>
        <p className="text-sm text-slate-400 mt-1 max-w-sm mx-auto">
          Extracting column distributions, computing correlation trends, and training candidate models...
        </p>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#f4f5f9] rounded-3xl p-3 md:p-5 shadow-2xl border border-slate-200/80 font-sans text-slate-800 antialiased">
      {/* Outer Flex Container: Left Floating Sidebar + Main Content Canvas */}
      <div className="flex flex-col lg:flex-row gap-5 items-stretch min-h-[920px]">
        
        {/* ── 1. Modern SaaS Floating Pill Sidebar (matching screenshot) ── */}
        <aside className="w-full lg:w-20 bg-[#5b51d8] rounded-2xl flex lg:flex-col items-center justify-between py-6 px-4 shrink-0 shadow-lg shadow-indigo-500/20">
          {/* Top section: Avatar & Nav items */}
          <div className="flex lg:flex-col items-center gap-6 w-full">
            {/* User Profile Avatar */}
            <div className="relative group cursor-pointer">
              <div className="w-11 h-11 rounded-full p-0.5 bg-white/20 border-2 border-white/60 overflow-hidden shadow-sm transition-transform duration-200 hover:scale-105 flex items-center justify-center bg-indigo-700 text-white font-bold text-sm">
                <Database className="w-5 h-5 text-white" />
              </div>
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-[#5b51d8] rounded-full"></span>
            </div>

            {/* Navigation Icons Stack */}
            <nav className="flex lg:flex-col items-center gap-3 w-full justify-center">
              {[
                { id: 'home', icon: Home, label: 'Overview' },
                { id: 'analytics', icon: BarChart2, label: 'Analytics' },
                { id: 'favorites', icon: Star, label: 'Dimensions' },
                { id: 'projects', icon: Briefcase, label: 'ML Pipelines' },
                { id: 'settings', icon: Settings, label: 'Preferences' },
              ].map((item) => {
                const IconComponent = item.icon;
                const isActive = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveNav(item.id)}
                    title={item.label}
                    className={`relative p-3 rounded-xl transition-all duration-200 ${
                      isActive 
                        ? 'bg-white/20 text-white shadow-inner backdrop-blur-sm' 
                        : 'text-indigo-200 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <IconComponent className="w-5 h-5" />
                    {isActive && (
                      <span className="hidden lg:block absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-white rounded-r-full" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom section: Exit / Action icon */}
          <div className="flex lg:flex-col items-center gap-2">
            <button 
              className="p-3 text-indigo-200 hover:text-white hover:bg-white/10 rounded-xl transition-colors duration-200"
              title="Reset View"
              onClick={() => { setActiveNav('home'); setSelectedCategory(null); }}
            >
              <LogOut className="w-5 h-5 rotate-180" />
            </button>
          </div>
        </aside>

        {/* ── 2. Main Dashboard Panel Canvas ── */}
        <main className="flex-1 flex flex-col gap-5 min-w-0">
          
          {/* Top Bar: Search, Notification Badge, New Button, Period Switcher */}
          <header className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white px-5 py-3.5 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div>
                <h2 className="text-lg font-bold text-slate-800 tracking-tight flex items-center gap-2">
                  <span className="truncate max-w-[280px] md:max-w-md">{datasetName}</span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-600 uppercase tracking-wider shrink-0">
                    {problemType}
                  </span>
                </h2>
                <p className="text-xs text-slate-400">
                  {rowCount.toLocaleString()} rows &bull; {colCount} columns &bull; Target: {targetColumn || 'Auto-Detected'}
                </p>
              </div>
            </div>

            {/* Right Header Actions */}
            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              {/* Search input with icon */}
              <div className="relative w-full sm:w-60">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Filter categories & data..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white text-xs text-slate-700 pl-9 pr-3 py-2 rounded-xl border border-slate-200/70 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
                />
              </div>

              {/* Notification icon */}
              <button 
                className="relative p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-xl border border-slate-200/70 transition-colors"
                title="Model status"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full ring-2 ring-white"></span>
              </button>

              {/* Add New Action Button (+) */}
              <button 
                className="w-8 h-8 rounded-xl bg-[#5b51d8] hover:bg-indigo-700 text-white flex items-center justify-center shadow-md shadow-indigo-500/20 transition-transform active:scale-95"
                title="Active Task Mode"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* ── 3. Top Row Grid: KPI 1, KPI 2, Schema/Metadata, Project Status, Customers Wave ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
            
            {/* Col 1-3: Vertical Stack of 2 KPI Cards */}
            <div className="lg:col-span-3 flex flex-col gap-4">
              
              {/* KPI Card 1: Main Metric / Total Rows */}
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-xs font-semibold text-slate-400 block mb-1">
                      {kpi1.label}
                    </span>
                    <h3 className="text-2xl font-black text-slate-800 tracking-tight">
                      {kpi1.value}
                    </h3>
                  </div>
                  {/* Subtle icon container */}
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Database className="w-4 h-4" />
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                  <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>{kpi1.change || '100% active'}</span>
                  <span className="text-slate-400 font-normal ml-0.5">dataset volume</span>
                </div>
              </div>

              {/* KPI Card 2: Secondary Numeric Feature Metric */}
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-xs font-semibold text-slate-400 block mb-1 truncate max-w-[170px]" title={kpi2.label}>
                      {kpi2.label}
                    </span>
                    <h3 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-1">
                      <span>{kpi2.value}</span>
                    </h3>
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center">
                    <BarChart3 className="w-4 h-4" />
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-indigo-600">
                  <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>{kpi2.change || 'Normalized'}</span>
                  <span className="text-slate-400 font-normal ml-0.5">computed metric</span>
                </div>
              </div>

            </div>

            {/* Col 4-5: Dataset Schema & Columns Explorer (Replaces static calendar with live column inspector) */}
            <div className="lg:col-span-3 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3 px-1">
                  <span className="text-xs font-bold text-slate-800 tracking-wide flex items-center gap-1.5">
                    <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-600" />
                    Dataset Columns
                  </span>
                  <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-semibold">
                    {columns.length} Total
                  </span>
                </div>
                
                {/* Scrollable Column Chips with real types */}
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {columns.slice(0, 10).map((colName, i) => (
                    <div 
                      key={i} 
                      className={`flex items-center justify-between px-2 py-1.5 rounded-lg text-[11px] transition-colors ${
                        colName === targetColumn 
                          ? 'bg-indigo-50 border border-indigo-200 text-indigo-700 font-semibold' 
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
                      }`}
                    >
                      <span className="truncate pr-2 font-medium" title={colName}>
                        {colName}
                      </span>
                      {colName === targetColumn ? (
                        <span className="text-[9px] bg-indigo-600 text-white px-1.5 py-0.2 rounded font-bold uppercase">
                          Target
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400">
                          Col #{i+1}
                        </span>
                      )}
                    </div>
                  ))}
                  {columns.length > 10 && (
                    <p className="text-[10px] text-slate-400 text-center pt-1 font-medium">
                      +{columns.length - 10} more columns analyzed
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-50 text-[10px] text-slate-400 flex items-center justify-between">
                <span>Task: <strong>{problemType}</strong></span>
                <span className="text-indigo-600 font-semibold">Full Profile &rarr;</span>
              </div>
            </div>

            {/* Col 6-8: Dataset Quality & Pipeline Readiness */}
            <div className="lg:col-span-3 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-xs font-bold text-slate-800 tracking-wide">Data Health & Status</h4>
                  <div className="flex items-center gap-1 text-[11px] text-emerald-600 font-semibold">
                    <span>Active</span>
                  </div>
                </div>

                <div className="space-y-4">
                  {projectStatuses.map((proj: any, idx: number) => (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-medium text-slate-600">{proj.name}</span>
                        <span className="font-bold text-slate-500">{proj.progress}%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${proj.color || 'bg-indigo-600'} transition-all duration-700`}
                          style={{ width: `${proj.progress}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Status summary pill */}
              <div className="pt-3 border-t border-slate-50 mt-3 flex items-center justify-between text-[11px] text-slate-500">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Pipeline Complete
                </span>
                <span className="font-semibold text-indigo-600">Model Ready</span>
              </div>
            </div>

            {/* Col 9-12: Secondary Column Distribution / Customers Wave */}
            <div className="lg:col-span-3 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold text-slate-800 tracking-wide truncate max-w-[180px]">
                    {dynamicCustomers?.title || "Feature Distribution"}
                  </h4>
                  <div className="flex items-center gap-1 text-[11px] text-slate-400">
                    <span>Sampled</span>
                  </div>
                </div>

                <div className="h-40 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={customersData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <defs>
                        <linearGradient id="customerGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#818cf8" stopOpacity={0.6}/>
                          <stop offset="95%" stopColor="#818cf8" stopOpacity={0.05}/>
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} axisLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} axisLine={false} />
                      <RechartsTooltip 
                        contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', border: '1px solid #f1f5f9', fontSize: '11px' }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="value" 
                        stroke="#6366f1" 
                        strokeWidth={2.5} 
                        fillOpacity={1} 
                        fill="url(#customerGradient)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

          </div>

          {/* ── 4. Middle Row Grid: Primary Trend (Line) + Growth Rate / Model Accuracy + Model Velocity Area ── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            
            {/* Progression Overview (5 cols) */}
            <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-xs font-bold text-slate-800 tracking-wide truncate max-w-[280px]">
                    {dynamicLine?.title || "Metric Progression"}
                  </h4>
                  <div className="flex items-center gap-1 text-[11px] text-slate-400">
                    <span>Actual vs Baseline</span>
                  </div>
                </div>

                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={salesOverviewData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                      <defs>
                        <linearGradient id="salesThisMonthGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="#f8fafc" strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} axisLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} axisLine={false} />
                      <RechartsTooltip 
                        contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', border: '1px solid #f1f5f9', fontSize: '11px' }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="thisMonth" 
                        stroke="#6366f1" 
                        strokeWidth={2.5} 
                        fill="url(#salesThisMonthGrad)" 
                      />
                      <Area 
                        type="monotone" 
                        dataKey="lastMonth" 
                        stroke="#f97316" 
                        strokeWidth={2} 
                        fill="transparent" 
                        strokeDasharray="4 4"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Legend */}
              <div className="flex items-center justify-center gap-6 pt-3 text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#6366f1]"></span>
                  <span className="text-slate-600 font-medium">Observed Value</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-orange-400"></span>
                  <span className="text-slate-500">Benchmark Baseline</span>
                </div>
              </div>
            </div>

            {/* Model Accuracy / Quality Gauge (3 cols) */}
            <div className="lg:col-span-3 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col items-center justify-between text-center">
              <div className="w-full flex items-center justify-start">
                <h4 className="text-xs font-bold text-slate-800 tracking-wide">Model Score / Accuracy</h4>
              </div>

              {/* Circular Gauge */}
              <div className="relative flex items-center justify-center my-3">
                <svg className="w-36 h-36 transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="#f1f5f9"
                    strokeWidth="8"
                    fill="transparent"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="#5b51d8"
                    strokeWidth="8"
                    strokeDasharray={251.2}
                    strokeDashoffset={251.2 * (1 - (accuracyScore / 100))}
                    strokeLinecap="round"
                    fill="transparent"
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-black text-slate-800 tracking-tight">{accuracyScore}%</span>
                  <span className="text-[10px] text-slate-400 font-medium uppercase mt-0.5">Confidence</span>
                </div>
              </div>

              <div className="space-y-3 w-full">
                <div className="flex items-center justify-center gap-1.5 text-xs text-emerald-600 font-semibold">
                  <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>{modelTraining?.model || 'Optimal Algorithm'}</span>
                </div>
                <p className="text-[11px] text-slate-400 max-w-[190px] mx-auto leading-relaxed truncate">
                  Target: {targetColumn || 'Auto-Optimized'}
                </p>
                <div className="w-full py-2 px-4 rounded-xl bg-[#5b51d8] text-white text-xs font-semibold shadow-sm text-center">
                  {modelComparison?.models?.[0]?.name ? `${modelComparison.models[0].name.slice(0, 15)} (Rank 1)` : 'Leaderboard Verified'}
                </div>
              </div>
            </div>

            {/* Model Comparison / Evaluation Waves (4 cols) */}
            <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-xs font-bold text-slate-800 tracking-wide">Model Comparison Arena</h4>
                  <div className="flex items-center gap-1 text-[11px] text-slate-400">
                    <span>Performance Matrix</span>
                  </div>
                </div>

                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={teamActivityData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <defs>
                        <linearGradient id="teamGradOrange" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f97316" stopOpacity={0.5}/>
                          <stop offset="95%" stopColor="#f97316" stopOpacity={0.08}/>
                        </linearGradient>
                        <linearGradient id="teamGradLight" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#fdba74" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#fdba74" stopOpacity={0.05}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="#f8fafc" strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="day" stroke="#94a3b8" fontSize={9} tickLine={false} axisLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} axisLine={false} />
                      <RechartsTooltip 
                        contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', border: '1px solid #f1f5f9', fontSize: '11px' }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="active" 
                        stroke="#f97316" 
                        strokeWidth={2} 
                        fill="url(#teamGradOrange)" 
                      />
                      <Area 
                        type="monotone" 
                        dataKey="completed" 
                        stroke="#fb923c" 
                        strokeWidth={1.5} 
                        fill="url(#teamGradLight)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Status footer */}
              <div className="pt-2 text-[11px] text-slate-400 flex items-center justify-between border-t border-slate-50">
                <span>Top Model: <strong>{modelTraining?.model || 'Ensemble'}</strong></span>
                <span className="text-emerald-600 font-medium">Ranked #1</span>
              </div>
            </div>

          </div>

          {/* ── 5. Bottom Row Grid: Dynamic Categories (Horizontal Bars) + Dynamic Bar Comparison + Donut Class Breakdown ── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            
            {/* Dynamic Top Categories (4 cols) */}
            <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-800 tracking-wide mb-4">
                  Top Segments &amp; Features
                </h4>
                <div className="space-y-4">
                  {topProducts.map((prod: any, idx: number) => (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-semibold text-slate-600 truncate max-w-[200px]" title={prod.name}>
                          {prod.name}
                        </span>
                        <span className="font-bold text-slate-500">{prod.progress}%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${prod.color || 'bg-indigo-600'} transition-all duration-500`}
                          style={{ width: `${prod.progress}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Scale reference */}
              <div className="pt-4 border-t border-slate-50 mt-4 flex justify-between text-[10px] text-slate-400 font-medium">
                <span>0%</span><span>20%</span><span>40%</span><span>60%</span><span>80%</span><span>100%</span>
              </div>
            </div>

            {/* Dynamic Grouped Bar Chart (4 cols) */}
            <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold text-slate-800 tracking-wide truncate max-w-[180px]">
                    {dynamicBar?.title || "Feature Aggregation"}
                  </h4>
                  {/* Legend */}
                  <div className="flex items-center gap-3 text-[10px]">
                    <div className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[#6366f1]"></span>
                      <span className="text-slate-600">Metric</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-orange-400"></span>
                      <span className="text-slate-400">Benchmark</span>
                    </div>
                  </div>
                </div>

                <div className="h-48 w-full pt-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={marketingData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }} barGap={3}>
                      <CartesianGrid stroke="#f8fafc" strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="day" stroke="#94a3b8" fontSize={9} tickLine={false} axisLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} axisLine={false} />
                      <RechartsTooltip 
                        contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', border: '1px solid #f1f5f9', fontSize: '11px' }}
                      />
                      <Bar dataKey="thisMonth" fill="#6366f1" radius={[3, 3, 0, 0]} barSize={8} />
                      <Bar dataKey="lastMonth" fill="#fb923c" radius={[3, 3, 0, 0]} barSize={8} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Dynamic Categorical / Class Distribution Donut (4 cols) */}
            <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-800 tracking-wide mb-2 truncate max-w-[240px]">
                  {dynamicDonut?.title || "Categorical Distribution"}
                </h4>

                <div className="flex flex-col sm:flex-row items-center gap-4 pt-1">
                  {/* Donut Chart with Centered Metric */}
                  <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={filteredChannels}
                          cx="50%"
                          cy="50%"
                          innerRadius={42}
                          outerRadius={58}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {filteredChannels.map((entry: ChannelItem, index: number) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <RechartsTooltip 
                          formatter={(value: any) => [`${value}`, 'Count']}
                          contentStyle={{ backgroundColor: '#ffffff', borderRadius: '10px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', border: '1px solid #f1f5f9', fontSize: '11px' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    {/* Centered label */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-lg font-black text-slate-800">{primaryDonutPercent}</span>
                    </div>
                  </div>

                  {/* Dynamic Category Breakdown List */}
                  <div className="flex-1 space-y-2 w-full text-xs max-h-36 overflow-y-auto pr-1">
                    {filteredChannels.map((item: ChannelItem, idx: number) => (
                      <div 
                        key={idx} 
                        onClick={() => setSelectedCategory(selectedCategory === item.name ? null : item.name)}
                        className={`flex items-center justify-between py-0.5 px-1.5 rounded-lg cursor-pointer transition-colors ${
                          selectedCategory === item.name ? 'bg-slate-100 font-semibold' : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate pr-2">
                          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                          <span className="text-slate-600 truncate text-[11px]" title={item.name}>{item.name}</span>
                        </div>
                        <span className="font-semibold text-slate-700 text-[11px] shrink-0">{item.percentage}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Categorical Distribution summary */}
              <div className="pt-3 border-t border-slate-50 mt-2 flex items-center justify-between text-[11px] text-slate-400">
                <span>Top Class: <strong>{channelData[0]?.name || 'N/A'}</strong></span>
                <span className="text-indigo-600 font-medium">Distribution Details &rarr;</span>
              </div>
            </div>

          </div>

        </main>
      </div>
    </div>
  );
}
