import React, { useState } from 'react';
import { BookmarkCheck, BookmarkPlus, ExternalLink, Search } from 'lucide-react';
import type { OpportunityItem, StudentProfile } from '../types/career';

interface OpportunitiesViewProps {
  profile: StudentProfile;
  opportunities: OpportunityItem[];
  onToggleTrack: (opportunityId: string) => void;
}

type CategoryFilter = 'All' | OpportunityItem['category'];

const CATEGORIES: CategoryFilter[] = ['All', 'Hackathon', 'Scholarship', 'Internship', 'Competition'];

export function OpportunitiesView({ profile, opportunities, onToggleTrack }: OpportunitiesViewProps) {
  const [filter, setFilter] = useState<CategoryFilter>('All');
  const [query, setQuery] = useState('');

  const filtered = opportunities.filter((opp) => {
    const matchesCat = filter === 'All' || opp.category === filter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      opp.title.toLowerCase().includes(q) ||
      opp.organizer.toLowerCase().includes(q) ||
      opp.eligibility.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const trackedCount = opportunities.filter((o) => o.tracked).length;

  return (
    <div className="space-y-8">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-medium text-blue-700">05. Discover Opportunities</p>
            <h2 className="text-2xl font-bold text-slate-950 tracking-tight">
              Hackathons, Scholarships & Internships in One Place
            </h2>
            <p className="text-sm text-slate-600">
              Matched to {profile.name} ({profile.stage}). Tracked opportunities sync directly with your Weekly AI Career Agent so deadlines never catch you off guard.
            </p>
          </div>
          <p className="text-sm font-medium text-slate-700 font-mono-tabular shrink-0">
            {trackedCount} tracked · {opportunities.length} curated
          </p>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-4 border-t border-slate-100">
          <div
            role="group"
            aria-label="Filter opportunities by category"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  filter === cat
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search hackathons, AICTE, SIH..."
              className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-700"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-base font-semibold text-slate-900">No opportunities match that filter.</p>
          <button
            type="button"
            onClick={() => {
              setFilter('All');
              setQuery('');
            }}
            className="px-4 py-2 text-sm font-semibold text-blue-700 hover:underline"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((opp) => {
            const urgent = opp.daysLeft <= 7;
            return (
              <article
                key={opp.id}
                className={`bg-white rounded-xl border p-6 flex flex-col justify-between space-y-5 ${
                  opp.tracked ? 'border-blue-700/60' : 'border-slate-200'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-2 text-slate-500">
                      <span className="font-semibold text-slate-800">{opp.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{opp.organizer}</span>
                    </div>
                    <span
                      className={`font-mono-tabular font-semibold ${
                        urgent ? 'text-amber-700' : 'text-slate-600'
                      }`}
                    >
                      {opp.daysLeft === 1 ? '1 day left' : `${opp.daysLeft} days`}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-950">{opp.title}</h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Eligibility: {opp.eligibility} · Deadline: {opp.deadline}
                    </p>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed">{opp.fitReason}</p>

                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <span className="block text-xs font-semibold text-slate-700">Readiness Checklist</span>
                    <ul className="space-y-1.5 text-xs text-slate-600">
                      {opp.prepChecklist.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="font-mono-tabular text-slate-400">0{idx + 1}.</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleTrack(opp.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
                      opp.tracked
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-blue-700 text-white hover:bg-blue-800'
                    }`}
                  >
                    {opp.tracked ? (
                      <>
                        <BookmarkCheck className="w-4 h-4" aria-hidden="true" />
                        <span>Tracked in Weekly Agent</span>
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="w-4 h-4" aria-hidden="true" />
                        <span>Track Opportunity</span>
                      </>
                    )}
                  </button>

                  <a
                    href={opp.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-blue-700"
                  >
                    <span>Official Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
