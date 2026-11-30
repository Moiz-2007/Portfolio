import { useEffect, useRef, useState } from 'react'
import {
  Github,
  Linkedin,
  Mail,
  ArrowUpRight,
  Menu,
  X,
  ExternalLink,
  ChevronDown,
  Sparkles,
  GitFork,
  Cpu,
  Layers,
  GraduationCap
} from 'lucide-react'
import HeroCanvas from './components/HeroCanvas'
import RideBalanceVisual from './components/RideBalanceVisual'
import AlumniVisual from './components/AlumniVisual'
import GaitVisual from './components/GaitVisual'
import {
  WildlifeVisual,
  FinSentinelVisual,
  RoadWatchVisual,
  SoftwareForensicsVisual
} from './components/CollaborativeVisuals'
import { setupMotionSystem, scrollToTarget } from './animations'

/* ─── DATA ─── */

const independentProjects = [
  {
    num: '01',
    name: 'RideBalance',
    type: 'DATA · SIMULATION · FLEET INTELLIGENCE',
    flagship: true,
    repo: 'https://github.com/Moiz-2007/RideBalance',
    desc: 'A demand-aware ride-hailing fleet repositioning system that models uncertain demand, incoming drivers, and zone-level supply to eliminate severe imbalance across metropolitan service clusters.',
    tags: ['Python', 'FastAPI', 'React', 'TypeScript', 'Stochastic Modeling', 'Simulation'],
    visual: 'ride',
  },
  {
    num: '02',
    name: 'Alumni Meet Management System',
    type: 'DESKTOP · DATABASE ARCHITECTURE',
    flagship: false,
    repo: 'https://github.com/Moiz-2007/Alumni-Meet-Management-System',
    desc: 'A database-backed management system for organizing institutional alumni events, tracking guest registrations, and preserving structured operational records via a Java Swing interface with MySQL backend.',
    tags: ['Java', 'Java Swing', 'JDBC', 'MySQL', 'Relational Schema'],
    visual: 'alumni',
  },
  {
    num: '03',
    name: 'Gait Analysis',
    type: 'BIOMECHANICS · COMPUTER VISION · ANALYTICS',
    flagship: false,
    repo: null,
    upcoming: true,
    desc: 'A Python application developed to quantify human walking patterns. Computes joint kinematics, stance/swing cycle symmetry, and presents interactive clinical-grade insights via Streamlit.',
    tags: ['Python', 'Streamlit', 'Computer Vision', 'Data Analysis', 'Kinematics'],
    visual: 'gait',
  },
]

const collabProjects = [
  {
    id: 'wildlife',
    name: 'Wildlife Sentinel',
    role: 'Frontend Developer',
    roleTag: 'FRONTEND ARCHITECTURE',
    repo: 'https://github.com/priynshsrivs/wildlife-sentinel',
    desc: 'An automated wildlife monitoring platform detecting animal presence near sensitive perimeter borders. Implemented the responsive web interface, telemetry viewports, and alert dashboards.',
    tech: ['React', 'Frontend UI', 'WebSockets', 'Telemetry Display'],
    visual: 'wildlife',
  },
  {
    id: 'finsentinel',
    name: 'FinSentinel',
    role: 'Backend Contributor',
    roleTag: 'BACKEND ASSISTANCE',
    achievement: 'Third-Place Hackathon Finish (HackGrid)',
    repo: 'https://github.com/abhibeast112-lgtm/hackGrid_fin-sentinel',
    desc: 'An AI-powered finance agent engineered to ingest continuous transaction streams, detect anomalous financial velocity, and flag suspicious activities with explainable risk scores.',
    tech: ['Python', 'FastAPI', 'Anomaly Detection', 'Financial Streams'],
    visual: 'finsentinel',
  },
  {
    id: 'roadwatch',
    name: 'RoadWatch',
    role: 'Hackathon Participant',
    roleTag: 'COLLABORATIVE PROJECT',
    repo: 'https://github.com/chandradharvasireddy-19/roadwatch',
    desc: 'A road-safety system combining sensor feeds and visual surface topography to detect potholes, asphalt fissures, and dangerous road anomalies for municipal infrastructure monitoring.',
    tech: ['Computer Vision', 'Data Capture', 'Mapping', 'Hackathon Project'],
    visual: 'roadwatch',
  },
  {
    id: 'forensics',
    name: 'Software Forensics',
    role: 'Backend Developer',
    roleTag: 'BACKEND ARCHITECT',
    repo: null,
    desc: 'A Python backend for automated code repository analysis. Designed to parse Abstract Syntax Trees (AST), detect dead code branches, audit ghost dependencies, and verify structural modularity.',
    tech: ['Python', 'AST Analysis', 'Static Verification', 'Dependency Audit'],
    visual: 'forensics',
  },
]

