/**
 * Every piece of copy on the site lives here so the components stay about
 * layout and motion. Merged from both portfolio builds: the V2 voice and
 * structure, carrying the older site's harder detail — project highlights,
 * live/repo links, achievements and certification issuers.
 */

/* Two sizes per shot. `image` is the full-width plate the modal shows; the
   `-thumb` at 800w is what the index plates use, and they are the hot path -
   nine of them render inline on touch. Serving the 1600w file into a 352px
   slot was costing roughly 800KB a visit for imagery nobody had opened yet. */
import talkspaceImg from "../assets/talkspace.webp";
import talkspaceThumb from "../assets/talkspace-thumb.webp";
import gravlangImg from "../assets/gravlang.webp";
import gravlangThumb from "../assets/gravlang-thumb.webp";
import utilityImg from "../assets/utility.webp";
import utilityThumb from "../assets/utility-thumb.webp";
import kesavImg from "../assets/kesav.webp";
import kesavThumb from "../assets/kesav-thumb.webp";
import playdexImg from "../assets/playdex.webp";
import playdexThumb from "../assets/playdex-thumb.webp";
import cipherImg from "../assets/cipher.webp";
import cipherThumb from "../assets/cipher-thumb.webp";
import gitfinderImg from "../assets/gitfinder.webp";
import gitfinderThumb from "../assets/gitfinder-thumb.webp";
import reposcopeImg from "../assets/reposcope.webp";
import reposcopeThumb from "../assets/reposcope-thumb.webp";
import solarImg from "../assets/solar.webp";
import solarThumb from "../assets/solar-thumb.webp";

export const profile = {
  first: "Divyansh",
  last: "Garg",
  role: "Full-Stack Developer",
  stack: "React · Node · MongoDB",
  tagline:
    "I wrote a programming language from scratch and shipped a desktop app to the Microsoft Store.",
  location: "Meerut, India · Remote or relocation",
  status: "Open to SWE internships & entry-level roles",
  email: "divyanshgarg3105@gmail.com",
  github: "https://github.com/Divyansh3105",
  linkedin: "https://www.linkedin.com/in/divyanshgarg3105",
  live: "https://divyanshgarg3105.netlify.app",
  // BASE_URL is "/" - the site is served from the root on Netlify.
  resume: `${import.meta.env.BASE_URL}Divyansh_Garg_Resume.pdf`,
  // Counted by the build from the GitHub API rather than typed here, because
  // a number that only changes when someone remembers to change it is a
  // number that is quietly wrong most of the time. See scripts/build-facts.js.
  repoCount: __REPO_COUNT__,
};

/* The year the site was built, in UTC. The © lines and the hero caption read
   this instead of `new Date()` at render time, which put the visitor's
   current year into the client render and the build's into the prerendered
   HTML: every page hydrated with a text mismatch from each 1 January. */
export const builtYear = new Date(__BUILT_AT__).getUTCFullYear();

export const about = {
  heading: ["Interface to", "infrastructure,", "end to end."],
  paragraphs: [
    "I build full-stack products from the interface down to the backend, and I go looking for the engineering problems no tutorial covers. When I wanted to understand how languages work, I didn't read about it. I wrote GravLang, an interpreted language in Python with its own lexer, parser, AST and tree-walking interpreter.",
    "The same habit shows up in my other projects: TalkSpace, a real-time platform with cookie-based JWT auth, Google sign-in and 1:1 video calls; Playdex, a desktop app now on the Microsoft Store; a PHP/MySQL billing system with a live demo on a normalised six-table schema; a Shopify storefront I shipped end to end for a luxury jewelry brand in my first paid engineering role.",
    "I'm a B.Tech CSE student at Graphic Era Hill University (8.5/10 GPA) graduating in 2027, and I teach frontend fundamentals to new developers at Blaze Forge. Right now I'm looking for a team where I can ship real product from day one.",
  ],
  stats: [
    { value: String(profile.repoCount), label: "Public repos" },
    { value: "8.5", label: "GPA / 10" },
    { value: "2027", label: "B.Tech CSE" },
  ],
};

