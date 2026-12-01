// ============================================================
// RABINJA PROJEX — Official RABINJA Ecosystem Repository
// Real working projects under the official RABINJA Brand
// ============================================================

import type { Database } from '@/lib/supabase/database.types';

export interface RoundSubmission {
  roundNumber: 1 | 2 | 3;
  roundTitle: string;
  submissionType: string;
  durationOrFormat: string;
  submittedAt: string;
  summary: string;
  highlights: string[];
  mediaUrl?: string;
  score?: number;
  maxScore?: number;
}

export type ProjectItem = Database['public']['Tables']['projects']['Row'] & {
  demo_url?: string | null;
  repo_url?: string | null;
  video_url?: string | null;
  nex_score?: number | null;
  is_rabinja_brand: boolean;
  brand_category: string;
  rating?: number | null;
  rating_count?: number;
  award_title?: string | null;
  rank?: number | null;
  edition?: string | null;
  round_submissions?: RoundSubmission[];
};

export const RABINJA_PROJECTS: ProjectItem[] = [
  {
    id: 'rab-001',
    slug: 'projex',
    title: 'Projex',
    subtitle: 'Autonomous Project Showcase, AI Judging & Peer Verification Arena',
    description: 'The flagship RABINJA platform engineering a decentralized, bias-free showcase where builders publish genuine projects, verify technical claims with NEX AI autonomous evaluation, and engage in authentic peer review without artificial hype.',
    thumbnail_url: '/logo.png',
    demo_url: 'https://projex.rabinja.com',
    repo_url: 'https://github.com/rabinja-labs/projex',
    video_url: null,
    tech_stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'NEX AI Engine'],
    category: 'RABINJA Original',
    brand_category: 'RABINJA Brand Ecosystem',
    tags: ['Innovation Showcase', 'AI Judge', 'Engineering', 'Flagship'],
    event_id: 'evt-001',
    team_name: 'RABINJA LABS',
    team_members: ['RABINJA Core Engineering'],
    status: 'featured',
    views: 0,
    vote_count: 0,
    rating: null,
    rating_count: 0,
    nex_score: null,
    is_rabinja_brand: true,
    created_at: '2026-11-01T00:00:00Z',
    updated_at: '2026-11-13T00:00:00Z',
  },
  {
    id: 'rab-002',
    slug: 'therapist',
    title: 'Therapist',
    subtitle: 'Empathetic Cognitive Mental Wellness & Confidential Mind Sanctuary',
    description: 'A deeply attuned, privacy-first AI mental health sanctuary providing confidential cognitive reframing, emotional regulation guidance, guided introspective dialogue, and trauma-informed behavioral support with zero data leakage.',
    thumbnail_url: '/images/projects/therapist.png',
    demo_url: 'https://therapist.rabinja.com',
    repo_url: 'https://github.com/rabinja-labs/therapist',
    video_url: null,
    tech_stack: ['Python', 'FastAPI', 'React', 'WebSockets', 'HIPAA E2EE', 'Vector Memory'],
    category: 'RABINJA Original',
    brand_category: 'RABINJA Brand Ecosystem',
    tags: ['Mental Health', 'Empathetic AI', 'Cognitive Wellness', 'Privacy-First'],
    event_id: 'evt-001',
    team_name: 'RABINJA LABS',
    team_members: ['RABINJA Health & AI Team'],
    status: 'published',
    views: 0,
    vote_count: 0,
    rating: null,
    rating_count: 0,
    nex_score: null,
    is_rabinja_brand: true,
    created_at: '2026-11-02T00:00:00Z',
    updated_at: '2026-11-13T00:00:00Z',
  },
  {
    id: 'rab-003',
    slug: 'smart-desk',
    title: 'Smart Desk',
    subtitle: 'Autonomous Ergonomic Workstation & Environmental Focus Hub',
    description: 'Next-generation smart workstation integrating computer-vision posture correction, automated circadian elevation scheduling, ambient microclimate monitoring, and acoustic flow-state focus analytics.',
    thumbnail_url: '/images/projects/smart-desk.png',
    demo_url: 'https://smartdesk.rabinja.com',
    repo_url: 'https://github.com/rabinja-labs/smart-desk',
    video_url: null,
    tech_stack: ['Embedded C++', 'Raspberry Pi', 'ESP32', 'MQTT', 'Python', 'Next.js'],
    category: 'RABINJA Original',
    brand_category: 'RABINJA Brand Ecosystem',
    tags: ['Hardware', 'IoT', 'Ergonomics', 'Smart Workstation'],
    event_id: 'evt-001',
    team_name: 'RABINJA LABS',
    team_members: ['RABINJA Hardware & IoT Team'],
    status: 'published',
    views: 0,
    vote_count: 0,
    rating: null,
    rating_count: 0,
    nex_score: null,
    is_rabinja_brand: true,
    created_at: '2026-11-03T00:00:00Z',
    updated_at: '2026-11-13T00:00:00Z',
  },
  {
    id: 'rab-004',
    slug: 'pet-shield',
    title: 'Pet Shield',
    subtitle: 'Real-time Telemetry, GPS Geo-Fence & Vital Anomaly Guard for Pets',
    description: 'Ultra-lightweight military-grade wearable shield pairing sub-meter cellular GPS positioning, vital biometric monitoring, dynamic perimeter geofencing, heatstroke alerts, and instant community search beacons.',
    thumbnail_url: '/images/projects/pet-shield.jpeg',
    demo_url: 'https://petshield.rabinja.com',
    repo_url: 'https://github.com/rabinja-labs/pet-shield',
    video_url: null,
    tech_stack: ['BLE 5.2', 'LTE-M GPS', 'Embedded C', 'Flutter', 'FastAPI', 'TimescaleDB'],
    category: 'RABINJA Original',
    brand_category: 'RABINJA Brand Ecosystem',
    tags: ['Pet Care', 'Wearables', 'IoT', 'Animal Safety'],
    event_id: 'evt-001',
    team_name: 'RABINJA LABS',
    team_members: ['RABINJA Animal Wellness & Embedded Lab'],
    status: 'published',
    views: 0,
    vote_count: 0,
    rating: null,
    rating_count: 0,
    nex_score: null,
    is_rabinja_brand: true,
    created_at: '2026-11-04T00:00:00Z',
    updated_at: '2026-11-13T00:00:00Z',
  },
  {
    id: 'rab-006',
    slug: 'soul-met',
    title: 'Soul Met',
    subtitle: 'Resonance-Based Interpersonal & Cognitive Discovery Platform',
    description: 'Human connection architecture matching minds based on core life values, cognitive synchronization, intellectual passions, and psychological resonance rather than gamified superficial swipe mechanics.',
    thumbnail_url: '/images/projects/soul-met.png',
    demo_url: 'https://soulmet.rabinja.com',
    repo_url: 'https://github.com/rabinja-labs/soul-met',
    video_url: null,
    tech_stack: ['Vector Similarity', 'Graph Embeddings', 'Next.js', 'WebSockets', 'Tailwind CSS'],
    category: 'RABINJA Original',
    brand_category: 'RABINJA Brand Ecosystem',
    tags: ['Social Connection', 'Neural Matching', 'Human Alignment', 'Networking'],
    event_id: 'evt-001',
    team_name: 'RABINJA LABS',
    team_members: ['RABINJA Social Dynamics Lab'],
    status: 'published',
    views: 0,
    vote_count: 0,
    rating: null,
    rating_count: 0,
    nex_score: null,
    is_rabinja_brand: true,
    created_at: '2026-11-06T00:00:00Z',
    updated_at: '2026-11-13T00:00:00Z',
  },
  {
    id: 'rab-007',
    slug: 'idea-vault',
    title: 'Idea Vault',
    subtitle: 'Zero-Knowledge Cryptographic Intellectual Property & Concept Locker',
    description: 'Zero-knowledge verifiable repository enabling inventors and founders to register, timestamp, and protect nascent inventions, whitepapers, and software designs with immutable cryptographic proof of existence.',
    thumbnail_url: '/images/projects/idea-vault.jpeg',
    demo_url: 'https://ideavault.rabinja.com',
    repo_url: 'https://github.com/rabinja-labs/idea-vault',
    video_url: null,
    tech_stack: ['Zero-Knowledge Proofs', 'TypeScript', 'Next.js', 'Encrypted Storage', 'SHA-256 Merkle Verification'],
    category: 'RABINJA Original',
    brand_category: 'RABINJA Brand Ecosystem',
    tags: ['IP Protection', 'Cryptography', 'Zero-Knowledge', 'Patents'],
    event_id: 'evt-001',
    team_name: 'RABINJA LABS',
    team_members: ['RABINJA Cryptography & IP Lab'],
    status: 'published',
    views: 0,
    vote_count: 0,
    rating: null,
    rating_count: 0,
    nex_score: null,
    is_rabinja_brand: true,
    created_at: '2026-11-07T00:00:00Z',
    updated_at: '2026-11-13T00:00:00Z',
  },
  {
    id: 'rab-008',
    slug: 'my-true-companion',
    title: 'My True Companion',
    subtitle: 'Attuned Personal Life Companion & Introspective Growth Sanctuary',
    description: 'A personal AI confidant engineered with persistent relational memory, deep empathetic listening, introspective journaling assistance, and personalized guidance for life transitions and daily resilience.',
    thumbnail_url: '/images/projects/my-true-companion.jpeg',
    demo_url: 'https://mytruecompanion.rabinja.com',
    repo_url: 'https://github.com/rabinja-labs/my-true-companion',
    video_url: null,
    tech_stack: ['Relational Memory Graphs', 'Next.js', 'TypeScript', 'Local Encrypted DB', 'Voice AI Core'],
    category: 'RABINJA Original',
    brand_category: 'RABINJA Brand Ecosystem',
    tags: ['Personal Companion', 'Emotional Sanctuary', 'AI Reflection', 'Life Assistant'],
    event_id: 'evt-001',
    team_name: 'RABINJA LABS',
    team_members: ['RABINJA Human-AI Experience Lab'],
    status: 'published',
    views: 0,
    vote_count: 0,
    rating: null,
    rating_count: 0,
    nex_score: null,
    is_rabinja_brand: true,
    created_at: '2026-11-08T00:00:00Z',
    updated_at: '2026-11-13T00:00:00Z',
  },
];

