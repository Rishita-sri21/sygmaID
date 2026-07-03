import React from 'react';
import { IdentityItem } from '../types';
import { 
  FileText, 
  Award, 
  Briefcase, 
  BookOpen, 
  Layers, 
  Share2, 
  TrendingUp, 
  Calendar,
  CheckCircle2
} from 'lucide-react';

interface DashboardOverviewProps {
  items: IdentityItem[];
  onSelectItem: (item: IdentityItem) => void;
  onNavigate: (tab: string) => void;
}

export default function DashboardOverview({ items, onSelectItem, onNavigate }: DashboardOverviewProps) {
  // Stats
  const totalItems = items.length;
  
  const skillsSet = new Set<string>();
  items.forEach(item => item.skills?.forEach(s => skillsSet.add(s)));
  const totalSkills = skillsSet.size;

  let totalConnections = 0;
  items.forEach(item => {
    totalConnections += item.connections?.length || 0;
  });

  // Category counts
  const categoryCounts = items.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const categories: { name: string; color: string; icon: any; bg: string; text: string }[] = [
    { name: 'Certifications', color: 'blue-500', bg: 'bg-blue-50 text-blue-700 border-blue-200', text: 'text-blue-600', icon: Award },
    { name: 'Projects', color: 'emerald-500', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', text: 'text-emerald-600', icon: Layers },
    { name: 'Internships', color: 'amber-500', bg: 'bg-amber-50 text-amber-700 border-amber-200', text: 'text-amber-600', icon: Briefcase },
    { name: 'Academics', color: 'sky-500', bg: 'bg-sky-50 text-sky-700 border-sky-200', text: 'text-sky-600', icon: BookOpen },
    { name: 'Achievements', color: 'rose-500', bg: 'bg-rose-50 text-rose-700 border-rose-200', text: 'text-rose-600', icon: TrendingUp },
  ];

  // Most popular skills (top 6)
  const skillFrequency: Record<string, number> = {};
  items.forEach(item => {
    item.skills?.forEach(skill => {
      skillFrequency[skill] = (skillFrequency[skill] || 0) + 1;
    });
  });

  const topSkills = Object.entries(skillFrequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  // Recent Ingestions
  const recentItems = [...items]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 4);

  return (
    <div id="dashboard-overview" className="space-y-6">
      {/* Header Greeting */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900">Digital Identity Workspace</h1>
          <p className="text-sm text-gray-500 mt-1">
            Your unified academic and professional ledger. Understood, categorized, and connected by AI.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            id="nav-to-ingest"
            onClick={() => onNavigate('ingest')}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition duration-150 shadow-xs"
          >
            + Ingest Document
          </button>
          <button
            id="nav-to-search"
            onClick={() => onNavigate('search')}
            className="px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl transition duration-150"
          >
            Smart Retrieval
          </button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Ingested Items</p>
            <h3 className="text-2xl font-bold text-gray-900 mt-0.5">{totalItems}</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Extracted Skills</p>
            <h3 className="text-2xl font-bold text-gray-900 mt-0.5">{totalSkills}</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
            <Share2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Knowledge Ties</p>
            <h3 className="text-2xl font-bold text-gray-900 mt-0.5">{totalConnections}</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Identity Integrity</p>
            <h3 className="text-2xl font-bold text-gray-900 mt-0.5">Verified</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Category Cards */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
            <h2 className="text-lg font-semibold text-gray-900 tracking-tight mb-4">Identity Ledger Categories</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {categories.map(cat => {
                const count = categoryCounts[cat.name as any] || 0;
                const Icon = cat.icon;
                return (
                  <div 
                    key={cat.name}
                    className={`p-4 rounded-xl border flex items-center justify-between ${cat.bg} hover:shadow-xs transition duration-150 cursor-pointer`}
                    onClick={() => onNavigate('timeline')}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-lg bg-white shadow-2xs">
                        <Icon className={`w-5 h-5 ${cat.text}`} />
                      </div>
                      <div>
                        <h4 className="font-medium text-sm text-gray-900">{cat.name}</h4>
                        <p className="text-xs text-gray-500 mt-0.5">{count} Ingested</p>
                      </div>
                    </div>
                    <div className="text-xs font-semibold px-2.5 py-1 bg-white rounded-full border border-gray-100 shadow-3xs">
                      {count > 0 ? `${Math.round((count / totalItems) * 100)}%` : '0%'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Ingestion History */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 tracking-tight">Recent Ingestions</h2>
              <button 
                onClick={() => onNavigate('timeline')}
                className="text-xs font-medium text-blue-600 hover:text-blue-800"
              >
                View Timeline
              </button>
            </div>
            <div className="divide-y divide-gray-50">
              {recentItems.length === 0 ? (
                <div className="py-8 text-center text-gray-400 text-sm">
                  No documents ingested yet. Upload your first certificate or resume to get started!
                </div>
              ) : (
                recentItems.map(item => {
                  const catConfig = categories.find(c => c.name === item.category) || { icon: FileText, text: 'text-gray-500' };
                  const Icon = catConfig.icon;
                  return (
                    <div 
                      key={item.id} 
                      onClick={() => onSelectItem(item)}
                      className="py-3.5 flex items-center justify-between hover:bg-gray-50/50 px-2 rounded-lg transition duration-150 cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 bg-gray-50 rounded-lg ${catConfig.text}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-medium text-sm text-gray-900">{item.title}</h4>
                          <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                            <span>{item.organization}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" />
                              {item.date}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs px-2.5 py-0.5 bg-gray-100 text-gray-600 font-medium rounded-full">
                          {item.category}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Sidebar panels */}
        <div className="space-y-6">
          {/* AI Knowledge Connect Highlight */}
          <div className="bg-slate-900 text-slate-100 p-6 rounded-2xl border border-slate-950 shadow-sm relative overflow-hidden">
            {/* Decorative Background Elements */}
            <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-blue-500 opacity-20 rounded-full"></div>
            <div className="absolute -left-4 -top-4 w-20 h-20 bg-blue-500 opacity-10 rounded-full"></div>

            <div className="relative z-10">
              <div className="text-[10px] text-blue-400 font-bold uppercase mb-2">AI Semantic Connector</div>
              <h3 className="text-lg font-bold text-white tracking-tight leading-snug">Sygma Career Intelligence</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Our AI relationship core maps how your work stacks up over time. It recognizes that learning <span className="text-white">React</span> and <span className="text-white">TypeScript</span> validates project competence, connecting certifications to industrial roles.
              </p>
              
              <div className="mt-4 space-y-2">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-slate-400">Identity Integrity:</span>
                  <span className="text-blue-400">92% Match Rate</span>
                </div>
                <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                  <div className="bg-blue-500 h-full w-[92%]"></div>
                </div>
              </div>

              <button 
                onClick={() => onNavigate('relationships')}
                className="mt-5 w-full bg-blue-600 text-white py-2 rounded-xl text-xs font-semibold hover:bg-blue-700 transition duration-150 shadow-xs"
              >
                Explore Knowledge Map
              </button>
            </div>
          </div>

          {/* Top Extracted Skills Badge cloud */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
            <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3">Dominant Skills</h2>
            <div className="flex flex-wrap gap-2">
              {topSkills.length === 0 ? (
                <div className="text-xs text-gray-400 py-4 w-full text-center">
                  Ingest credentials to auto-map skills
                </div>
              ) : (
                topSkills.map(([skill, count]) => (
                  <div 
                    key={skill}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 border border-gray-100 rounded-lg text-xs font-medium text-gray-700"
                  >
                    <span>{skill}</span>
                    <span className="w-4 h-4 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-[9px] font-bold">
                      {count}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