/**
 * Grouped rather than a flat list, so the toolkit reads as three areas of
 * competence instead of one undifferentiated wall of nouns.
 */
export const skillGroups = [
  {
    title: "Languages",
    items: [
      "JavaScript",
      "TypeScript",
      "Python",
      "Java",
      "C / C++",
      "PHP",
      "SQL",
    ],
  },
  {
    title: "Frontend",
    items: [
      "React",
      "Next.js",
      "Tailwind CSS",
      "GSAP",
      "Zustand",
      "TanStack Query",
      "PWA",
      "Shopify Liquid",
    ],
  },
  {
    title: "Backend & tooling",
    items: [
      "Node.js",
      "Express",
      "FastAPI",
      "REST APIs",
      "MongoDB",
      "PostgreSQL",
      "MySQL",
      "Git & GitHub Actions",
      "Docker",
    ],
  },
];

/** Flat view of the same list, for anything that wants a single row. */
export const skills = skillGroups.flatMap((group) => group.items);

export const projects = [
  {
    id: "talkspace",
    featured: true,
    index: "01",
    name: "TalkSpace",
    kicker: "Real-time platform",
    category: "Full-stack",
    year: "2026",
    status: "Live in production",
    image: talkspaceImg,
    thumb: talkspaceThumb,
    summary:
      "A full-stack communication platform with auth-based onboarding, live chat, 1:1 video calls, a friend-request graph, an installable PWA shell and a CI/CD deploy pipeline.",
    detail:
      "TalkSpace is a production full-stack communication app built on React 19, Node, Express and MongoDB. It runs JWT auth in an httpOnly cookie with bcrypt hashing and Google sign-in, Zustand and TanStack Query for client state, Stream SDK for messaging and video, an installable PWA shell, and automated deploys through GitHub Actions.",
    highlights: [
      "JWT in an httpOnly, SameSite=Strict cookie, bcrypt, and rate-limited auth routes",
      "Stream messaging and video, with the API secret kept server-side and per-user tokens minted on request",
      "PWA frontend on Zustand + TanStack Query with automated CI/CD",
    ],
    stack: [
      "React 19",
      "Node",
      "Express",
      "MongoDB",
      "Stream SDK",
      "JWT",
      "PWA",
    ],
    caseStudy: "/talkspace/",
    href: "https://talkspace-i5d2.onrender.com/",
    // Free-tier hosting sleeps when idle. The modal pings it on open so it is
    // usually awake by the time anyone clicks through, and says so in case not.
    wake: "https://talkspace-i5d2.onrender.com/",
    note: "Free-tier hosting: the first load can take about 20 seconds while the server wakes.",
    repo: "https://github.com/Divyansh3105/TalkSpace",
    tone: "ink",
  },
  {
    id: "gravlang",
    featured: true,
    index: "02",
    name: "GravLang",
    kicker: "Language design",
    category: "Systems",
    year: "2026",
    status: "Open source",
    image: gravlangImg,
    thumb: gravlangThumb,
    summary:
      "An interpreted programming language built from scratch in Python: custom lexer, recursive-descent parser, AST, tree-walking interpreter, OOP support, a GUI IDE and CLI execution.",
    detail:
      "GravLang is a programming language designed from first principles in Python. It implements the full pipeline of lexer, recursive-descent parser, abstract syntax tree and tree-walking interpreter, with object-oriented constructs and recursion, plus a native standard library, a desktop GUI IDE and a CLI runner.",
    highlights: [
      "Complete pipeline: lexer, recursive-descent parser, AST, interpreter",
      "285 passing tests, including 25 example programs run end to end",
      "Ships with both a desktop GUI IDE and a CLI runner",
    ],
    stack: ["Python", "Interpreter", "AST", "Tkinter", "CLI"],
    caseStudy: "/gravlang/",
    href: "https://github.com/Divyansh3105/GravLang",
    repo: "https://github.com/Divyansh3105/GravLang",
    tone: "blood",
  },
  {
    id: "kesav",
    featured: true,
    index: "03",
    name: "Kesav Diamond",
    kicker: "Commerce · client work",
    category: "Full-stack",
    year: "2026",
    status: "Shipped for client",
    image: kesavImg,
    thumb: kesavThumb,
    summary:
      "A custom Shopify storefront for a luxury diamond-jewelry brand, shipped to live customers in 12 weeks as the sole developer. Restructured 40+ product and collection pages, cutting landing page to product from 4 taps to 2.",
    detail:
      "Designed and built a responsive custom Shopify storefront for Kesav Diamond. The work covered theme architecture, product and collection structure, brand-aligned UI, payment gateway wiring, and shipping and tax rules. I worked directly with the client from requirements discovery through to go-live.",
    highlights: [
      "Restructured 40+ product and collection pages: landing page to product detail went from 4 taps to 2",
      "Payment gateway, shipping and tax rules wired into checkout; responsive across 4 breakpoints, QA'd on 8 device classes",
      "Shipped to live customers in 12 weeks as sole developer, from discovery through to go-live",
    ],
    stack: ["Shopify Liquid", "JavaScript", "CSS", "Payments", "UI/UX"],
    href: "https://kesavdiamond.com/",
    tone: "blood",
  },
  {
    id: "playdex",
    featured: true,
    index: "04",
    name: "Playdex",
    kicker: "Desktop app",
    category: "Desktop",
    year: "2026",
    status: "Microsoft Store · v1.3",
    image: playdexImg,
    thumb: playdexThumb,
    summary:
      "Finding a game used to mean opening Steam, Epic and GOG one at a time. Playdex reads all three into one library and flags the games I own twice. Published on the Microsoft Store.",
    detail:
      "Playdex is an Electron desktop app that merges Steam, Epic and GOG into a single library without logging into anything. It reads each launcher's own local files: Steam's appinfo.vdf and app manifests, Epic's catalog cache and install manifests, and GOG Galaxy's SQLite database. On top of that it tracks playtime, maps disk usage per drive, finds duplicate purchases across stores and launches each game through its own launcher.",
    highlights: [
      "Published on the Microsoft Store, which certified and signs the package",
      "Library counts match each launcher's own, and every counting rule has a fixture test",
      "34 tests including Playwright UI tests, type-checked in CI; zero runtime dependencies",
    ],
    stack: ["Electron", "JavaScript", "Node", "SQLite", "IPC", "GitHub Actions"],
    caseStudy: "/playdex/",
    href: "https://apps.microsoft.com/detail/9PMW08P8FQK8",
    liveLabel: "Microsoft Store",
    repo: "https://github.com/Divyansh3105/playdex",
    tone: "ink",
  },
  {
    id: "cipher",
    index: "05",
    name: "CIPHER",
    kicker: "AI assistant",
    category: "AI",
    year: "2026",
    status: "Open source",
    image: cipherImg,
    thumb: cipherThumb,
    summary:
      "A multi-persona AI assistant with three switchable personalities, text and voice interaction, long-term memory and document-grounded RAG over a FastAPI + Postgres backend.",
    detail:
      "CIPHER is an assistant built around three switchable personas that share one memory layer. It handles both text and voice interaction, retains long-term context across sessions, and answers from uploaded documents through a retrieval pipeline running on FastAPI and Postgres.",
    highlights: [
      "Three switchable personas sharing a single long-term memory layer",
      "Document-grounded RAG over a FastAPI + Postgres backend",
      "267 backend tests under pytest, plus lint, type-check and Docker build in CI",
    ],
    stack: ["Next.js", "TypeScript", "FastAPI", "PostgreSQL", "RAG"],
    href: "https://github.com/Divyansh3105/CIPHER",
    repo: "https://github.com/Divyansh3105/CIPHER",
    tone: "ink",
  },
  {
    id: "reposcope",
    index: "06",
    name: "RepoScope",
    kicker: "Analytics · no framework",
    category: "Full-stack",
    year: "2026",
    status: "Live",
    image: reposcopeImg,
    thumb: reposcopeThumb,
    summary:
      "Plain PHP 8.5 with no framework and no database. It turns GitHub profiles and CSV files into statistics and interactive charts, drawn by a canvas chart library I wrote from scratch.",
    detail:
      "RepoScope has three modes: a single-profile analysis, a leaderboard comparing up to 15 developers, and a CSV analyzer. GitHub data comes through the REST API with pagination, a 10-minute session cache and rate-limit handling, and the session lock is released during network calls so other tabs stay responsive. The CSV parser handles BOM and Windows-1252 files, thousands separators and header detection. The charts are a dependency-free canvas library with hit-tested tooltips and a data table under every chart for screen readers.",
    highlights: [
      "Canvas chart library (bar, line, pie) written from scratch, sharp on high-DPI screens",
      "CSP, CSRF tokens, upload checks on the real file type, CSV formula-injection protection on export",
      "Dockerised on Render; GitHub Actions lints every PHP file, runs 35 regression checks and smoke-tests the image",
    ],
    stack: ["PHP 8.5", "JavaScript", "HTML5 Canvas", "Docker", "GitHub Actions"],
    href: "https://reposcope-k4kb.onrender.com",
    wake: "https://reposcope-k4kb.onrender.com",
    note: "Free-tier hosting: the first load can take up to a minute while the server wakes.",
    repo: "https://github.com/Divyansh3105/RepoScope",
    tone: "ink",
  },
  {
    id: "utility",
    index: "07",
    name: "Public Utility Management",
    kicker: "Billing system",
    category: "Full-stack",
    year: "2025",
    status: "Live demo",
    image: utilityImg,
    thumb: utilityThumb,
    summary:
      "A PHP/MySQL application that runs billing, payments and records for electricity and water services, with separate admin, employee and customer dashboards.",
    detail:
      "A full-stack PHP and MySQL application automating billing and payment across water and electricity utilities. It runs on a normalised relational schema of six interlinked tables covering accounts, meters, bills and payments, with separate dashboards for administrators, employees and customers.",
    highlights: [
      "Normalised MySQL schema across 6+ interlinked tables",
      "Automated bill generation, payment verification and account management",
      "Separate admin, employee and customer dashboards",
    ],
    stack: ["PHP", "MySQL", "JavaScript", "CRUD", "Dashboards"],
    href: "https://publicutilitymanagementsystem.gt.tc",
    repo: "https://github.com/Divyansh3105/Public-Utility-Management-System",
    tone: "ink",
  },
  {
    id: "gitfinder",
    index: "08",
    name: "GitHub Finder",
    kicker: "Data dashboard",
    category: "Frontend",
    year: "2026",
    status: "Live",
    image: gitfinderImg,
    thumb: gitfinderThumb,
    summary:
      "A developer-profile dashboard over the GitHub REST API with repository search, language breakdowns and contribution charts rendered in Chart.js.",
    detail:
      "A dashboard over the GitHub REST API that resolves any username into a profile view: repository search and filtering, per-language breakdowns computed across a user's repos, and contribution activity charted with Chart.js.",
    highlights: [
      "Repository search and filtering over the GitHub REST API",
      "Per-language breakdowns computed across a user's repositories",
      "Contribution activity charted with Chart.js",
    ],
    stack: ["React", "Vite", "GitHub API", "Chart.js"],
    href: "https://gitdevprofile.vercel.app/",
    repo: "https://github.com/Divyansh3105/Github-Finder",
    tone: "blood",
  },
  {
    id: "solar",
    index: "09",
    name: "SolarExplorer",
    kicker: "CSS experiment",
    category: "Frontend",
    year: "2026",
    status: "Live",
    image: solarImg,
    thumb: solarThumb,
    summary:
      "An interactive 3D solar system with orbital mechanics, built entirely in HTML and CSS, with no JavaScript and no framework, just transforms and keyframes.",
    detail:
      "A solar system rendered entirely with CSS 3D transforms and keyframe animation, covering orbital periods, axial tilt and relative scale. There is no JavaScript and no framework anywhere in the build.",
    highlights: [
      "Orbital mechanics expressed purely in CSS keyframes and 3D transforms",
      "Zero JavaScript, no framework, no runtime and no dependencies",
      "Relative orbital periods and axial tilt modelled per planet",
    ],
    stack: ["HTML", "CSS 3D", "Animation"],
    href: "https://solarexplorers.netlify.app/",
    repo: "https://github.com/Divyansh3105/SolarExplorer",
    tone: "ink",
  },
];

