import { useCallback, useEffect, useRef, useState } from 'react';
import { ExternalLink, Github, X } from 'lucide-react';
import DecryptedText from './DecryptedText';
import projects from '@/data/projects.json';
import { localAsset } from '@/data/assets';

function ProjectVideo({ src, poster, title }) {
  return (
    <video
      src={localAsset(src)}
      poster={localAsset(poster)}
      className="project-media-content"
      playsInline
      controls
      preload="none"
      aria-label={`${title} project video. Use the player controls to play or resume.`}
    />
  );
}

function getProjectMedia(project) {
  const media = Array.isArray(project.media)
    ? project.media.slice(0, 3)
    : [
        ...(project.video ? [{ type: 'video', src: project.video, poster: project.image }] : []),
        ...(project.image ? [{ type: 'image', src: project.image }] : []),
      ];

  return [...media, ...Array(Math.max(0, 3 - media.length)).fill(null)];
}

function ImageLightbox({ image, onClose }) {
  useEffect(() => {
    if (!image) return undefined;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [image, onClose]);

  if (!image) return null;

  return (
    <div className="project-lightbox" onClick={onClose}>
      <div
        className="project-lightbox-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={image.alt}
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="project-lightbox-close" onClick={onClose} aria-label="Close image preview" autoFocus>
          <X size={22} />
        </button>
        <img src={localAsset(image.src)} alt={image.alt} />
      </div>
    </div>
  );
}

function ProjectGallery({ project, onImageClick }) {
  const media = getProjectMedia(project);

  return (
    <div className="project-gallery" role="group" aria-label={`${project.title} media gallery`}>
      {media.map((item, index) => (
        <div className={`project-media-slot project-media-slot-${index + 1}`} key={`${project._id}-media-${index}`}>
          {item?.type === 'video' && item.src ? (
            <ProjectVideo src={item.src} poster={item.poster || project.image} title={project.title} />
          ) : item?.src ? (
            <button
              type="button"
              className="project-media-open"
              onClick={() => onImageClick({ src: item.src, alt: item.alt || `${project.title} screenshot ${index + 1}` })}
              aria-label={`Open ${item.alt || `${project.title} screenshot ${index + 1}`} full size`}
            >
              <img
                src={localAsset(item.src)}
                alt={item.alt || `${project.title} screenshot ${index + 1}`}
                className="project-media-content"
                loading="lazy"
                decoding="async"
              />
            </button>
          ) : null}
        </div>
      ))}
    </div>
  );
}

export default function Projects() {
  const ref = useRef(null);
  const [activeImage, setActiveImage] = useState(null);
  const closeImage = useCallback(() => setActiveImage(null), []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.querySelectorAll('.reveal').forEach((item, index) => {
              setTimeout(() => item.classList.add('visible'), index * 150);
            });
          }
        });
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (!projects.length) return null;

  return (
    <section id="projects" className="py-16 sm:py-20 lg:py-24 relative theme-grid-background" ref={ref}>
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 xl:px-8">
        <div className="text-center mb-10 sm:mb-16 reveal">
          <h2 className="text-[clamp(2rem,9vw,3rem)] sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-none">
            <DecryptedText
              text="PROJECTS"
              animateOn="view"
              sequential
              revealDirection="start"
              className="text-primary glow-text"
              encryptedClassName="text-primary/40"
            />
          </h2>
          <p className="text-muted mt-4 text-sm tracking-wider uppercase">Featured Work</p>
        </div>

        <div className="space-y-6 sm:space-y-8">
          {projects.map((project, projectIndex) => {
            const tags = (project.tags || []).filter((tag) => tag && tag !== '[]');
            return (
              <article
                key={project._id}
                className={`project-card project-card-${project._id} reveal grid min-w-0 overflow-hidden rounded-2xl border border-glass/10 bg-black/35 shadow-[0_18px_60px_rgba(0,0,0,0.25)] lg:grid-cols-[65fr_35fr]`}
              >
                <ProjectGallery project={project} onImageClick={setActiveImage} />

                <div className="flex min-w-0 flex-col justify-center p-5 sm:p-7 lg:p-8">
                  <p className="mb-3 font-mono text-[0.65rem] uppercase tracking-[0.22em] text-primary/80">
                    Project {String(projectIndex + 1).padStart(2, '0')}
                  </p>
                  <h3 className="text-2xl font-bold leading-tight text-main sm:text-3xl">{project.title}</h3>
                  {project.description && (
                    <p className="mt-3 text-sm leading-6 text-muted">{project.description}</p>
                  )}

                  {project.highlights?.length > 0 && (
                    <div className="mt-4">
                      <p className="mb-2 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-muted/70">
                        Key features
                      </p>
                      <ul className="space-y-1.5 text-sm leading-5 text-muted">
                        {project.highlights.map((feature) => (
                          <li key={feature} className="flex items-start gap-2">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {tags.length > 0 && (
                    <div className="mt-4">
                      <p className="mb-2 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-muted/70">
                        Stack &amp; topics
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {tags.map((tag) => (
                          <span key={tag} className="rounded-full border border-glass/10 bg-glass/5 px-3 py-1.5 text-xs text-main">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-5 flex flex-wrap gap-3">
                    {project.github && (
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-glass/15 px-4 py-2.5 text-sm font-medium text-main transition-colors hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <Github size={16} /> GitHub
                      </a>
                    )}
                    {project.live && (
                      <a
                        href={project.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-[filter] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                      >
                        Live site <ExternalLink size={15} />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
      <ImageLightbox image={activeImage} onClose={closeImage} />
    </section>
  );
}
