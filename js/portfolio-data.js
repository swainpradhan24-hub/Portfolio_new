/**
 * Centralized Portfolio Content for Swain Pradhan (CSE Student).
 * Edit the items below to customize your Education, Qualifications, Projects & Certificates.
 */
window.PORTFOLIO_DATA = {
  education: {
    title: 'Education',
    subtitle: 'Academic journey in Computer Science & Engineering',
    accent: '#38bdf8',
    items: [
      {
        badge: 'Current',
        heading: 'B.Tech in Computer Science & Engineering',
        meta: 'Your University / College · 2023 – 2027',
        detail: 'Focused on Data Structures & Algorithms, Operating Systems, Database Management Systems, Computer Networks, and Full-Stack Web Development.',
        tags: ['CSE', 'Core CS', 'Web Dev']
      },
      {
        badge: 'Class XII',
        heading: 'Higher Secondary Education (Science · PCM + CS)',
        meta: 'Your Higher Secondary School · Completed',
        detail: 'Built a strong foundation in Mathematics, Physics, and foundational programming concepts.',
        tags: ['Mathematics', 'Computer Science']
      }
    ]
  },

  qualifications: {
    title: 'Qualifications',
    subtitle: 'Technical capabilities, languages & engineering skills',
    accent: '#facc15',
    items: [
      {
        badge: 'Languages',
        heading: 'Programming & Scripting',
        meta: 'Core Languages',
        detail: 'Comfortable writing clean, maintainable code across systems, algorithms, and interactive web applications.',
        tags: ['C', 'C++', 'Python', 'JavaScript', 'HTML5', 'CSS3', 'SQL']
      },
      {
        badge: 'CS Core',
        heading: 'Computer Science Fundamentals',
        meta: 'Academic & Practical',
        detail: 'Strong grasp of problem-solving patterns, algorithmic complexity, object-oriented design, and relational databases.',
        tags: ['DSA', 'OOP', 'DBMS', 'OS', 'Git & GitHub']
      },
      {
        badge: 'Frontend & Graphics',
        heading: 'Interactive Web Development',
        meta: 'UI & Creative Coding',
        detail: 'Building responsive web apps, custom canvas/WebGL visuals, and modern user interfaces.',
        tags: ['Responsive UI', 'WebGL2', 'DOM APIs', 'REST APIs']
      }
    ]
  },

  projects: {
    title: 'Projects',
    subtitle: 'Selected software & creative web builds',
    accent: '#4ade80',
    items: [
      {
        badge: 'Featured',
        heading: 'Interactive Winter Portfolio',
        meta: 'HTML · CSS · Vanilla JS · WebGL2',
        detail: 'This interactive winter-themed portfolio featuring a real-time WebGL2 pixel snow simulation, a 3D physics-driven Three.js lanyard pass, and a sweeping silhouetted winter tree with fairy lights and branch navigation.',
        tags: ['WebGL2', 'Shaders', 'Pixel Art', 'Zero-Build'],
        linkLabel: 'View on GitHub',
        linkUrl: 'https://github.com/swainpradhan24-hub/Portfolio_new'
      },
      {
        badge: 'Project Slot',
        heading: 'Add Your Next CSE Project Here',
        meta: 'Tech Stack · Year',
        detail: 'Replace this entry in js/portfolio-data.js with your project summary, key highlights, and repository or live demo URL.',
        tags: ['Full-Stack', 'Algorithms', 'Open Source']
      }
    ]
  },

  certificates: {
    title: 'Certificates',
    subtitle: 'Verified courses, workshops & credentials',
    accent: '#fb7185',
    items: [
      {
        badge: 'Certificate Slot',
        heading: 'Data Structures & Algorithms Certification',
        meta: 'Issuing Platform · Year',
        detail: 'Update this entry in js/portfolio-data.js with your certificate name, issuer, completion date, and credential link.',
        tags: ['Algorithms', 'Problem Solving']
      },
      {
        badge: 'Certificate Slot',
        heading: 'Web Development / Cloud Foundations',
        meta: 'Issuing Platform · Year',
        detail: 'Add additional certificates to the certificates.items array anytime — they automatically render here.',
        tags: ['Web Dev', 'Verified']
      }
    ]
  }
};