export const experience = [
  {
    org: "Blaze Forge",
    role: "Frontend Development Instructor",
    period: "Jul 2026 – Present",
    place: "Dehradun",
    body: "I teach HTML, CSS and JavaScript to 4 beginners across 2 cohorts, with the emphasis on debugging technique over memorised fixes.",
    achievements: [
      "All 4 learners shipped a deployed, responsive site by the end of their cohort",
      "Wrote 80 lesson modules with live-coded walkthroughs",
      "Run weekly debugging clinics that resolve learner bugs in real time",
    ],
    tags: ["Teaching", "HTML", "CSS", "JavaScript"],
    current: true,
  },
  {
    org: "Prodigy InfoTech",
    role: "Web Development Intern",
    period: "Jul 2026 – Aug 2026",
    place: "Dehradun",
    body: "A 45-day internship built around fixed deadlines: five web applications, each scoped, built and deployed on time, completed with outstanding remarks.",
    achievements: [
      "Shipped 5 web applications in 45 days, each deployed to a fixed deadline",
      "Built SkyPulse, a weather dashboard on the OpenWeatherMap REST API with 8 live metrics, a 5-day forecast and geolocation search",
      "Wrote a minimax AI opponent for NexTTT with 3 difficulty tiers, keeping API keys browser-scoped and out of the repo",
    ],
    tags: ["Internship", "JavaScript", "REST APIs"],
  },
  {
    org: "Corizo Edutech",
    role: "Web Development Intern",
    period: "Jun 2026 – Jul 2026",
    place: "Remote",
    body: "A one-month, project-driven internship delivering assigned HTML, CSS and JavaScript builds to deadline.",
    tags: ["Internship", "HTML", "CSS", "JavaScript"],
  },
  {
    org: "Kesav Diamond",
    role: "Full Stack Developer (Shopify E-commerce), Freelance",
    period: "Mar 2026 – May 2026",
    place: "Dehradun / Remote",
    body: "Shipped a production Shopify storefront for a luxury diamond-jewelry brand to live customers in 12 weeks as the sole developer, with a custom theme in Liquid, JavaScript and CSS.",
    achievements: [
      "Restructured 40+ product and collection pages, cutting the path from landing page to product detail from 4 taps to 2",
      "Configured payment gateway, shipping and tax for checkout",
      "Responsive UI across 4 breakpoints, QA'd on 8 device classes",
    ],
    tags: ["Shopify", "Responsive", "UI/UX", "eCommerce"],
  },
  {
    org: "Graphic Era Hill University",
    role: "B.Tech, Computer Science",
    period: "Aug 2023 – Jul 2027",
    place: "Dehradun",
    body: "Computer Science undergraduate with an 8.5/10 GPA. Coursework covers systems, databases and algorithms, and most of it ends up in something I build and put online.",
    achievements: [
      "8.5 / 10 cumulative GPA",
      "Focus on systems, databases, algorithms and REST API design",
      "Coursework carried into shipped projects: TalkSpace, GravLang, the utility billing system",
    ],
    tags: ["CSE", "GPA 8.5/10", "Systems", "Databases"],
  },
];

export const certifications = [
  {
    name: "AWS Cloud Practitioner Essentials",
    issuer: "Amazon Web Services",
    year: "2026",
  },
  {
    name: "Generative AI: Introduction and Applications",
    issuer: "IBM",
    year: "2025",
  },
  { name: "Fundamentals of UI/UX Design", issuer: "Microsoft", year: "2025" },
  { name: "Claude 101", issuer: "Anthropic", year: "2025" },
];

export const nav = [
  { label: "Work", href: "#work", id: "work" },
  { label: "About", href: "#about", id: "about" },
  { label: "Path", href: "#path", id: "path" },
  { label: "Skills", href: "#skills", id: "skills" },
  { label: "Contact", href: "#contact", id: "contact" },
];

export const marquee = [
  "Interface to infrastructure",
  "Wrote a language from scratch",
  "React · Node · MongoDB",
  "Open to internships",
];