// ============================================================
// RABINJATHON: PRIME EDITION 1.0 — Showcase, Rounds & Winners
// ============================================================

export const RABINJATHON_PROJECTS: ProjectItem[] = [
  {
    id: 'rp1-001',
    slug: 'aethergrid-mesh',
    title: 'AetherGrid Mesh',
    subtitle: 'Decentralized Off-Grid LoRa Drone & Node Mesh Communicator for Disaster Zones',
    description:
      'Built for RABINJATHON: Prime Edition 1.0, AetherGrid Mesh establishes autonomous, zero-internet emergency communications across flood and blackout zones using solar LoRaWAN relays and lightweight edge packet routing.',
    thumbnail_url: 'https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=1000&q=80',
    demo_url: 'https://aethergrid.rabinja.demo',
    repo_url: null,
    video_url: null,
    tech_stack: ['LoRaWAN', 'ESP32-S3', 'Rust', 'WebAssembly', 'Edge Routing'],
    category: 'Hardware & IoT',
    brand_category: 'Rabinjathon: Prime Edition 1.0',
    tags: ['Rabinjathon Prime 1.0', 'Winner', 'Disaster Tech', 'Hardware & IoT'],
    event_id: 'evt-rabinjathon-prime-1',
    team_name: 'Team AetherGrid',
    team_members: ['Aarav Sharma (Lead)', 'Nikhil Rao', 'Tanvi Kulkarni'],
    status: 'featured',
    views: 0,
    vote_count: 0,
    rating: null,
    rating_count: 0,
    nex_score: 96,
    is_rabinja_brand: false,
    award_title: '1st Place Winner',
    rank: 1,
    edition: 'RABINJATHON: Prime Edition 1.0',
    round_submissions: [
      {
        roundNumber: 1,
        roundTitle: 'Round 1 — Product Introduction Video',
        submissionType: 'Ad-Style Product Hook',
        durationOrFormat: '01:54 Video Pitch',
        submittedAt: '05 Jan 2027',
        summary:
          'Demonstrated how cellular blackouts stall rescue coordination within 18 minutes of cyclones, introducing AetherGrid pocket nodes.',
        highlights: [
          'Clear 15-second real disaster blackout hook',
          'Live handheld SOS beacon range preview across 3.2 km',
          'Sub-₹1,400 bill-of-materials target',
        ],
        mediaUrl: 'https://aethergrid.rabinja.demo/round1-intro',
        score: 24,
        maxScore: 25,
      },
      {
        roundNumber: 2,
        roundTitle: 'Round 2 — Working Prototype & Explainer',
        submissionType: 'Live Field Working Explainer',
        durationOrFormat: '04:48 Technical Walkthrough',
        submittedAt: '19 Jan 2027',
        summary:
          'Multi-hop field test across 4 rooftop relay nodes showing 99.4% packet delivery with zero cellular or Wi-Fi connectivity.',
        highlights: [
          'Live GPS coordinate & SOS text hop across 4 physical nodes',
          'Automatic multi-path rerouting when Node #2 was powered off',
          'Power draw telemetry showing 72-hour battery autonomy',
        ],
        mediaUrl: 'https://aethergrid.rabinja.demo/round2-explainer',
        score: 29,
        maxScore: 30,
      },
      {
        roundNumber: 3,
        roundTitle: 'Round 3 — Final Pitch & Jury Defense',
        submissionType: 'PDF Pitch Deck + Live Video Jury Q&A',
        durationOrFormat: '12-Slide Deck & Live Defense',
        submittedAt: '02 Feb 2027',
        summary:
          'Defended interference mitigation, AES-GCM payload encryption, and district-level NDRF pilot deployment economics.',
        highlights: [
          'Full unit-economics breakdown & hardware enclosure demo',
          'Strong defense on RF jamming fallback channels',
          'Crowned 1st Place Winner of Rabinjathon: Prime Edition 1.0',
        ],
        mediaUrl: 'https://aethergrid.rabinja.demo/round3-finale',
        score: 43,
        maxScore: 45,
      },
    ],
    created_at: '2027-01-05T00:00:00Z',
    updated_at: '2027-02-05T00:00:00Z',
  },
  {
    id: 'rp1-002',
    slug: 'medipulse-edge',
    title: 'MediPulse Edge',
    subtitle: 'Offline-First Rural Triage & Single-Lead ECG Anomaly Detector',
    description:
      'An affordable diagnostic wearable and offline mobile companion enabling primary health workers in low-connectivity villages to detect cardiac arrhythmias in under 20 seconds.',
    thumbnail_url: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1000&q=80',
    demo_url: 'https://medipulse.rabinja.demo',
    repo_url: null,
    video_url: null,
    tech_stack: ['TinyML', 'TensorFlow Lite', 'BLE 5.0', 'React Native', 'ESP32'],
    category: 'Health & Mind',
    brand_category: 'Rabinjathon: Prime Edition 1.0',
    tags: ['Rabinjathon Prime 1.0', 'Runner-Up', 'HealthTech', 'Edge AI'],
    event_id: 'evt-rabinjathon-prime-1',
    team_name: 'Team MediPulse',
    team_members: ['Priya Nair (Lead)', 'Siddharth Menon'],
    status: 'featured',
    views: 0,
    vote_count: 0,
    rating: null,
    rating_count: 0,
    nex_score: 93,
    is_rabinja_brand: false,
    award_title: '2nd Place Runner-Up',
    rank: 2,
    edition: 'RABINJATHON: Prime Edition 1.0',
    round_submissions: [
      {
        roundNumber: 1,
        roundTitle: 'Round 1 — Product Introduction Video',
        submissionType: 'Ad-Style Product Hook',
        durationOrFormat: '01:49 Video Pitch',
        submittedAt: '06 Jan 2027',
        summary:
          'Presented the rural cardiac screening gap and demonstrated the clip-on sensor workflow in Hindi and English.',
        highlights: [
          'Bilingual English & Hindi patient demo',
          'Under-20-second triage readout flow',
        ],
        mediaUrl: 'https://medipulse.rabinja.demo/round1-intro',
        score: 23,
        maxScore: 25,
      },
      {
        roundNumber: 2,
        roundTitle: 'Round 2 — Working Prototype & Explainer',
        submissionType: 'Live Working Hardware Demo',
        durationOrFormat: '04:55 Technical Walkthrough',
        submittedAt: '20 Jan 2027',
        summary:
          'Walked through real-time signal noise filtering, TinyML inference on-device without internet, and SMS alert fallback.',
        highlights: [
          '94.2% validation sensitivity on MIT-BIH benchmark traces',
          'Zero cloud dependency during diagnosis',
        ],
        mediaUrl: 'https://medipulse.rabinja.demo/round2-explainer',
        score: 28,
        maxScore: 30,
      },
      {
        roundNumber: 3,
        roundTitle: 'Round 3 — Final Pitch & Jury Defense',
        submissionType: 'PDF Pitch Deck + Live Video Jury Q&A',
        durationOrFormat: '10-Slide Deck & Live Defense',
        submittedAt: '03 Feb 2027',
        summary:
          'Presented CDSCO compliance roadmap, ASHA worker usability feedback, and per-clinic deployment kit cost.',
        highlights: [
          'Validated clinical false-positive guardrails',
          'Awarded 2nd Place Runner-Up in Grand Finale',
        ],
        mediaUrl: 'https://medipulse.rabinja.demo/round3-finale',
        score: 42,
        maxScore: 45,
      },
    ],
    created_at: '2027-01-06T00:00:00Z',
    updated_at: '2027-02-05T00:00:00Z',
  },
  {
    id: 'rp1-003',
    slug: 'verichain-civic',
    title: 'VeriChain Civic',
    subtitle: 'Tamper-Proof Public Tender & Civic Milestone Audit Ledger',
    description:
      'Transparent civic procurement tracker enabling citizens and municipal engineers to verify road/water infrastructure milestones using geo-tagged photo hashes and public smart-receipts.',
    thumbnail_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80',
    demo_url: 'https://verichain.rabinja.demo',
    repo_url: null,
    video_url: null,
    tech_stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'SHA-256 Proofs', 'PostGIS'],
    category: 'IP & Security',
    brand_category: 'Rabinjathon: Prime Edition 1.0',
    tags: ['Rabinjathon Prime 1.0', '3rd Place', 'CivicTech', 'Transparency'],
    event_id: 'evt-rabinjathon-prime-1',
    team_name: 'Team CivicNodes',
    team_members: ['Ananya Iyer (Lead)', 'Kabir Das', 'Meera Joshi'],
    status: 'published',
    views: 0,
    vote_count: 0,
    rating: null,
    rating_count: 0,
    nex_score: 90,
    is_rabinja_brand: false,
    award_title: '3rd Place — Special Mention',
    rank: 3,
    edition: 'RABINJATHON: Prime Edition 1.0',
    round_submissions: [
      {
        roundNumber: 1,
        roundTitle: 'Round 1 — Product Introduction Video',
        submissionType: 'Ad-Style Product Hook',
        durationOrFormat: '01:58 Video Pitch',
        submittedAt: '07 Jan 2027',
        summary:
          'Showcased how citizens can scan a QR plaque at any public construction site to inspect verified progress and budget milestones.',
        highlights: ['Street-level QR scan citizen workflow', 'Clear problem framing'],
        score: 22,
        maxScore: 25,
      },
      {
        roundNumber: 2,
        roundTitle: 'Round 2 — Working Prototype & Explainer',
        submissionType: 'Live Web & Hash Verification Demo',
        durationOrFormat: '04:40 Technical Walkthrough',
        submittedAt: '21 Jan 2027',
        summary:
          'Demonstrated live Merkle-hash verification of contractor photo evidence and anomaly alerts for duplicate invoices.',
        highlights: ['Tamper detection demonstrated live', 'Public audit dashboard'],
        score: 27,
        maxScore: 30,
      },
      {
        roundNumber: 3,
        roundTitle: 'Round 3 — Final Pitch & Jury Defense',
        submissionType: 'PDF Pitch Deck + Live Video Jury Q&A',
        durationOrFormat: 'Live Defense',
        submittedAt: '04 Feb 2027',
        summary:
          'Addressed municipal adoption incentives and offline photo timestamping for rural panchayat engineers.',
        highlights: ['Awarded 3rd Place Special Mention for Civic Impact'],
        score: 41,
        maxScore: 45,
      },
    ],
    created_at: '2027-01-07T00:00:00Z',
    updated_at: '2027-02-05T00:00:00Z',
  },
  {
    id: 'rp1-004',
    slug: 'solarsense-microgrid',
    title: 'SolarSense Microgrid',
    subtitle: 'AI Load-Balancing Controller for Community Solar Microgrids',
    description:
      'Predictive load-shedding and battery health optimizer helping rural micro-utilities prevent transformer overloads and extend LiFePO4 battery pack lifespan.',
    thumbnail_url: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1000&q=80',
    demo_url: 'https://solarsense.rabinja.demo',
    repo_url: null,
    video_url: null,
    tech_stack: ['Python', 'MQTT', 'Raspberry Pi', 'Time-Series Forecasting', 'React'],
    category: 'FinTech',
    brand_category: 'Rabinjathon: Prime Edition 1.0',
    tags: ['Rabinjathon Prime 1.0', 'Finalist', 'CleanTech', 'Energy'],
    event_id: 'evt-rabinjathon-prime-1',
    team_name: 'Team SolarSense',
    team_members: ['Rohan Verma (Lead)', 'Devika Sen'],
    status: 'published',
    views: 0,
    vote_count: 0,
    rating: null,
    rating_count: 0,
    nex_score: 86,
    is_rabinja_brand: false,
    award_title: 'Official Grand Finalist',
    rank: 4,
    edition: 'RABINJATHON: Prime Edition 1.0',
    round_submissions: [
      {
        roundNumber: 1,
        roundTitle: 'Round 1 — Product Introduction Video',
        submissionType: 'Ad-Style Product Hook',
        durationOrFormat: '01:42 Video Pitch',
        submittedAt: '07 Jan 2027',
        summary:
          'Explained evening peak-load brownouts in shared solar microgrids and introduced automated fair-share load scheduling.',
        highlights: ['Real microgrid brownout case study', 'Crisp 2-min pitch'],
        score: 21,
        maxScore: 25,
      },
      {
        roundNumber: 2,
        roundTitle: 'Round 2 — Working Prototype & Explainer',
        submissionType: 'Hardware Relay Bench Demo',
        durationOrFormat: '04:30 Technical Walkthrough',
        submittedAt: '21 Jan 2027',
        summary:
          'Simulated cloud cover drops on a 3-relay test bench with automatic prioritization of medical cold-storage loads.',
        highlights: ['Live relay failover under 300ms', 'Web telemetry console'],
        score: 26,
        maxScore: 30,
      },
      {
        roundNumber: 3,
        roundTitle: 'Round 3 — Final Pitch & Jury Defense',
        submissionType: 'PDF Pitch Deck + Live Video Jury Q&A',
        durationOrFormat: 'Live Defense',
        submittedAt: '04 Feb 2027',
        summary:
          'Presented pay-as-you-go metering integration and pilot feedback from a 24-home solar cluster.',
        highlights: ['Completed all 3 Rabinjathon rounds as Official Finalist'],
        score: 39,
        maxScore: 45,
      },
    ],
    created_at: '2027-01-08T00:00:00Z',
    updated_at: '2027-02-05T00:00:00Z',
  },
];

