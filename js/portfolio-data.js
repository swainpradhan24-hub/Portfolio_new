/**
 * Portfolio Content for Swain Pradhan (B.Tech CSE).
 * Education, Qualifications, and Certificates remain empty until real details are added.
 *
 * Supported item fields:
 * - Standard sections (education, qualifications):
 *   { badge, heading, meta, detail, tags: [], linkLabel, linkUrl }
 * - Carousel sections (projects, certificates):
 *   { src, alt, title, subtitle, badge, meta, detail, tags: [], repoUrl, liveUrl, linkLabel, linkUrl }
 */
window.PORTFOLIO_DATA = {
  education: {
    title: 'Education',
    subtitle: 'Academic background in Computer Science & Engineering.',
    accent: '#7dd3fc',
    emptyText: 'Education details will be added here.',
    items: []
  },

  qualifications: {
    title: 'Qualifications',
    subtitle: 'Technical skills, tools, and engineering foundations.',
    accent: '#fcd34d',
    emptyText: 'Qualifications and skills will be added here.',
    items: []
  },

  projects: {
    title: 'Projects',
    subtitle: 'Interactive 3D showcase — drag, scroll, or click a card to explore each build.',
    accent: '#6ee7b7',
    display: 'carousel',
    emptyText: 'Projects will appear in this 3D carousel once added.',
    items: [
      {
        src: './assets/project-portfolio.png',
        alt: 'Swain Pradhan winter pixel-art interactive portfolio website',
        title: 'Winter Portfolio',
        subtitle: 'Interactive WebGL2 & Three.js Site',
        badge: 'Web · 3D & Shaders',
        meta: 'Live on GitHub Pages',
        detail:
          'Personal B.Tech CSE portfolio featuring layered WebGL2 pixel snow, a pixel-art pine tree with a swinging character that dives along your scroll, ShinyText typography, a breakaway 3D metallic lanyard pass, and 3D circular carousels.',
        tags: ['HTML5', 'CSS3', 'Vanilla JS', 'WebGL2', 'Three.js'],
        repoUrl: 'https://github.com/swainpradhan24-hub/Portfolio_new',
        liveUrl: 'https://swainpradhan24-hub.github.io/Portfolio_new/'
      },
      {
        src: './assets/project-stock-tracker.png',
        alt: 'Household Stock Tracker progressive web app interface',
        title: 'Household Stock Tracker',
        subtitle: 'Offline-First Inventory PWA',
        badge: 'PWA · LocalStorage',
        meta: 'Live on GitHub Pages',
        detail:
          'Mobile-first Progressive Web App for tracking household inventory, categories, monthly spend, and a shopping checklist. Built with zero frameworks using native dialog modals, LocalStorage persistence, and a Service Worker for offline use.',
        tags: ['HTML5', 'CSS3', 'Vanilla JS', 'PWA', 'LocalStorage', 'Service Worker'],
        repoUrl: 'https://github.com/swainpradhan24-hub/household-stock-tracker',
        liveUrl: 'https://swainpradhan24-hub.github.io/household-stock-tracker/'
      }
    ]
  },

  certificates: {
    title: 'Certificates',
    subtitle: 'Verified courses, workshops, and credentials.',
    accent: '#fda4af',
    display: 'carousel',
    emptyText: 'Certificates will appear in this 3D carousel once uploaded.',
    items: []
  }
};
