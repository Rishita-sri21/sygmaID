import React, { useState } from 'react';
import { IdentityItem, CategoryType } from '../types';
import { 
  Calendar, 
  MapPin, 
  Award, 
  Briefcase, 
  BookOpen, 
  Layers, 
  TrendingUp, 
  FileText, 
  ExternalLink,
  ChevronRight,
  Filter
} from 'lucide-react';

interface JourneyTimelineProps {
  items: IdentityItem[];
  onSelectItem: (item: IdentityItem) => void;
}

export default function JourneyTimeline({ items, onSelectItem }: JourneyTimelineProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryType | 'All'>('All');

  const categories: { name: CategoryType; color: string; icon: any; bg: string; text: string }[] = [
    { name: 'Certifications', color: 'blue-500', bg: 'bg-blue-50 text-blue-700 border-blue-200', text: 'text-blue-600', icon: Award },
    { name: 'Projects', color: 'emerald-500', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', text: 'text-emerald-600', icon: Layers },
    { name: 'Internships', color: 'amber-500', bg: 'bg-amber-50 text-amber-700 border-amber-200', text: 'text-amber-600', icon: Briefcase },
    { name: 'Academics', color: 'sky-500', bg: 'bg-sky-50 text-sky-700 border-sky-200', text: 'text-sky-600', icon: BookOpen },
    { name: 'Achievements', color: 'rose-500', bg: 'bg-rose-50 text-rose-700 border-rose-200', text: 'text-rose-600', icon: TrendingUp },
  ];

  // Helper to extract year from YYYY-MM
  const getYear = (dateStr: string) => {
    if (!dateStr) return 2026;
    const match = dateStr.match(/^(\d{4})/);
    return match ? parseInt(match[1]) : 2026;
  };

  // Sort items chronologically
  const filteredItems = items
    .filter(item => selectedCategory === 'All' || item.category === selectedCategory)
    .sort((a, b) => b.date.localeCompare(a.date)); // descending dates

  // Group items by Year
  const itemsByYear: Record<number, IdentityItem[]> = {};
  filteredItems.forEach(item => {
    const y = getYear(item.date);
    if (!itemsByYear[y]) {
      itemsByYear[y] = [];
    }
    itemsByYear[y].push(item);
  });

  const sortedYears = Object.keys(itemsByYear)
    .map(Number)
    .sort((a, b) => b - a); // descending years

  const formatMonthYear = (dateStr: string) => {
    if (!dateStr) return '';
    try {
      const [year, month] = dateStr.split('-');
      if (!month) return year;
      const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
      const mIdx = parseInt(month, 10) - 1;
      return `${monthNames[mIdx]} ${year}`;
    } catch {
      return dateStr;
    }
  };

  return (
    <div id="journey-timeline" className="space-y-6">
      {/* Header and Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 tracking-tight">Digital Journey Timeline</h2>
          <p className="text-sm text-gray-500 mt-1">
            A linear progression of your academic and professional milestones. Click any card to expand original text logs.
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-1.5 items-center bg-gray-50 p-1 rounded-xl border border-gray-100 self-start sm:self-auto">
          <button
            id="filter-all-btn"
            onClick={() => setSelectedCategory('All')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              selectedCategory === 'All'
                ? 'bg-white text-gray-950 shadow-3xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            All Milestones
          </button>
          {categories.map(cat => (
            <button
              key={cat.name}
              id={`filter-${cat.name.toLowerCase()}-btn`}
              onClick={() => setSelectedCategory(cat.name)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                selectedCategory === cat.name
                  ? 'bg-blue-600 text-white shadow-3xs'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Main Timeline Graphic */}
      <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-xs relative">
        {filteredItems.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Calendar className="w-12 h-12 mx-auto text-gray-300 mb-3" />
            <p className="font-semibold text-gray-700">No Milestones Recorded</p>
            <p className="text-xs max-w-sm mx-auto mt-1">
              Select another category filter, or ingest more professional transcripts to chart this timeline!
            </p>
          </div>
        ) : (
          <div className="relative border-l-2 border-gray-100 pl-6 md:pl-10 ml-2 md:ml-6 space-y-12">
            {sortedYears.map((year) => (
              <div key={year} className="relative space-y-6">
                {/* Year Badge attached to the vertical line */}
                <div className="absolute -left-[35px] md:-left-[51px] top-0.5 bg-slate-900 text-white text-xs font-bold px-3 py-1 rounded-full border-4 border-white shadow-xs">
                  {year}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-8">
                  {itemsByYear[year].map((item) => {
                    const catConfig = categories.find(c => c.name === item.category) || {
                      icon: FileText,
                      bg: 'bg-gray-50 text-gray-700 border-gray-100',
                      text: 'text-gray-500'
                    };
                    const Icon = catConfig.icon;
                    return (
                      <div 
                        key={item.id}
                        onClick={() => onSelectItem(item)}
                        className="group relative bg-white border border-gray-100 hover:border-blue-200 rounded-2xl p-5 shadow-3xs hover:shadow-xs transition duration-200 cursor-pointer flex flex-col justify-between"
                      >
                        {/* Timeline Connector node dot */}
                        <div className="absolute -left-[33px] md:-left-[49px] top-5 w-4 h-4 rounded-full bg-white border-4 border-blue-600 transition group-hover:scale-125" />

                        <div>
                          {/* Top row */}
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-mono font-semibold text-gray-400 flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-blue-400" />
                              {formatMonthYear(item.date)}
                            </span>
                            <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${catConfig.bg}`}>
                              {item.category}
                            </span>
                          </div>

                          {/* Title */}
                          <h4 className="font-bold text-gray-950 mt-3 group-hover:text-blue-600 transition tracking-tight">
                            {item.title}
                          </h4>
                          <p className="text-xs font-medium text-gray-500 mt-1 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                            {item.organization}
                          </p>

                          {/* Description */}
                          <p className="text-xs text-gray-600 mt-2.5 leading-relaxed line-clamp-3">
                            {item.description}
                          </p>
                        </div>

                        {/* Footer - Skills tags and links */}
                        <div className="mt-4 pt-3.5 border-t border-gray-50 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap gap-1">
                            {item.skills?.slice(0, 3).map((skill, sIdx) => (
                              <span 
                                key={sIdx}
                                className="text-[9px] font-medium bg-gray-50 text-gray-500 border border-gray-100 px-1.5 py-0.5 rounded-sm"
                              >
                                {skill}
                              </span>
                            ))}
                            {(item.skills?.length || 0) > 3 && (
                              <span className="text-[9px] font-bold text-gray-400 px-1">
                                +{(item.skills?.length || 0) - 3} more
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] font-semibold text-blue-600 flex items-center gap-0.5 group-hover:translate-x-0.5 transition duration-150">
                            Details
                            <ChevronRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
