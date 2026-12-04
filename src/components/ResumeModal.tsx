import { useEffect } from 'react';
import { EDUCATION, PORTFOLIO_PROFILE, PROJECTS } from '../data/portfolio';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ResumeModal({ isOpen, onClose }: ResumeModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-lg"
      role="dialog"
      aria-modal="true"
      aria-label="Resume Summary"
    >
      <div
        onClick={onClose}
        className="absolute inset-0 bg-surface-container-low/85"
      />
      <div className="relative w-full max-w-2xl rounded-lg bg-surface-container p-gutter-xl shadow-2xl flex flex-col gap-gutter-lg max-h-[85vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              {PORTFOLIO_PROFILE.name}
            </h2>
            <p className="font-body text-body-md text-lavender">
              B.Tech Artificial Intelligence &amp; Machine Learning · REVA University
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close resume summary"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-low text-on-surface transition-colors duration-state-change hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex flex-col gap-gutter-md text-body-md text-on-surface-variant">
          <div>
            <h3 className="font-headline text-title-lg text-on-surface mb-gutter-xs">
              Education
            </h3>
            <div className="flex flex-col gap-gutter-xs">
              {EDUCATION.map((item) => (
                <p key={item.id}>
                  {item.degree} — {item.institution}
                </p>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-headline text-title-lg text-on-surface mb-gutter-xs">
              Core Competencies
            </h3>
            <p>
              Python, React, JavaScript, HTML, CSS, Git, GitHub, AI, Machine Learning, Computer Vision (YOLO), Graphic Design, Video Editing
            </p>
          </div>

          <div>
            <h3 className="font-headline text-title-lg text-on-surface mb-gutter-xs">
              Key Projects
            </h3>
            <ul className="list-disc pl-gutter-lg flex flex-col gap-gutter-xs">
              {PROJECTS.map((project) => (
                <li key={project.id}>{project.title}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
