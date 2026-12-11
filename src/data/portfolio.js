/**
 * Centralized Portfolio Configuration
 * ---------------------------------------------------------------------------
 * Update your personal details, bio, projects, skills, and links here.
 * All components read from this single source of truth.
 */

export const portfolioConfig = {
  personal: {
    name: "Tushar Kanta Minz",
    shortName: "TUSHAR MINZ",
    initials: "TM",
    headline: "Building Digital Experiences Through Code.",
    headlineAccent: "Through Code.",
    designation: "Computer Science Student | Software Developer | ML Enthusiast",
    description:
      "I build modern web applications, explore intelligent technologies, and turn creative ideas into practical digital experiences.",
    // editorialNote: "craft, systems & curiosity",
    location: "India",
    availability: "Open to internships, research collaborations & creative engineering",
    profileImage: "/images/portrait.jpg",
    resumePath: "/resume/Tushar_Kanta_Minz_Resume.pdf",
    resumeFileName: "Tushar_Kanta_Minz_Resume.pdf",
    email: "tusharminz71@gmail.com",
  },

  /**
   * Home Hero full-screen background image rendered beneath the interactive
   * particle overlay. Fades away smoothly after Home into the plain #080909
   * dark background as you scroll.
   * Replace `/images/portrait.jpg` (or point `profileImage` / `heroBackdrop.image`
   * to any photo in `public/images/`).
   */
  heroBackdrop: {
    enabled: true,
    image: "/images/myImage.jpeg",
    alt: "Tushar Kanta Minz hero portrait backdrop",
    dimOpacity: 0.44,
  },

  navigation: [
    { id: "home", label: "Home", href: "#home" },
    { id: "about", label: "About", href: "#about" },
    { id: "projects", label: "Projects", href: "#projects" },
    { id: "skills", label: "Skills", href: "#skills" },
    { id: "achievements", label: "Achievements", href: "#achievements" },
    { id: "contact", label: "Contact", href: "#contact" },
  ],

  socials: [
    {
      id: "github",
      label: "GitHub",
      handle: "@tusharkantaminz",
      url: "https://github.com/tushar-kanta-minz",
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      handle: "Tushar Kanta Minz",
      url: "https://linkedin.com/in/tusharkantaminz",
    },
    {
      id: "email",
      label: "Email",
      handle: "hello@tusharminz.dev",
      url: "mailto:hello@tusharminz.dev",
    },
  ],

  about: {
    eyebrow: "01 — About Me",
    annotation: "engineering with intention",
    heading: "ABOUT ME",
    image: "/images/about-visual.jpg",
    paragraphs: [
      "I am a Computer Science student passionate about crafting resilient full-stack applications and experimenting at the intersection of interactive design and machine learning.",
      "From low-level algorithmic foundations in C and C++ to expressive web architectures with React, Next.js, and WebGL, I enjoy turning abstract technical concepts into software that feels clear, responsive, and human.",
      "Right now, I am deepening my understanding of computer vision pipelines, neural model optimization, and motion-driven frontend engineering—always looking for problems where strong fundamentals meet memorable craft.",
    ],
    cards: [
      {
        label: "Location",
        title: "India",
        detail: "Open to remote & collaborative software roles.",
        note: "Base",
      },
      {
        label: "Education",
        title: "B.Tech in Computer Science",
        detail: "Algorithms, systems, databases, and applied ML.",
        note: "Academic Track",
      },
      {
        label: "Core Focus",
        title: "Full-Stack Web & Applied Machine Learning",
        detail: "Next.js interfaces, scalable REST services, and OpenCV/TensorFlow pipelines.",
        note: "Engineering",
      },
    ],
  },

  projectsSection: {
    eyebrow: "02 — Selected Universe",
    annotation: "hover to pause • drag to orbit",
    heading: "Projects in Orbit",
    subheading:
      "An interactive spatial archive of experiments across web engineering, creative computation, and machine learning. Select any artifact to inspect its architecture.",
  },

  projects: [
    {
      id: "luminance-vision",
      index: "001",
      title: "Luminance Vision",
      subtitle: "Real-Time Spatial Object & Pose Pipeline",
      category: "Machine Learning",
      year: "2026",
      description:
        "A low-latency computer vision toolkit combining OpenCV frame preprocessing with TensorFlow inference and a live telemetry dashboard.",
      longDescription:
        "Luminance Vision explores how real-time visual inference can be surfaced inside an ergonomic web workspace. It pairs a Python inference service with an interactive Next.js stream inspector for bounding boxes, frame latency profiling, and confidence thresholding.",
      image: "/images/projects/neural-vision.jpg",
      techStack: ["Python", "TensorFlow", "OpenCV", "Next.js", "Tailwind CSS"],
      githubUrl: "https://github.com/tusharkantaminz/luminance-vision",
      liveUrl: "https://luminance-vision-demo.vercel.app",
      highlights: [
        "Modular frame-sampling pipeline with configurable confidence thresholds",
        "WebSocket telemetry stream visualizing per-frame inference timing",
        "Responsive dark studio interface designed for extended analysis sessions",
      ],
      scale: 1.08,
    },
    {
      id: "aether-telemetry",
      index: "002",
      title: "Aether Telemetry",
      subtitle: "Distributed API & Service Health Console",
      category: "Full-Stack",
      year: "2026",
      description:
        "An observability workspace built with Node.js, Express, and MongoDB to track endpoint latency, queue throughput, and structured logs.",
      longDescription:
        "Designed as a lightweight developer console for inspecting distributed backend services, Aether Telemetry aggregates request traces, error spikes, and database query timings into a calm, high-contrast visual timeline.",
      image: "/images/projects/cloud-telemetry.jpg",
      techStack: ["Next.js", "Node.js", "Express", "MongoDB", "Tailwind CSS"],
      githubUrl: "https://github.com/tusharkantaminz/aether-telemetry",
      liveUrl: "https://aether-telemetry-demo.vercel.app",
      highlights: [
        "Time-windowed aggregation pipelines using MongoDB indexing",
        "Clean REST ingestion API with schema validation and rate guards",
        "Filterable trace inspector built for keyboard-first navigation",
      ],
      scale: 0.96,
    },
    {
      id: "solstice-webgl",
      index: "003",
      title: "Solstice Particle Lab",
      subtitle: "Interactive Three.js Shader & Motion Sandbox",
      category: "Creative Web",
      year: "2025",
      description:
        "An experimental WebGL canvas rendering thousands of cursor-reactive particles and procedural golden light fields at 60fps.",
      longDescription:
        "Solstice Particle Lab investigates GPU-friendly particle interpolation, spring physics, and image-luminance sampling in the browser. Built to study how organic digital motion can elevate editorial storytelling without sacrificing accessibility.",
      image: "/images/projects/webgl-motion.jpg",
      techStack: ["React", "Three.js", "GSAP", "JavaScript", "Framer Motion"],
      githubUrl: "https://github.com/tusharkantaminz/solstice-particle-lab",
      liveUrl: "https://solstice-lab-demo.vercel.app",
      highlights: [
        "Image-to-particle luminance sampler with smooth morph transitions",
        "Automatic quality scaling based on device viewport and reduced-motion preferences",
        "Zero-dependency custom math helpers for curl-like orbital drift",
      ],
      scale: 1.04,
    },
    {
      id: "monolith-notes",
      index: "004",
      title: "Monolith Knowledge Graph",
      subtitle: "Semantic Developer Workspace & Search",
      category: "Full-Stack + AI",
      year: "2025",
      description:
        "A dark minimalist technical notebook connecting markdown snippets, architecture diagrams, and vector-assisted topic clustering.",
      longDescription:
        "Monolith Knowledge Graph helps developers organize scattered study notes and code patterns into linked topics. It combines relational persistence in MySQL with Scikit-learn similarity clustering to surface related concepts automatically.",
      image: "/images/projects/ai-workspace.jpg",
      techStack: ["React", "Node.js", "MySQL", "Python", "Scikit-learn"],
      githubUrl: "https://github.com/tusharkantaminz/monolith-graph",
      liveUrl: "https://monolith-graph-demo.vercel.app",
      highlights: [
        "TF-IDF & cosine similarity topic suggestions via Python microservice",
        "Fast keyboard command palette for jumping across linked notes",
        "Normalized MySQL schema with full-text indexing",
      ],
      scale: 0.94,
    },
    {
      id: "atlas-pathfinder",
      index: "005",
      title: "Atlas Graph Engine",
      subtitle: "Interactive Algorithm & Shortest-Path Visualizer",
      category: "Systems & DSA",
      year: "2025",
      description:
        "A step-by-step spatial visualizer for Dijkstra, A*, and minimum spanning tree algorithms with custom weighted graph editing.",
      longDescription:
        "Born from a love of core Computer Science fundamentals, Atlas Graph Engine lets learners construct weighted topologies, inject obstacles, and inspect priority-queue state transitions frame by frame.",
      image: "/images/projects/graph-topology.jpg",
      techStack: ["JavaScript", "C++", "React", "Tailwind CSS", "Framer Motion"],
      githubUrl: "https://github.com/tusharkantaminz/atlas-graph-engine",
      liveUrl: "https://atlas-graph-demo.vercel.app",
      highlights: [
        "Deterministic playback controls: step forward, pause, and speed scrubbing",
        "Mirrors reference C++ priority-queue benchmarks for educational comparison",
        "Clean vector canvas with crisp node state transitions",
      ],
      scale: 1.0,
    },
  ],

  skillsSection: {
    eyebrow: "03 — Technical Palette",
    annotation: "tools of the craft",
    heading: "Skills & Technologies",
    subheading:
      "A curated stack spanning low-level problem solving, modern web interfaces, backend engineering, and applied machine learning.",
  },

  skillCategories: [
    {
      id: "languages",
      name: "Programming Languages",
      description: "Foundational languages for systems, algorithms, ML, and the web.",
      skills: [
        { name: "C", iconKey: "siC", focus: "Systems & Memory" },
        { name: "C++", iconKey: "siCplusplus", focus: "DSA & Performance" },
        { name: "Python", iconKey: "siPython", focus: "ML & Automation" },
        { name: "JavaScript", iconKey: "siJavascript", focus: "Web & Runtime" },
      ],
    },
    {
      id: "frontend",
      name: "Frontend Development",
      description: "Responsive architectures, design systems, and kinetic interfaces.",
      skills: [
        { name: "React", iconKey: "siReact", focus: "Component UI" },
        { name: "Next.js", iconKey: "siNextdotjs", focus: "App Router & SSR" },
        { name: "Tailwind CSS", iconKey: "siTailwindcss", focus: "Design Systems" },
        { name: "Three.js", iconKey: "siThreedotjs", focus: "WebGL & 3D" },
        { name: "Framer Motion", iconKey: "siFramer", focus: "Interactive Motion" },
      ],
    },
    {
      id: "backend",
      name: "Backend Development",
      description: "APIs, server runtimes, and scalable request pipelines.",
      skills: [
        { name: "Node.js", iconKey: "siNodedotjs", focus: "Async Runtime" },
        { name: "Express", iconKey: "siExpress", focus: "REST Services" },
      ],
    },
    {
      id: "databases",
      name: "Databases",
      description: "Relational modeling and flexible document persistence.",
      skills: [
        { name: "MongoDB", iconKey: "siMongodb", focus: "Document Store" },
        { name: "MySQL", iconKey: "siMysql", focus: "Relational SQL" },
      ],
    },
    {
      id: "ml",
      name: "Machine Learning",
      description: "Model training, classical inference, and computer vision.",
      skills: [
        { name: "TensorFlow", iconKey: "siTensorflow", focus: "Deep Learning" },
        { name: "Scikit-learn", iconKey: "siScikitlearn", focus: "Predictive Models" },
        { name: "OpenCV", iconKey: "siOpencv", focus: "Computer Vision" },
      ],
    },
    {
      id: "tools",
      name: "Developer Tools",
      description: "Version control, containerization, and shipping environments.",
      skills: [
        { name: "Git", iconKey: "siGit", focus: "Version Control" },
        { name: "GitHub", iconKey: "siGithub", focus: "Collaboration" },
        { name: "Docker", iconKey: "siDocker", focus: "Containers" },
        { name: "Linux", iconKey: "siLinux", focus: "Environment" },
      ],
    },
  ],

  contact: {
    eyebrow: "04 — Dialogue",
    annotation: "let's build something memorable",
    heading: "Have an idea, role, or experiment worth exploring?",
    subheading:
      "Whether it is a full-stack product, an interactive web experience, or a machine learning prototype, I would love to connect.",
    email: "hello@tusharminz.dev",
    responseNote: "Typically responds within 24–48 hours",
  },

  footer: {
    tagline: "Crafted with code, motion & quiet precision.",
    techNote: "Built with Next.js • Motion • Three.js",
  },
};