const researchAndExperience = [
  {
    type: 'ACTIVE RESEARCH INITIATIVE',
    title: 'PINN-Based Hydrodynamic Analysis',
    status: 'IN PROGRESS · RESEARCH',
    statusColor: 'var(--sage)',
    desc: 'Physics-Informed Neural Network (PINN) approach to hydrodynamic modeling of hybrid breakwaters integrated with wave energy converters. Bridges Navier-Stokes fluid approximations with deep neural operators to analyze structural dissipation and renewable energy capture efficiency.',
    tags: ['Physics-Informed ML', 'PINNs', 'Hydrodynamics', 'Scientific Computing'],
  },
  {
    type: 'HACKATHON ACHIEVEMENT',
    title: 'FinSentinel — 3rd Place Finish',
    status: 'HACKGRID · 3RD PLACE',
    statusColor: 'var(--lime)',
    desc: 'Collaborated on an intensive hackathon build creating an autonomous AI financial auditor. Built real-time backend pipelines and scoring endpoints capable of parsing transaction ledgers to flag anomalous fiscal patterns under strict submission deadlines.',
    tags: ['Hackathon Award', 'Backend Pipelines', 'AI Agents', 'Real-Time Systems'],
  },
  {
    type: 'SYSTEMS DEVELOPMENT',
    title: 'Software Forensics Backend',
    status: 'COMPLETED ARCHITECTURE',
    statusColor: 'var(--sage)',
    desc: 'Authored core backend modules for a code quality forensics engine. Structured distinct modular stages: Analyzer (syntax parsing), Detector (dead code heuristics), Repair (code transformation proposals), and Verifier (structural integrity check).',
    tags: ['Python Backend', 'AST Parsers', 'Static Analysis', 'Code Health'],
  },
]

const toolkitData = [
  {
    cat: 'CORE LANGUAGES',
    summary: 'Strong foundational fluency with systems and algorithmic implementation',
    items: ['C', 'C++', 'Java', 'Python', 'JavaScript', 'SQL'],
  },
  {
    cat: 'ENGINEERING & ARCHITECTURE',
    summary: 'Core principles of software reliability, data modeling, and distributed logic',
    items: ['Data Structures & Algorithms', 'OOP Principles', 'DBMS & Indexing', 'RESTful APIs', 'Git Workflows', 'Backend Design'],
  },
  {
    cat: 'FRAMEWORKS & TOOLS',
    summary: 'Modern web engines, APIs, and analytical interface toolchains',
    items: ['React', 'FastAPI', 'Streamlit', 'MySQL', 'TypeScript', 'Node.js', 'Vite'],
  },
  {
    cat: 'AREAS OF FOCUS',
    summary: 'Active research pursuits and engineering domains of personal interest',
    items: ['Software Engineering', 'Applied AI', 'Data-Driven Systems', 'Backend Infrastructure', 'Creative Coding'],
  },
]

/* ─── APP COMPONENT ─── */

