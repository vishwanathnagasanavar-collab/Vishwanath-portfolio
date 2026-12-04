import { useEffect } from 'react';
import {
  EDUCATION,
  EducationItem,
  PORTFOLIO_PROFILE,
  PROJECTS,
  ProjectItem,
  SKILL_GROUPS,
  SkillGroup,
} from '../data/portfolio';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile?: {
    name: string;
    role: string;
    institution: string;
    resumeFile?: string;
  };
  education?: EducationItem[];
  skillGroups?: SkillGroup[];
  projects?: ProjectItem[];
}

export function ResumeModal({
  isOpen,
  onClose,
  profile = PORTFOLIO_PROFILE,
  education = EDUCATION,
  skillGroups = SKILL_GROUPS,
  projects = PROJECTS,
}: ResumeModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const competencyList = skillGroups.flatMap((g) => g.skills).join(', ');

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
              {profile.name}
            </h2>
            <p className="font-body text-body-md text-lavender">
              {profile.role} · {profile.institution}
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
              {education.map((item) => (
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
              {competencyList ||
                'Python, React, JavaScript, HTML, CSS, Git, GitHub, AI, Machine Learning, Computer Vision (YOLO), Graphic Design, Video Editing'}
            </p>
          </div>

          <div>
            <h3 className="font-headline text-title-lg text-on-surface mb-gutter-xs">
              Key Projects
            </h3>
            <ul className="list-disc pl-gutter-lg flex flex-col gap-gutter-xs">
              {projects.map((project) => (
                <li key={project.id}>{project.title}</li>
              ))}
            </ul>
          </div>

          {profile.resumeFile && (
            <div className="pt-gutter-sm border-t border-outline-variant flex items-center justify-end">
              <a
                href={profile.resumeFile}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-lavender hover:text-on-surface transition-colors"
              >
                <span>View Resume PDF</span>
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  open_in_new
                </span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
