/* ═══════════════════════════════════════════════════════════════
   CONTENT LAYER
   Every fact here is either supplied by Abdul Moiz directly or
   visible in the existing site. Nothing is inferred or invented.
   ═══════════════════════════════════════════════════════════════ */

export const PROFILE = {
  name: 'Abdul Moiz',
  display: 'ABDUL MOIZ',
  tagline: ['ABDUL MOIZ BUILDS SOFTWARE,', 'SYSTEMS & DIGITAL', 'EXPERIENCES.'],
  school: 'Vellore Institute of Technology — Computer Science.',
  degree: 'B.Tech Computer Science and Engineering',
  university: 'Vellore Institute of Technology, Vellore',
  years: '2025–2029',
  cgpa: '8.96',
  location: 'Vellore, India',
  timezone: 'INDIA / IST',
  email: 'abdulmoiz7mz@gmail.com',
  github: 'https://github.com/Moiz-2007',
  linkedin: 'https://www.linkedin.com/in/abdul-moiz-512699380/',
}

export const CHAPTERS = [
  { id: 'work', index: '01', label: 'Work' },
  { id: 'collab', index: '02', label: 'Collaborations' },
  { id: 'research', index: '03', label: 'Research' },
  { id: 'about', index: '04', label: 'About' },
  { id: 'toolkit', index: '05', label: 'Toolkit' },
  { id: 'contact', index: '06', label: 'Contact' },
]

export type FeaturedProject = {
  id: string
  index: string
  name: string
  kicker: string
  summary: string
  facts: { label: string; value: string }[]
  tech: string[]
  repo: string | null
  repoNote?: string
  figure: string
  accent: 'lime' | 'sage' | 'ivory'
}

export const FEATURED: FeaturedProject[] = [
  {
    id: 'ridebalance',
    index: '01',
    name: 'RideBalance',
    kicker: 'INDEPENDENT PROJECT · SIMULATION & SYSTEMS',
    summary:
      'A ride-hailing fleet repositioning system that considers changing demand, incoming drivers, zone-level supply and repositioning decisions across service zones.',
    facts: [
      { label: 'BUILT BY', value: 'Independent project' },
      { label: 'SYSTEM', value: 'Zone-level supply / demand modelling' },
      { label: 'DECISIONS', value: 'Repositioning under changing demand' },
      { label: 'STACK', value: 'Python · FastAPI · React · TypeScript' },
    ],
    tech: ['Python', 'FastAPI', 'React', 'TypeScript', 'Statistics', 'Simulation'],
    repo: 'https://github.com/Moiz-2007/RideBalance',
    figure: 'FIG. 01 — ZONE NETWORK / REPOSITIONING VECTORS',
    accent: 'lime',
  },
  {
    id: 'alumni',
    index: '02',
    name: 'Alumni Meet Management System',
    kicker: 'INDEPENDENT PROJECT · DESKTOP & DATABASES',
    summary:
      'A database-backed management system for organising institutional alumni events, tracking registrations and preserving structured operational records through a Java Swing interface on a MySQL backend.',
    facts: [
      { label: 'BUILT BY', value: 'Independent project' },
      { label: 'SYSTEM', value: 'Event, alumni and registration records' },
      { label: 'INTERFACE', value: 'Java Swing desktop application' },
      { label: 'STACK', value: 'Java · Swing · JDBC · MySQL' },
    ],
    tech: ['Java', 'Java Swing', 'JDBC', 'MySQL', 'Relational Schema'],
    repo: 'https://github.com/Moiz-2007/Alumni-Meet-Management-System',
    figure: 'FIG. 02 — ENTITY RELATIONSHIP / QUERY PATH',
    accent: 'sage',
  },
  {
    id: 'gait',
    index: '03',
    name: 'Gait Analysis',
    kicker: 'INDEPENDENT PROJECT · BIOMECHANICS & DATA',
    summary:
      'A Python application built to analyse human walking patterns using kinematic parameters, presenting the gait cycle and its measurement channels through a Streamlit interface.',
    facts: [
      { label: 'BUILT BY', value: 'Independent project' },
      { label: 'SYSTEM', value: 'Kinematic gait cycle analysis' },
      { label: 'INTERFACE', value: 'Streamlit data application' },
      { label: 'STACK', value: 'Python · Streamlit · Data analysis' },
    ],
    tech: ['Python', 'Streamlit', 'Data Analysis', 'Kinematics'],
    repo: null,
    repoNote: 'No public repository is available for this project.',
    figure: 'FIG. 03 — GAIT CYCLE / KINEMATIC CHANNELS',
    accent: 'ivory',
  },
]