export default function App() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Initialize unified Lenis + ScrollTrigger system
  useEffect(() => {
    const cleanup = setupMotionSystem()
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      cleanup()
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, hash: string) => {
    e.preventDefault()
    setMobileMenuOpen(false)
    scrollToTarget(hash)
  }

  return (
    <div className="portfolio-root">
      {/* Scroll Progress Bar at the absolute top */}
      <div className="scroll-progress-bar" />

      {/* ─── NAVIGATION ─── */}
      <nav className={`nav ${scrolled ? 'scrolled' : ''}`}>
        <a
          href="#top"
          className="nav-logo"
          onClick={(e) => handleNavClick(e, '#top')}
        >
          <span className="logo-symbol">AM</span>
          <span className="logo-text">Abdul Moiz</span>
          <span className="logo-badge">VIT '29</span>
        </a>

        <div className="nav-links">
          <a href="#work" onClick={(e) => handleNavClick(e, '#work')}>
            <span className="nav-num">01</span>
            <span className="nav-label">Projects</span>
          </a>
          <a href="#collab" onClick={(e) => handleNavClick(e, '#collab')}>
            <span className="nav-num">02</span>
            <span className="nav-label">Collaborations</span>
          </a>
          <a href="#research" onClick={(e) => handleNavClick(e, '#research')}>
            <span className="nav-num">03</span>
            <span className="nav-label">Research</span>
          </a>
          <a href="#about" onClick={(e) => handleNavClick(e, '#about')}>
            <span className="nav-num">04</span>
            <span className="nav-label">About</span>
          </a>
          <a href="#toolkit" onClick={(e) => handleNavClick(e, '#toolkit')}>
            <span className="nav-num">05</span>
            <span className="nav-label">Toolkit</span>
          </a>
          <a href="#contact" onClick={(e) => handleNavClick(e, '#contact')}>
            <span className="nav-num">06</span>
            <span className="nav-label">Contact</span>
          </a>
        </div>

        <div className="nav-actions">
          <a
            href="mailto:abdulmoiz7mz@gmail.com"
            className="nav-cta-btn"
          >
            <span>Let's Talk</span>
            <ArrowUpRight size={13} className="cta-arrow" />
          </a>
          <button
            type="button"
            className="nav-hamburger"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Navigation"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      <div className={`mobile-nav-drawer ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="mobile-drawer-inner">
          <a href="#work" onClick={(e) => handleNavClick(e, '#work')}>01 / Projects</a>
          <a href="#collab" onClick={(e) => handleNavClick(e, '#collab')}>02 / Collaborations</a>
          <a href="#research" onClick={(e) => handleNavClick(e, '#research')}>03 / Research</a>
          <a href="#about" onClick={(e) => handleNavClick(e, '#about')}>04 / About</a>
          <a href="#toolkit" onClick={(e) => handleNavClick(e, '#toolkit')}>05 / Toolkit</a>
          <a href="#contact" onClick={(e) => handleNavClick(e, '#contact')}>06 / Contact</a>
          <div className="mobile-drawer-contact">
            <span className="label">DIRECT INQUIRY</span>
            <a href="mailto:abdulmoiz7mz@gmail.com" className="drawer-mail">
              abdulmoiz7mz@gmail.com
            </a>
          </div>
        </div>
      </div>

      <main>
        {/* ─── HERO SECTION ─── */}
        <section className="hero" id="top">
          {/* 3D WebGL Canvas Background */}
          <div className="hero-canvas">
            <HeroCanvas />
          </div>

          {/* Vignette Overlay for Readability */}
          <div className="hero-vignette" />

          {/* Availability Pill Indicator */}
          <div className="hero-status-pill">
            <span className="status-ping" />
            <span className="status-text">AVAILABLE FOR SDE INTERNSHIPS · 2026</span>
          </div>

          {/* Hero Core Content */}
          <div className="hero-content">
            <div className="hero-meta-kicker">
              <span className="kicker-line" />
              <span>COMPUTER SCIENCE STUDENT · VIT VELLORE</span>
            </div>

            <div className="hero-title-group">
              <h1 className="hero-name">ABDUL MOIZ</h1>
              <div className="hero-tagline">
                BUILDING USEFUL <span className="highlight-text">THINGS</span> WITH CODE<span className="period-dot">.</span>
              </div>
            </div>

            <div className="hero-footer-row">
              <p className="hero-subtext">
                Computer Science student at VIT Vellore. Strengthening foundations in algorithms,
                data-driven systems, backend engineering, and applied AI while turning complex problems into purposeful products.
              </p>

              <a
                href="#work"
                className="hero-scroll-btn"
                onClick={(e) => handleNavClick(e, '#work')}
                aria-label="Scroll to Projects"
              >
                <span className="scroll-btn-text">EXPLORE WORK</span>
                <div className="scroll-btn-circle">
                  <ChevronDown size={18} />
                </div>
              </a>
            </div>
          </div>

          {/* Bottom Telemetry Meta Ticker */}
          <div className="hero-bottom-ticker">
            <div className="ticker-item">
              <span className="ticker-label">INSTITUTION</span>
              <span className="ticker-val">VIT VELLORE · CSE</span>
            </div>
            <div className="ticker-item">
              <span className="ticker-label">ACADEMIC STANDING</span>
              <span className="ticker-val" style={{ color: 'var(--lime)' }}>CGPA 8.96</span>
            </div>
            <div className="ticker-item">
              <span className="ticker-label">TIMEZONE</span>
              <span className="ticker-val">INDIA / IST</span>
            </div>
          </div>
        </section>

        {/* ─── INDEPENDENT FEATURED PROJECTS ─── */}
        <section className="projects-section" id="work">
          <div className="wrap">
            <div className="section-head-reveal">
              <div className="section-label">01 / FEATURED WORK</div>
              <div className="section-header-split">
                <h2 className="section-title">
                  Independent<br />
                  <em>showcases.</em>
                </h2>
                <p className="section-header-desc">
                  Selected systems independently architected and coded by Abdul Moiz.
                  Combining algorithmic modeling, database internals, and rich interactive frontends.
                </p>
              </div>
            </div>

            <div className="projects-stack">
              {independentProjects.map((p, index) => (
                <article
                  key={p.num}
                  className={`project-card ${index % 2 === 1 ? 'reversed' : ''}`}
                >
                  {/* Left or Right: Interactive Visual Showcase */}
                  <div className="project-visual-slot">
                    {p.visual === 'ride' && <RideBalanceVisual />}
                    {p.visual === 'alumni' && <AlumniVisual />}
                    {p.visual === 'gait' && <GaitVisual />}
                  </div>

                  {/* Information & Engineering Description */}
                  <div className="project-info-card">
                    <div className="card-top-row">
                      <div className="card-index-cluster">
                        <span className="project-index">{p.num}</span>
                        <span className="project-count-sep">/</span>
                        <span className="project-total">03</span>
                      </div>
                      <div className="card-badge-cluster">
                        {p.flagship && (
                          <span className="badge flagship">
                            <Sparkles size={10} style={{ display: 'inline', marginRight: 4 }} />
                            FLAGSHIP PROJECT
                          </span>
                        )}
                        {p.upcoming && (
                          <span className="badge upcoming">
                            UPCOMING RELEASE
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="project-meta-kicker">{p.type}</div>
                    <h3 className="project-title">{p.name}</h3>
                    <p className="project-description">{p.desc}</p>

                    <div className="project-tech-tags">
                      {p.tags.map(tag => (
                        <span key={tag} className="tech-chip">{tag}</span>
                      ))}
                    </div>

                    <div className="project-card-footer">
                      {p.repo ? (
                        <a
                          href={p.repo}
                          target="_blank"
                          rel="noreferrer"
                          className="project-action-btn primary"
                        >
                          <Github size={14} />
                          <span>View Repository</span>
                          <ArrowUpRight size={14} className="action-arrow" />
                        </a>
                      ) : (
                        <div className="project-action-btn upcoming-placeholder">
                          <span>Repository In Progress</span>
                          <ExternalLink size={12} />
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ─── COLLABORATIVE PROJECTS: BUILT WITH OTHERS ─── */}
        <section className="collab-section" id="collab">
          <div className="wrap">
            <div className="section-head-reveal">
              <div className="section-label">02 / COLLABORATIVE WORK</div>
              <div className="section-header-split">
                <h2 className="section-title">
                  Built with<br />
                  <em>others.</em>
                </h2>
                <p className="section-header-desc">
                  Engineering in team environments and hackathons. Each entry explicitly states
                  Abdul Moiz's verified contribution without claiming sole authorship.
                </p>
              </div>
            </div>

            <div className="collab-grid">
              {collabProjects.map(proj => (
                <div key={proj.id} className="collab-card">
                  {/* Micro Visual Header */}
                  <div className="collab-visual-header">
                    {proj.visual === 'wildlife' && <WildlifeVisual />}
                    {proj.visual === 'finsentinel' && <FinSentinelVisual />}
                    {proj.visual === 'roadwatch' && <RoadWatchVisual />}
                    {proj.visual === 'forensics' && <SoftwareForensicsVisual />}
                  </div>

                  {/* Content Body */}
                  <div className="collab-body">
                    <div className="collab-role-row">
                      <span className="collab-role-pill">
                        <GitFork size={10} style={{ display: 'inline', marginRight: 4 }} />
                        {proj.role}
                      </span>
                      {proj.achievement && (
                        <span className="collab-award-pill">
                          🏆 {proj.achievement}
                        </span>
                      )}
                    </div>

                    <h3 className="collab-project-title">{proj.name}</h3>
                    <p className="collab-project-desc">{proj.desc}</p>

                    <div className="collab-tags">
                      {proj.tech.map(t => (
                        <span key={t} className="collab-chip">{t}</span>
                      ))}
                    </div>

                    <div className="collab-footer">
                      {proj.repo ? (
                        <a
                          href={proj.repo}
                          target="_blank"
                          rel="noreferrer"
                          className="collab-link"
                        >
                          <Github size={13} />
                          <span>View Collaborative Repository</span>
                          <ArrowUpRight size={13} className="collab-arrow" />
                        </a>
                      ) : (
                        <span className="collab-link disabled">
                          <span>Repository Internal / Resume Verified</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── RESEARCH & EXPERIENCE ─── */}
        <section className="research-section" id="research">
          <div className="wrap">
            <div className="section-head-reveal">
              <div className="section-label">03 / RESEARCH & EXPERIENCE</div>
              <div className="section-header-split">
                <h2 className="section-title">
                  Applied science &<br />
                  <em>systems practice.</em>
                </h2>
                <p className="section-header-desc">
                  Focused initiatives beyond standard coursework — exploring Physics-Informed ML,
                  hackathon achievements, and codebase analysis infrastructure.
                </p>
              </div>
            </div>

            <div className="research-grid">
              {researchAndExperience.map((item, idx) => (
                <div key={idx} className="research-card">
                  <div className="research-card-top">
                    <span className="research-badge-type">{item.type}</span>
                    <span className="research-status-pill" style={{ color: item.statusColor }}>
                      <span className="status-dot-mini" style={{ background: item.statusColor }} />
                      {item.status}
                    </span>
                  </div>

                  <h3 className="research-card-title">{item.title}</h3>
                  <p className="research-card-desc">{item.desc}</p>

                  <div className="research-tags">
                    {item.tags.map(t => (
                      <span key={t} className="research-chip">{t}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── ABOUT SECTION ─── */}
        <section className="about-section" id="about">
          <div className="wrap">
            <div className="section-head-reveal">
              <div className="section-label">04 / ABOUT ABDUL MOIZ</div>
            </div>

            <div className="about-layout">
              <div className="about-left-col">
                <h2 className="about-display-title">
                  CURIOUS BY NATURE.<br />
                  <em className="sage-italic">ENGINEER BY PRACTICE.</em>
                </h2>

                {/* Education Card */}
                <div className="education-box">
                  <div className="edu-box-head">
                    <GraduationCap size={16} style={{ color: 'var(--lime)' }} />
                    <span className="edu-label">FORMAL EDUCATION</span>
                  </div>
                  <div className="edu-degree">B.Tech in Computer Science</div>
                  <div className="edu-school">Vellore Institute of Technology (VIT), Vellore</div>
                  <div className="edu-badges">
                    <span className="edu-chip">2025 – 2029</span>
                    <span className="edu-chip cgpa">CGPA 8.96 / 10</span>
                    <span className="edu-chip">Second-Year Standing</span>
                  </div>
                </div>
              </div>

              <div className="about-right-col">
                <div className="editorial-lead">
                  I'm Abdul Moiz, a Computer Science student at VIT Vellore. I enjoy building software, exploring data-driven systems, and turning complex problems into useful products.
                </div>
                <p className="editorial-paragraph">
                  I'm strengthening my foundations in algorithms, software design, backend development, and applied AI while building practical projects that model real-world challenges — from dynamic fleet equilibrium in ride-hailing to physics-informed neural modeling.
                </p>
                <p className="editorial-paragraph">
                  I prioritize clean architecture, well-reasoned interfaces, and computational efficiency over superficial complexity. Currently looking for Software Development Engineer internship opportunities where I can solve demanding technical problems alongside experienced engineering teams.
                </p>

                <div className="about-highlights-grid">
                  <div className="highlight-stat">
                    <span className="stat-num">8.96</span>
                    <span className="stat-desc">CGPA Academic Standing</span>
                  </div>
                  <div className="highlight-stat">
                    <span className="stat-num">3rd</span>
                    <span className="stat-desc">HackGrid Hackathon Award</span>
                  </div>
                  <div className="highlight-stat">
                    <span className="stat-num">2029</span>
                    <span className="stat-desc">B.Tech Graduation Year</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── TECHNICAL TOOLKIT ─── */}
        <section className="toolkit-section" id="toolkit">
          <div className="wrap">
            <div className="section-head-reveal">
              <div className="section-label">05 / TECHNICAL TOOLKIT</div>
              <div className="section-header-split">
                <h2 className="section-title">
                  Tools I use to<br />
                  <em>make things work.</em>
                </h2>
                <p className="section-header-desc">
                  An editorial overview of languages, software engineering competencies, and frameworks.
                  No fabricated percentage bars or arbitrary skill ratings.
                </p>
              </div>
            </div>

            <div className="toolkit-editorial-grid">
              {toolkitData.map(group => (
                <div key={group.cat} className="toolkit-row">
                  <div className="toolkit-cat-col">
                    <span className="toolkit-cat-title">{group.cat}</span>
                    <p className="toolkit-cat-summary">{group.summary}</p>
                  </div>
                  <div className="toolkit-chips-col">
                    {group.items.map(item => (
                      <span key={item} className="toolkit-pill">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── CONTACT SECTION ─── */}
        <section className="contact-section" id="contact">
          {/* Parallax Background Monogram */}
          <div className="contact-bg-text" aria-hidden>
            BUILD
          </div>

          <div className="wrap contact-container">
            <div className="section-head-reveal">
              <div className="section-label">06 / GET IN TOUCH</div>
            </div>

            <h2 className="contact-headline">
              LET'S BUILD<br />
              <em className="sage-italic">SOMETHING GOOD.</em>
            </h2>

            <p className="contact-subhead">
              I'm actively seeking Software Development Engineer internships and collaborative engineering opportunities.
              Whether you want to discuss fleet repositioning, system architecture, or full-stack software, let's connect.
            </p>

            <a
              href="mailto:abdulmoiz7mz@gmail.com"
              className="contact-primary-email"
            >
              <Mail size={22} className="mail-icon" />
              <span className="email-address">abdulmoiz7mz@gmail.com</span>
              <ArrowUpRight size={24} className="email-arrow" />
            </a>

            <div className="contact-social-cluster">
              <a
                href="https://www.linkedin.com/in/abdul-moiz-512699380/"
                target="_blank"
                rel="noreferrer"
                className="social-dock-btn"
              >
                <Linkedin size={16} />
                <span>LinkedIn Profile</span>
                <ArrowUpRight size={13} className="dock-arrow" />
              </a>

              <a
                href="https://github.com/Moiz-2007"
                target="_blank"
                rel="noreferrer"
                className="social-dock-btn"
              >
                <Github size={16} />
                <span>GitHub Repositories</span>
                <ArrowUpRight size={13} className="dock-arrow" />
              </a>

              <a
                href="mailto:abdulmoiz7mz@gmail.com"
                className="social-dock-btn"
              >
                <Mail size={16} />
                <span>Copy Direct Email</span>
                <ArrowUpRight size={13} className="dock-arrow" />
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* ─── FOOTER ─── */}
      <footer className="footer">
        <div className="wrap footer-inner">
          <div className="footer-left">
            <span className="footer-copyright">© 2026 ABDUL MOIZ</span>
            <span className="footer-sep">·</span>
            <span className="footer-location">VIT VELLORE, INDIA</span>
          </div>
          <div className="footer-right">
            <a
              href="https://github.com/Moiz-2007"
              target="_blank"
              rel="noreferrer"
              className="footer-link"
            >
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/abdul-moiz-512699380/"
              target="_blank"
              rel="noreferrer"
              className="footer-link"
            >
              LinkedIn
            </a>
            <a
              href="#top"
              className="footer-link back-top"
              onClick={(e) => handleNavClick(e, '#top')}
            >
              Back to Top ↑
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
