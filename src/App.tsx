import { FormEvent, useState } from 'react';
import { AtmosphericBackground } from './components/AtmosphericBackground';
import { NavDrawer } from './components/NavDrawer';
import { ProjectModal } from './components/ProjectModal';
import { ResilientImage } from './components/ResilientImage';
import { ResumeModal } from './components/ResumeModal';
import {
  EDUCATION,
  PORTFOLIO_PROFILE,
  PROFESSIONAL_INTERESTS,
  PROJECTS,
  ProjectItem,
  SKILL_GROUPS,
} from './data/portfolio';

function SocialIcon({ name }: { name: string }) {
  if (name === 'LinkedIn') {
    return (
      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    );
  }
  if (name === 'GitHub') {
    return (
      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
      </svg>
    );
  }
  return (
    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
    </svg>
  );
}

export default function App() {
  const [navOpen, setNavOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSent, setContactSent] = useState(false);

  const featuredProjects = PROJECTS.filter((p) => p.featured);
  const secondaryProjects = PROJECTS.filter((p) => !p.featured);

  const handleProjectInquire = (projectTitle: string) => {
    setSelectedProject(null);
    setContactMessage(`Hi Vishwanath, I'd love to see a walkthrough of "${projectTitle}".`);
    setContactSent(false);
    const contactEl = document.getElementById('contact');
    contactEl?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleContactSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setContactSent(true);
    setContactName('');
    setContactEmail('');
    setContactMessage('');
  };

  return (
    <div className="min-h-screen relative overflow-x-hidden bg-surface">
      <AtmosphericBackground />

      <NavDrawer isOpen={navOpen} onClose={() => setNavOpen(false)} />
      <ResumeModal isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onInquire={handleProjectInquire}
      />

      {/* Main Content Container */}
      <main className="relative z-10 flex flex-col gap-section py-gutter-xl lg:py-gutter-2xl">
        {/* SECTION 1: HERO SPLIT-SCREEN CONTAINER (90% width, 48% / 52% split) */}
        <section id="hero" className="w-[90%] max-w-[1200px] mx-auto">
          <div className="rounded-lg overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-[48%_52%] bg-primary">
            {/* Left Section (~48%): Muted Blue-Purple Editorial Column */}
            <div className="relative bg-primary px-gutter-xl py-gutter-xl lg:px-gutter-2xl lg:py-gutter-2xl flex flex-col justify-between min-h-[540px] lg:min-h-[640px]">
              {/* Top-left: VN Logo + Mobile Top-Right Nav */}
              <header className="flex items-center justify-between">
                <a
                  href="#hero"
                  className="font-display text-title-lg tracking-tight text-on-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm whitespace-nowrap shrink-0"
                >
                  {PORTFOLIO_PROFILE.monogram}
                </a>

                {/* Mobile-only Resume & Hamburger (visible below lg) */}
                <div className="flex lg:hidden items-center gap-gutter-md">
                  <button
                    type="button"
                    onClick={() => setResumeOpen(true)}
                    className="font-label text-label-lg text-on-primary hover:text-lavender transition-colors whitespace-nowrap shrink-0"
                  >
                    Resume
                  </button>
                  <button
                    type="button"
                    onClick={() => setNavOpen(true)}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    aria-label="Open navigation menu"
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      menu
                    </span>
                  </button>
                </div>
              </header>

              {/* Center Content with Left Vertical Arrow */}
              <div className="relative my-gutter-2xl lg:my-0 flex items-center gap-gutter-lg">
                {/* Minimal vertical downward arrow on the left side */}
                <a
                  href="#about"
                  aria-label="Scroll down to About Me"
                  className="hidden sm:flex flex-col items-center text-on-primary opacity-80 hover:opacity-100 transition-opacity shrink-0"
                >
                  <svg
                    width="14"
                    height="56"
                    viewBox="0 0 14 56"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <line x1="7" y1="0" x2="7" y2="53" stroke="currentColor" strokeWidth="1.5" />
                    <path
                      d="M2 48L7 54L12 48"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>

                <div className="flex flex-col gap-gutter-md">
                  <p className="font-title text-title-md text-on-primary">
                    {PORTFOLIO_PROFILE.role}
                  </p>
                  <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-primary text-balance">
                    {PORTFOLIO_PROFILE.name}
                  </h1>
                  <p className="font-body text-body-md text-on-primary text-pretty max-w-md">
                    {PORTFOLIO_PROFILE.heroBio}
                  </p>

                  <div className="pt-gutter-sm">
                    <a
                      href="#projects"
                      className="group inline-flex items-center gap-gutter-sm text-on-primary font-label text-label-lg transition-opacity duration-state-change ease-state-change hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm whitespace-nowrap shrink-0"
                    >
                      <span>Explore my portfolio</span>
                      <span
                        className="material-symbols-outlined text-[18px] transition-transform duration-state-change group-hover:translate-x-1"
                        aria-hidden="true"
                      >
                        arrow_forward
                      </span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Bottom: Follow me + Social Icons */}
              <footer className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-primary">Follow me:</span>
                <div className="flex items-center gap-gutter-md">
                  {PORTFOLIO_PROFILE.socials.map((social) => (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.ariaLabel}
                      className="text-on-primary hover:text-lavender transition-colors p-gutter-xs first:-ml-gutter-xs"
                    >
                      <SocialIcon name={social.name} />
                    </a>
                  ))}
                </div>
              </footer>
            </div>

            {/* Right Section (~52%): Full-Bleed Editorial Portrait + Top-Right Nav */}
            <div className="relative bg-lavender min-h-[420px] lg:min-h-[640px]">
              <ResilientImage
                src={PORTFOLIO_PROFILE.portraitUrl}
                alt={PORTFOLIO_PROFILE.portraitAlt}
                fallbackTitle={PORTFOLIO_PROFILE.name}
                fallbackIcon="portrait"
                className="w-full h-full object-cover object-top"
              />

              {/* Desktop Top-Right Navigation (Resume + Hamburger) */}
              <div className="hidden lg:flex items-center gap-gutter-md absolute top-gutter-xl right-gutter-xl z-20 rounded-full bg-surface/85 px-gutter-md py-gutter-xs shadow-md">
                <button
                  type="button"
                  onClick={() => setResumeOpen(true)}
                  className="font-label text-label-lg text-on-surface hover:text-lavender transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm px-gutter-xs whitespace-nowrap shrink-0"
                >
                  Resume
                </button>
                <button
                  type="button"
                  onClick={() => setNavOpen(true)}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full text-on-surface hover:bg-surface-container-high transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  aria-label="Open navigation menu"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    menu
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: ABOUT ME */}
        <section id="about" className="w-[90%] max-w-[1200px] mx-auto">
          <div className="rounded-lg bg-surface-container-low p-gutter-xl lg:p-gutter-2xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            <div className="lg:col-span-5 flex flex-col gap-gutter-sm">
              <span className="font-label text-label-md text-lavender">01 · About Me</span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface text-balance">
                Bridging intelligent systems with thoughtful design.
              </h2>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
              <p className="font-body text-body-lg text-on-surface-variant text-pretty">
                I am currently pursuing a B.Tech in Artificial Intelligence and Machine Learning at REVA University, Bengaluru, building on a strong hardware and systems foundation from my Diploma in Electronics and Communication Engineering.
              </p>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                My work sits at the intersection of machine learning, full-stack software development, and visual storytelling—combining analytical rigor with clean editorial interfaces, graphic design, and video editing.
              </p>

              <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">
                  Professional Interests
                </span>
                <div className="flex flex-wrap gap-gutter-sm">
                  {PROFESSIONAL_INTERESTS.map((interest) => (
                    <span
                      key={interest}
                      className="inline-flex items-center px-gutter-md py-gutter-xs rounded-full bg-surface-container text-on-surface font-label text-label-md whitespace-nowrap"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: TECHNICAL SKILLS */}
        <section id="skills" className="w-[90%] max-w-[1200px] mx-auto flex flex-col gap-gutter-xl">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-lavender">02 · Technical Skills</span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
              Tools, Languages &amp; Craft
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {SKILL_GROUPS.map((group) => (
              <article
                key={group.id}
                className="h-full rounded-lg bg-surface-container-low p-gutter-xl flex flex-col gap-gutter-md"
              >
                <header className="flex items-center gap-gutter-sm">
                  <span
                    className="material-symbols-outlined text-lavender text-[22px]"
                    aria-hidden="true"
                  >
                    {group.icon}
                  </span>
                  <h3 className="font-headline text-title-lg text-on-surface">{group.title}</h3>
                </header>
                <p className="font-body text-body-md text-on-surface-variant">
                  {group.description}
                </p>
                <div className="flex flex-wrap gap-gutter-sm pt-gutter-xs">
                  {group.skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center px-gutter-md py-gutter-xs rounded-full bg-surface-container text-on-surface font-label text-label-md whitespace-nowrap"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* SECTION 4: SELECTED PROJECTS */}
        <section id="projects" className="w-[90%] max-w-[1200px] mx-auto flex flex-col gap-gutter-xl">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-lavender">03 · Selected Projects</span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
              Featured Engineering &amp; Product Work
            </h2>
          </div>

          {/* Top Row: 2 Featured Projects */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
            {featuredProjects.map((project) => (
              <article
                key={project.id}
                className="h-full rounded-lg bg-surface-container-low overflow-hidden shadow-xl flex flex-col justify-between"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    aria-label={`Preview ${project.title}`}
                    className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <ResilientImage
                      src={project.imageUrl}
                      alt={project.imageAlt}
                      fallbackTitle={project.title}
                      fallbackIcon={project.fallbackIcon}
                      className="w-full h-56 object-cover"
                    />
                  </button>
                  <div className="p-gutter-xl flex flex-col gap-gutter-md">
                    <header className="flex flex-col gap-gutter-xs">
                      <h3 className="font-headline text-title-lg text-on-surface">
                        {project.title}
                      </h3>
                      <p className="font-label text-label-md text-lavender">{project.stack}</p>
                    </header>
                    <p className="font-body text-body-md text-on-surface-variant text-pretty">
                      {project.description}
                    </p>
                  </div>
                </div>

                <footer className="px-gutter-xl pb-gutter-xl pt-gutter-xs flex items-center gap-gutter-lg">
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-on-surface hover:text-lavender transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>GitHub</span>
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      open_in_new
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-lavender hover:text-on-surface transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
                  >
                    <span>Live Demo</span>
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </button>
                </footer>
              </article>
            ))}
          </div>

          {/* Bottom Row: 3 Projects */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {secondaryProjects.map((project) => (
              <article
                key={project.id}
                className="h-full rounded-lg bg-surface-container-low overflow-hidden shadow-xl flex flex-col justify-between"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    aria-label={`Preview ${project.title}`}
                    className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <ResilientImage
                      src={project.imageUrl}
                      alt={project.imageAlt}
                      fallbackTitle={project.title}
                      fallbackIcon={project.fallbackIcon}
                      className="w-full h-44 object-cover"
                    />
                  </button>
                  <div className="p-gutter-xl flex flex-col gap-gutter-sm">
                    <header className="flex flex-col gap-gutter-xs">
                      <h3 className="font-headline text-title-lg text-on-surface">
                        {project.title}
                      </h3>
                      <p className="font-label text-label-md text-lavender">{project.stack}</p>
                    </header>
                    <p className="font-body text-body-md text-on-surface-variant text-pretty">
                      {project.description}
                    </p>
                  </div>
                </div>

                <footer className="px-gutter-xl pb-gutter-xl pt-gutter-xs flex items-center gap-gutter-lg">
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-on-surface hover:text-lavender transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>GitHub</span>
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      open_in_new
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-lavender hover:text-on-surface transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
                  >
                    <span>Live Demo</span>
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </button>
                </footer>
              </article>
            ))}
          </div>
        </section>

        {/* SECTION 5: EDUCATION */}
        <section id="education" className="w-[90%] max-w-[1200px] mx-auto flex flex-col gap-gutter-xl">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-lavender">04 · Education</span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
              Academic Foundation
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
            {EDUCATION.map((item) => (
              <article
                key={item.id}
                className="h-full rounded-lg bg-surface-container-low p-gutter-xl shadow-xl flex flex-col gap-gutter-md"
              >
                <header className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-lavender">{item.kicker}</span>
                  <h3 className="font-headline text-title-lg text-on-surface">{item.degree}</h3>
                  <p className="font-title text-title-md text-on-surface-variant">
                    {item.institution}
                  </p>
                </header>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* SECTION 6: CONTACT */}
        <section id="contact" className="w-[90%] max-w-[1200px] mx-auto">
          <div className="rounded-lg bg-surface-container-low p-gutter-xl lg:p-gutter-2xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            <div className="lg:col-span-5 flex flex-col gap-gutter-md">
              <span className="font-label text-label-md text-lavender">05 · Contact</span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface text-balance">
                Let&apos;s build something meaningful.
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Open to AI/ML internships, software engineering collaborations, and creative design projects.
              </p>

              <div className="flex flex-col gap-gutter-sm pt-gutter-sm">
                <a
                  href={`mailto:${PORTFOLIO_PROFILE.email}`}
                  className="inline-flex items-center gap-gutter-sm font-body text-body-md text-on-surface hover:text-lavender transition-colors"
                >
                  <span
                    className="material-symbols-outlined text-[18px] text-lavender"
                    aria-hidden="true"
                  >
                    mail
                  </span>
                  <span>{PORTFOLIO_PROFILE.email}</span>
                </a>
                <div className="inline-flex items-center gap-gutter-sm font-body text-body-md text-on-surface-variant">
                  <span
                    className="material-symbols-outlined text-[18px] text-lavender"
                    aria-hidden="true"
                  >
                    location_on
                  </span>
                  <span>{PORTFOLIO_PROFILE.institution}</span>
                </div>
              </div>

              <div className="flex items-center gap-gutter-md pt-gutter-sm">
                {PORTFOLIO_PROFILE.socials.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-label text-label-lg text-lavender hover:text-on-surface transition-colors whitespace-nowrap shrink-0"
                  >
                    {social.name}
                  </a>
                ))}
              </div>
            </div>

            <form onSubmit={handleContactSubmit} className="lg:col-span-7 flex flex-col gap-gutter-md">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs w-full">
                  <span className="font-label text-label-lg text-on-surface">Full name</span>
                  <input
                    type="text"
                    name="name"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full rounded-md bg-surface border border-outline-variant px-gutter-md py-gutter-md text-body-md text-on-surface placeholder-on-surface-variant focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none transition-colors"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs w-full">
                  <span className="font-label text-label-lg text-on-surface">Email</span>
                  <div className="relative flex items-center">
                    <span
                      aria-hidden="true"
                      className="material-symbols-outlined absolute left-gutter-md text-on-surface-variant text-[18px] pointer-events-none"
                    >
                      mail
                    </span>
                    <input
                      type="email"
                      name="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="you@domain.com"
                      inputMode="email"
                      className="w-full rounded-md bg-surface border border-outline-variant pl-10 pr-gutter-md py-gutter-md text-body-md text-on-surface placeholder-on-surface-variant focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none transition-colors"
                    />
                  </div>
                </label>
              </div>

              <label className="flex flex-col gap-gutter-xs w-full">
                <span className="font-label text-label-lg text-on-surface">Message</span>
                <textarea
                  name="message"
                  rows={4}
                  required
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="Tell me about your project or opportunity..."
                  className="w-full rounded-md bg-surface border border-outline-variant px-gutter-md py-gutter-md text-body-md text-on-surface placeholder-on-surface-variant focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none transition-colors resize-none"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-xs">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-lavender text-on-lavender font-label text-label-lg transition-transform duration-state-change ease-state-change hover:opacity-90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent whitespace-nowrap shrink-0"
                >
                  Send Message
                </button>

                {contactSent && (
                  <p role="status" className="font-body text-body-md text-success">
                    Thank you — your message has been noted.
                  </p>
                )}
              </div>
            </form>
          </div>
        </section>

        {/* Minimal Footer */}
        <footer className="w-[90%] max-w-[1200px] mx-auto pt-gutter-md pb-gutter-xl flex flex-col sm:flex-row items-center justify-between gap-gutter-md border-t border-outline-variant">
          <span className="font-body text-body-md text-on-surface-variant">
            Vishwanath Nagasanavar · B.Tech AIML, REVA University
          </span>
          <a
            href="#hero"
            className="font-label text-label-lg text-lavender hover:text-on-surface transition-colors whitespace-nowrap shrink-0"
          >
            Back to top
          </a>
        </footer>
      </main>
    </div>
  );
}
