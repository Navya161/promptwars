import React, { useState } from 'react';
import { CheckSquare, ExternalLink, FolderTree, Hammer, Loader2, Plus, Square } from 'lucide-react';
import type { CareerPathOption, LearningResource, ProjectIdea, StudentProfile } from '../types/career';

interface SkillsProjectsViewProps {
  profile: StudentProfile;
  selectedCareer: CareerPathOption;
  resources: LearningResource[];
  projects: ProjectIdea[];
  generatingProjectId: string | null;
  projectError: string | null;
  onToggleResource: (resourceId: string) => void;
  onGenerateBlueprint: (project: ProjectIdea) => Promise<void>;
  onAddCustomProject: (title: string, problem: string) => Promise<void>;
}

export function SkillsProjectsView({
  profile,
  selectedCareer,
  resources,
  projects,
  generatingProjectId,
  projectError,
  onToggleResource,
  onGenerateBlueprint,
  onAddCustomProject,
}: SkillsProjectsViewProps) {
  const [customTitle, setCustomTitle] = useState('');
  const [customProblem, setCustomProblem] = useState('');
  const [isAddingCustom, setIsAddingCustom] = useState(false);

  const completedResources = resources.filter((r) => r.completed).length;

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    setIsAddingCustom(true);
    try {
      await onAddCustomProject(
        customTitle.trim(),
        customProblem.trim() || 'Practical student-built tool solving an everyday campus or study bottleneck.'
      );
      setCustomTitle('');
      setCustomProblem('');
    } finally {
      setIsAddingCustom(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-6 border-b border-slate-200 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-medium text-blue-700">03. Learn & Upskill</span>
              <span className="font-mono-tabular">
                {completedResources}/{resources.length} completed
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-950">Curated Free Learning Plan</h2>
            <p className="text-sm text-slate-600">
              Focused resources matched to {profile.stage} without paying for pricey coaching bundles.
            </p>
          </div>

          <div className="p-6 bg-slate-50/70 border-b border-slate-200">
            <span className="block text-xs font-semibold text-slate-700 mb-1">
              Target Core Skills for {selectedCareer.title}
            </span>
            <p className="text-xs text-slate-600 leading-relaxed">
              {selectedCareer.coreSkills.join(' · ')}
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {resources.map((res) => (
              <div key={res.id} className="p-5 flex items-start gap-3.5 hover:bg-slate-50/60 transition-colors">
                <button
                  type="button"
                  onClick={() => onToggleResource(res.id)}
                  aria-label={`Mark ${res.title} as ${res.completed ? 'incomplete' : 'complete'}`}
                  className="mt-0.5 text-slate-500 hover:text-blue-700 shrink-0"
                >
                  {res.completed ? (
                    <CheckSquare className="w-5 h-5 text-emerald-700" />
                  ) : (
                    <Square className="w-5 h-5" />
                  )}
                </button>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3
                      className={`text-sm font-semibold ${
                        res.completed ? 'line-through text-slate-400' : 'text-slate-950'
                      }`}
                    >
                      {res.title}
                    </h3>
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-blue-700 hover:underline inline-flex items-center gap-1 shrink-0"
                    >
                      <span>Open</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                  <p className="text-xs text-slate-500">
                    {res.provider} · {res.format} · {res.duration}
                  </p>
                  <p className="text-xs text-slate-600">
                    Skill: <span className="font-medium text-slate-800">{res.skillCovered}</span> · {res.stageFit}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="space-y-1">
              <p className="text-xs font-medium text-blue-700">04. Build & Showcase</p>
              <h2 className="text-xl font-bold text-slate-950">AI Project Planner & GitHub Portfolio</h2>
              <p className="text-sm text-slate-600">
                Real projects separate builders from passive tutorial watchers. Generate an actionable build blueprint for any project below or pitch your own idea.
              </p>
            </div>

            <form onSubmit={handleAddProject} className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-12 gap-3">
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="Custom project idea (e.g., Telugu Study Flashcards)"
                className="sm:col-span-5 px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-700"
              />
              <input
                type="text"
                value={customProblem}
                onChange={(e) => setCustomProblem(e.target.value)}
                placeholder="Who does it help?"
                className="sm:col-span-4 px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-700"
              />
              <button
                type="submit"
                disabled={isAddingCustom || !customTitle.trim()}
                className="sm:col-span-3 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
              >
                {isAddingCustom ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Plus className="w-4 h-4" aria-hidden="true" />
                )}
                <span>Plan Idea</span>
              </button>
            </form>

            {projectError && (
              <div role="alert" className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
                {projectError}
              </div>
            )}
          </div>

          <div className="space-y-4">
            {projects.map((project) => {
              const isGenerating = generatingProjectId === project.id;
              return (
                <article key={project.id} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-slate-800">{project.level}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{project.estimatedTime}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.stack.join(' / ')}</span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-950">{project.title}</h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{project.problemSolved}</p>
                    </div>

                    <button
                      type="button"
                      disabled={isGenerating}
                      onClick={() => onGenerateBlueprint(project)}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-slate-900 hover:bg-slate-50 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                          <span>Drafting Plan...</span>
                        </>
                      ) : (
                        <>
                          <Hammer className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{project.blueprint ? 'Refresh Blueprint' : 'Generate Build Blueprint'}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {project.blueprint && (
                    <div className="pt-4 border-t border-slate-200 space-y-4 text-sm">
                      <div>
                        <span className="block text-xs font-semibold text-slate-700">MVP Scope</span>
                        <p className="mt-1 text-slate-700 leading-relaxed">{project.blueprint.mvpScope}</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                        <div className="md:col-span-8 space-y-2">
                          <span className="block text-xs font-semibold text-slate-700">5-Step Build Checklist</span>
                          <ol className="space-y-1.5 text-xs text-slate-700">
                            {project.blueprint.buildSteps.map((step, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="font-mono-tabular text-blue-700 font-semibold shrink-0">
                                  0{idx + 1}.
                                </span>
                                <span className="leading-relaxed">{step}</span>
                              </li>
                            ))}
                          </ol>
                        </div>

                        <div className="md:col-span-4 space-y-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                            <FolderTree className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Starter Files</span>
                          </span>
                          <ul className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 font-mono-tabular text-xs text-slate-700 space-y-1">
                            {project.blueprint.folderStructure.map((file, idx) => (
                              <li key={idx}>{file}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1.5 text-xs">
                        <p className="text-slate-800">
                          <span className="font-semibold">GitHub README Pitch: </span>
                          {project.blueprint.githubPitch}
                        </p>
                        <p className="text-slate-600">
                          <span className="font-semibold text-slate-800">Live Demo Tip: </span>
                          {project.blueprint.demoTip}
                        </p>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
