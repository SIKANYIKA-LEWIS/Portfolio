// Close Bootstrap mobile nav when a nav link is clicked
const navMenu = document.getElementById('navMenu');
if (navMenu) {
  navMenu.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      const instance = bootstrap.Collapse.getInstance(navMenu);
      if (instance) instance.hide();
    });
  });
}

// Footer year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Navbar shadow on scroll
const nav = document.getElementById('mainNav');
const backToTop = document.getElementById('backToTop');
function handleScroll() {
  const scrolled = window.scrollY > 10;
  if (nav) nav.classList.toggle('scrolled', scrolled);
  if (backToTop) backToTop.classList.toggle('show', window.scrollY > 500);
}
window.addEventListener('scroll', handleScroll, { passive: true });
handleScroll();

if (backToTop) {
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// Projects (loaded from content/projects.json for easy CMS editing)
const projectGrid = document.getElementById('projectGrid');

const previewMarks = {
  dashboard: '▦',
  excel: 'X',
  payroll: 'P',
  website: '</>',
  image: '▧',
};

function safeProjectLink(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value.trim(), window.location.href);
    return ['http:', 'https:'].includes(url.protocol) ? value.trim() : null;
  } catch {
    return null;
  }
}

function createProjectLink(label, value, iconClass) {
  const href = safeProjectLink(value);
  if (!href) return null;

  const link = document.createElement('a');
  link.className = 'project-link';
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';

  if (iconClass) {
    const icon = document.createElement('i');
    icon.className = iconClass + ' me-1';
    link.append(icon);
  }
  link.append(document.createTextNode(label));
  return link;
}

function createProjectCard(project) {
  const col = document.createElement('div');
  col.className = 'col-md-6 col-xl-4';

  const card = document.createElement('article');
  card.className = 'project-card';

  const previewType = Object.hasOwn(previewMarks, project.preview_type)
    ? project.preview_type
    : 'website';

  const preview = document.createElement('div');
  preview.className = `project-preview ${previewType}-preview`;

  const placeholder = document.createElement('span');
  placeholder.className = 'project-preview-mark';
  placeholder.setAttribute('aria-hidden', 'true');
  placeholder.textContent = previewMarks[previewType];
  preview.append(placeholder);

  if (typeof project.image === 'string' && project.image.trim()) {
    const image = document.createElement('img');
    image.className = 'project-image';
    image.src = project.image.trim();
    image.alt = `${project.title || 'Project'} preview`;
    image.loading = 'lazy';
    image.addEventListener('error', () => image.remove(), { once: true });
    preview.append(image);
  }

  const info = document.createElement('div');
  info.className = 'project-info';

  if (typeof project.category === 'string' && project.category.trim()) {
    const category = document.createElement('span');
    category.className = 'project-tag';
    category.textContent = project.category.trim();
    info.append(category);
  }

  const title = document.createElement('h3');
  title.textContent = typeof project.title === 'string' && project.title.trim() ? project.title : 'Untitled project';
  info.append(title);

  if (typeof project.description === 'string' && project.description.trim()) {
    const description = document.createElement('p');
    description.textContent = project.description.trim();
    info.append(description);
  }

  const links = document.createElement('div');
  links.className = 'project-links';
  const demoLink = createProjectLink('Live Demo', project.demo_url, 'bi bi-box-arrow-up-right');
  const sourceLink = createProjectLink('Source Code', project.source_url, 'bi bi-github');
  if (demoLink) links.append(demoLink);
  if (sourceLink) links.append(sourceLink);
  if (links.childElementCount) info.append(links);

  card.append(preview, info);
  col.append(card);
  return col;
}

function showProjectsMessage(message, isError) {
  projectGrid.replaceChildren();
  const col = document.createElement('div');
  col.className = 'col-12';
  const p = document.createElement('div');
  p.className = 'projects-status' + (isError ? ' error' : '');
  p.textContent = message;
  col.append(p);
  projectGrid.append(col);
}

async function loadProjects() {
  if (!projectGrid) return;

  try {
    const response = await fetch('content/projects.json', { cache: 'no-store' });
    if (!response.ok) throw new Error(`Project data request failed (${response.status})`);

    const data = await response.json();
    if (!Array.isArray(data.projects)) throw new Error('Project data must contain a projects list');

    projectGrid.replaceChildren();

    if (data.projects.length === 0) {
      showProjectsMessage("New projects are being added. In the meantime, feel free to get in touch.");
      return;
    }

    data.projects.forEach((project) => {
      if (project && typeof project === 'object') {
        projectGrid.append(createProjectCard(project));
      }
    });
  } catch (error) {
    console.error('Unable to load projects:', error);
    showProjectsMessage('Projects could not be loaded right now. Please refresh or visit my GitHub profile.', true);
  }
}

loadProjects();