export type Collaboration = {
  id: string
  index: string
  name: string
  role: string
  note?: string
  summary: string
  tech: string[]
  repo: string | null
  visual: 'wildlife' | 'finsentinel' | 'roadwatch' | 'forensics'
  accent: 'lime' | 'sage' | 'ivory' | 'mist'
}

export const COLLABORATIONS: Collaboration[] = [
  {
    id: 'wildlife',
    index: '01',
    name: 'Wildlife Sentinel',
    role: 'Frontend contribution',
    summary:
      'An automated wildlife monitoring platform for detecting animal presence near sensitive perimeter borders. Contributed the responsive web interface.',
    tech: ['React', 'Frontend'],
    repo: 'https://github.com/priynshsrivs/wildlife-sentinel',
    visual: 'wildlife',
    accent: 'sage',
  },
  {
    id: 'finsentinel',
    index: '02',
    name: 'FinSentinel',
    role: 'Backend assistance',
    note: 'Third place — HackGrid',
    summary:
      'An AI-powered finance agent that ingests transaction streams and flags suspicious activity. Assisted on the backend during a HackGrid hackathon build that placed third.',
    tech: ['Python', 'Backend', 'Hackathon'],
    repo: 'https://github.com/abhibeast112-lgtm/hackGrid_fin-sentinel',
    visual: 'finsentinel',
    accent: 'lime',
  },
  {
    id: 'roadwatch',
    index: '03',
    name: 'RoadWatch',
    role: 'Collaborative project',
    summary:
      'A road-safety system combining sensor feeds and visual surface inspection to surface potholes and dangerous road anomalies for infrastructure monitoring.',
    tech: ['Computer Vision', 'Data Capture', 'Mapping'],
    repo: 'https://github.com/chandradharvasireddy-19/roadwatch',
    visual: 'roadwatch',
    accent: 'mist',
  },
  {
    id: 'forensics',
    index: '04',
    name: 'Software Forensics',
    role: 'Backend development',
    summary:
      'Backend development for a Python-based code repository analysis tool, as described in my resume. Works across parsing, inspection and reporting of repository structure.',
    tech: ['Python', 'Backend', 'Repository Analysis'],
    repo: null,
    visual: 'forensics',
    accent: 'ivory',
  },
]

export const RESEARCH = {
  label: 'ACTIVE RESEARCH',
  title: 'Hydrodynamic analysis of a hybrid breakwater–wave energy converter',
  method: 'using Physics-Informed Neural Networks',
  status: 'IN PROGRESS',
  summary:
    'A research initiative applying Physics-Informed Neural Networks to the hydrodynamic analysis of a hybrid breakwater integrated with a wave energy converter.',
  fields: [
    { label: 'FIELD', value: 'Coastal & offshore hydrodynamics' },
    { label: 'METHOD', value: 'Physics-Informed Neural Networks' },
    { label: 'SUBJECT', value: 'Hybrid breakwater + wave energy converter' },
    { label: 'STATUS', value: 'Research in progress' },
  ],
  channels: [
    { id: 'CH-01', label: 'SURFACE ELEVATION', value: 'η(x,t)' },
    { id: 'CH-02', label: 'FLUID VELOCITY', value: 'u(x,z,t)' },
    { id: 'CH-03', label: 'PRESSURE FIELD', value: 'p(x,z,t)' },
  ],
}

export const TOOLKIT = [
  {
    cat: 'LANGUAGES',
    summary: 'Core implementation languages',
    items: ['C', 'C++', 'Python', 'Java'],
  },
  {
    cat: 'FRONTEND',
    summary: 'Interface construction',
    items: ['React', 'TypeScript', 'HTML', 'CSS'],
  },
  {
    cat: 'BACKEND',
    summary: 'Services and data access',
    items: ['FastAPI', 'JDBC', 'Backend development'],
  },
  {
    cat: 'DATABASES',
    summary: 'Relational storage and modelling',
    items: ['MySQL', 'DBMS'],
  },
  {
    cat: 'FOUNDATIONS',
    summary: 'Computer science fundamentals',
    items: ['Data structures & algorithms', 'Object-oriented programming', 'Algorithms', 'Statistics'],
  },
  {
    cat: 'TOOLS',
    summary: 'Everyday engineering environment',
    items: ['Git', 'GitHub', 'VS Code'],
  },
]