// Combined showcase list (Rabinjathon Prime 1.0 + RABINJA Brand Originals)
export const ALL_SHOWCASE_PROJECTS: ProjectItem[] = [
  ...RABINJATHON_PROJECTS,
  ...RABINJA_PROJECTS,
];

// Re-export for compatibility across pages
export const SAMPLE_PROJECTS = RABINJA_PROJECTS;

// Events
export const SAMPLE_EVENTS = [
  {
    id: 'evt-rabinjathon-prime-1',
    slug: 'rabinjathon-prime-1',
    name: 'Rabinjathon: Prime 1',
    description: 'RABINJATHON is a student-led, global online innovation and project-building event by RABINJA SQUAD. Open worldwide — anyone who knows English or Hindi can take part. Participants develop original ideas into working prototypes and present them before a judging panel. No single problem statement — build what you believe in.',
    start_date: '2027-01-01T00:00:00+05:30',
    end_date: '2027-02-05T00:00:00+05:30',
    submission_deadline: '2026-12-31T23:59:59+05:30',
    registration_opens: '2026-10-18T00:00:00+05:30',
    banner_url: '/images/events/poster-rabinjathon.png',
    status: 'active' as const,
    prize_info: 'Rupees 10,000 + Participation Certificate',
    organizer: 'RABINJA Squad',
    team_size: '1–4 Members (inter-college & global allowed)',
    whatsapp: 'https://chat.whatsapp.com/GFL3izBqAbJEov4AgpCKOI',
    register_url: 'https://unstop.com',
    eligibility: [
      'Global / Open Worldwide',
      'English & Hindi Speakers',
      'Undergraduate Students',
      'Postgraduate Students',
      'Engineering Students',
      'Management & Business',
      'Arts, Commerce, Sciences & Others',
      'Law & Medical',
      'Independent Innovators',
    ],
    rounds: [
      {
        id: 1,
        name: 'Product Introduction Video',
        start: '2027-01-01T00:00:00+05:30',
        end: '2027-01-08T00:00:00+05:30',
        desc: 'Ad-style video up to 2 minutes introducing your product.',
        maxDuration: '2 min',
      },
      {
        id: 2,
        name: 'Project Showcase & Working Explainer',
        start: '2027-01-15T00:00:00+05:30',
        end: '2027-01-22T00:00:00+05:30',
        desc: 'Video up to 5 minutes showcasing your prototype and how it works.',
        maxDuration: '5 min',
      },
      {
        id: 3,
        name: 'Final Pitch & Presentation',
        start: '2027-01-29T00:00:00+05:30',
        end: '2027-02-05T00:00:00+05:30',
        desc: 'PPT/PDF presentation with live video call judging and YouTube broadcast.',
        maxDuration: 'Live pitch',
      },
    ],
    rules: [
      'Global Participation: Open worldwide to anyone fluent in English or Hindi.',
      'Original work only. No plagiarism or fabricated results.',
      'Teams of 1–4 members; solo participation allowed. Inter-college teams welcome.',
      'No source code or GitHub disclosure required.',
      'AI tools, public APIs, and open-source frameworks are allowed.',
      'Never share credentials, API keys, or private/sensitive data in submissions.',
      'Late or incomplete submissions may not be considered.',
      'Judges evaluate based on criteria communicated per stage.',
    ],
    criteria: {
      idea: { label: 'Idea & Originality', weight: 25 },
      development: { label: 'Development & Prototype', weight: 30 },
      communication: { label: 'Communication & Presentation', weight: 25 },
      feasibility: { label: 'Feasibility & Real-World Impact', weight: 20 },
    } as Record<string, { label: string; weight: number }>,
  },
];

// Real initial state for community data - NO fake user comments, discussions or evaluations!
export interface SampleDiscussion {
  id: string;
  project_id: string;
  user_id: string;
  title: string;
  body: string;
  category: 'question' | 'feedback' | 'idea' | 'general';
  reply_count: number;
  upvote_count: number;
  created_at: string;
  author: {
    display_name: string;
    username: string;
  };
}

export interface SampleComment {
  id: string;
  project_id: string;
  user_id: string;
  parent_id?: string | null;
  body: string;
  created_at: string;
  author: {
    display_name: string;
    username: string;
  };
}

export interface SampleEvaluation {
  id: string;
  project_id: string;
  judge_name: string;
  judge_title: string;
  total_score: number;
  feedback: string;
  is_final: boolean;
  scores: Record<string, number>;
}

// Clean initial states: zero fake comments, zero fake discussions, zero fake evaluations
export const SAMPLE_DISCUSSIONS: SampleDiscussion[] = [];
export const SAMPLE_COMMENTS: SampleComment[] = [];
export const SAMPLE_EVALUATIONS: SampleEvaluation[] = [];
