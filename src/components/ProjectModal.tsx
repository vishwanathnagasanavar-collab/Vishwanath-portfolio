import { useEffect, useState } from 'react';
import { ProjectItem } from '../data/portfolio';
import { ResilientImage } from './ResilientImage';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onInquire: (projectTitle: string) => void;
}

export function ProjectModal({ project, onClose, onInquire }: ProjectModalProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'architecture'>('overview');

  useEffect(() => {
    setActiveTab('overview');
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-lg"
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
    >
      <div
        onClick={onClose}
        className="absolute inset-0 bg-surface-container-low/85"
      />
      <div className="relative w-full max-w-2xl rounded-lg bg-surface-container overflow-hidden shadow-2xl flex flex-col max-h-[88vh]">
        <div className="relative h-56 sm:h-64 w-full shrink-0 bg-surface-container-low">
          <ResilientImage
            src={project.imageUrl}
            alt={project.imageAlt}
            fallbackTitle={project.title}
            fallbackIcon={project.fallbackIcon}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project preview"
            className="absolute top-gutter-md right-gutter-md inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface/85 text-on-surface hover:bg-surface transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="p-gutter-xl flex flex-col gap-gutter-md overflow-y-auto">
          <header className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-lavender">{project.stack}</span>
            <h2 className="font-headline text-headline-md text-on-surface text-balance">
              {project.title}
            </h2>
          </header>

          <div className="inline-flex items-center gap-1 p-1 rounded-md bg-surface-container-low self-start">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`px-3 py-1.5 rounded-sm font-label text-label-md transition-colors duration-state-change whitespace-nowrap shrink-0 ${
                activeTab === 'overview'
                  ? 'bg-surface-container-high text-on-surface'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('architecture')}
              className={`px-3 py-1.5 rounded-sm font-label text-label-md transition-colors duration-state-change whitespace-nowrap shrink-0 ${
                activeTab === 'architecture'
                  ? 'bg-surface-container-high text-on-surface'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Architecture &amp; Highlights
            </button>
          </div>

          {activeTab === 'overview' ? (
            <div className="flex flex-col gap-gutter-md">
              <p className="font-body text-body-lg text-on-surface-variant text-pretty">
                {project.description}
              </p>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                {project.architectureSummary}
              </p>
            </div>
          ) : (
            <ul className="list-disc pl-gutter-lg flex flex-col gap-gutter-sm font-body text-body-md text-on-surface-variant">
              {project.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
          )}

          <footer className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-md border-t border-outline-variant">
            <div className="flex items-center gap-gutter-lg">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-on-surface hover:text-lavender transition-colors"
                >
                  <span>GitHub</span>
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    open_in_new
                  </span>
                </a>
              )}
              {project.liveDemoUrl && (
                <a
                  href={project.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-lavender hover:text-on-surface transition-colors"
                >
                  <span>Live URL</span>
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    open_in_new
                  </span>
                </a>
              )}
            </div>

            <button
              type="button"
              onClick={() => onInquire(project.title)}
              className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-md bg-lavender text-on-lavender font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span>Request Walkthrough</span>
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </footer>
        </div>
      </div>
    </div>
  );
}
