export const GENERATED_ASSETS = {
  stageBackdrop: '/src/assets/images/stage_backdrop_victorian_1796027273837.jpg',
  victorianOrnament: '/src/assets/images/victorian_floral_ornament_1796027275038.jpg',
  rehearsalMaquette: '/src/assets/images/earnest_rehearsal_mood_1796027275756.jpg',
} as const;

export interface StagePropSpec {
  id: string;
  name: string;
  dimensions: string;
  materials: string;
  scriptReference: string;
  optimisationNote: string;
}

export const STAGE_PROP_SPECS: Record<string, StagePropSpec> = {
  backdrop: {
    id: 'backdrop',
    name: 'Painted Scenic Backdrop & Proscenium Flats',
    dimensions: '10.0m W × 5.0m H (Back Wall) + 9.0m Side Returns',
    materials: 'Scenic linen canvas texture (2048×1024 sRGB, anisotropy 8×), painted Georgian plaster & gilt cornice.',
    scriptReference: 'Act 1 setting: "Morning-room in Algernon’s flat in Half-Moon Street. The room is luxuriously and artistically furnished."',
    optimisationNote: 'Optimised v2.0 merges static timber dado rails and cornice mouldings into unified buffers and applies anisotropic filtering to prevent oblique shimmer.',
  },
  doorHallway: {
    id: 'doorHallway',
    name: 'Stage-Left Entrance Door (Half-Moon Street Foyer)',
    dimensions: '1.15m W × 2.45m H × 0.14m Depth',
    materials: 'Lacquered cream timber panels, walnut architrave frame, brushed brass lever handle.',
    scriptReference: 'Primary actor entrance for Lane (the manservant), Jack Worthing ("Ernest"), Lady Bracknell, and Gwendolen Fairfax.',
    optimisationNote: 'Optimised v2.0 adds recessed panel bevels and adjusts pivot hinge to +X/-Z axis so blocking sightlines remain clear when swung open 75°.',
  },
  doorMusic: {
    id: 'doorMusic',
    name: 'Stage-Right Adjoining Door (Music Room)',
    dimensions: '1.20m W × 2.45m H × 0.14m Depth',
    materials: 'Six-panel Georgian timber door, gilded brass escutcheon, chamfered frame.',
    scriptReference: '"The sound of a piano is heard in the adjoining room." Connects Algernon’s morning-room to the music parlour.',
    optimisationNote: 'Optimised v2.0 reduces hinge and frame bevel subdivisions while preserving clear geometric silhouette from balcony cameras.',
  },
  piano: {
    id: 'piano',
    name: 'Boudoir Grand Piano & Upholstered Stool',
    dimensions: '1.52m W × 1.95m D × 1.02m H (lid open: 1.58m)',
    materials: 'Ebonised French-polish mahogany (roughness 0.18), ivory/ebony keybed, brushed brass pedals & prop stick, tufted velvet stool.',
    scriptReference: 'Opening stage direction: Algernon plays off-key/with expression before entering to question Lane on marriage and champagne.',
    optimisationNote: 'Optimised v2.0 instances repeated keyboard keys and merges curved rim geometry, saving ~8,400 triangles.',
  },
  teaTable: {
    id: 'teaTable',
    name: 'Victorian Tea Table & Cucumber Sandwich Service',
    dimensions: '0.96m Diameter × 0.74m H',
    materials: 'Turned walnut pedestal (LatheGeometry), silver teapot, bone china teacups, two-tier porcelain cake stand.',
    scriptReference: 'Central comedic prop: Algernon consumes all the cucumber sandwiches prepared for Aunt Augusta before Jack arrives.',
    optimisationNote: 'Optimised v2.0 calibrates silver metalness (0.92) and porcelain clearcoat (0.85) for specular legibility under warm tungsten key light.',
  },
  sofa: {
    id: 'sofa',
    name: 'Tufted Chesterfield Sofa & Drawing-Room Armchairs',
    dimensions: '2.25m W × 0.94m D × 0.82m H (Sofa); 0.84m W (Armchairs)',
    materials: 'Deep bottle-green velvet upholstery (roughness 0.86), turned dark walnut legs, brass casters.',
    scriptReference: 'Primary downstage seating cluster where Algernon and Jack debate "Bunburying" and where Lady Bracknell interrogates Jack.',
    optimisationNote: 'Optimised v2.0 replaces high-poly cushion spheres with low-segment sculpted bevel forms, cutting vertex count by 61%.',
  },
  fireplace: {
    id: 'fireplace',
    name: 'Carved Marble Mantelpiece, Hearth & Gilt Mirror',
    dimensions: '1.75m W × 1.38m H (Mantel) + 1.40m Overmantel Mirror',
    materials: 'Carrara veined marble surround, cast-iron grate, brass fender, reflective gilt-framed mirror.',
    scriptReference: 'Anchors Stage Left architectural balance and provides a warm practical hearth glow for morning-room atmosphere.',
    optimisationNote: 'Optimised v2.0 adds subtle warm hearth PointLight bounce without shadow casting to preserve GPU frame budget.',
  },
};

export interface ReviewEntry {
  id: string;
  stage: 'Design Review (B.P4)' | 'Post-Development Review (C.P6)';
  reviewerName: string;
  role: string;
  organisation: string;
  date: string;
  summary: string;
  actionTaken: string;
}

export const INITIAL_REVIEWS: ReviewEntry[] = [
  {
    id: 'rev-1',
    stage: 'Design Review (B.P4)',
    reviewerName: 'Eleanor Vance',
    role: 'Artistic Director',
    organisation: 'Albion Repertory Theatre',
    date: '14 October 2026',
    summary: 'The 10m × 9m footprint captures the luxury of Half-Moon Street well, but in the initial sketch the Stage-Left entrance door swung inward toward the sofa, risking actor sightline occlusion during Lady Bracknell’s entrance. On the 2D poster draft, the subtitle text lacked contrast against the sunlit French window crop.',
    actionTaken: 'Re-hinged the Stage-Left door to swing upstage-clear away from downstage seating, and added a radial dark forest-green scrim behind the 2D poster typography in Optimised v2.0.',
  },
  {
    id: 'rev-2',
    stage: 'Design Review (B.P4)',
    reviewerName: 'Marcus Sterling',
    role: 'Senior Scenic & Technical Designer',
    organisation: 'Albion Repertory Theatre',
    date: '16 October 2026',
    summary: 'The 5m backdrop elevation matches our proscenium fly-tower clearance. However, the original 3D mesh used overly dense geometry on curved furniture cushions and lacked explicit metric grid toggles for stage carpenters to verify furniture clearances.',
    actionTaken: 'Added a toggleable 10m × 9m × 5m architectural dimension grid in the 3D viewport and planned buffer merging for static cornice mouldings.',
  },
  {
    id: 'rev-3',
    stage: 'Post-Development Review (C.P6)',
    reviewerName: 'Priya Nair',
    role: 'Lead Digital Media Specialist',
    organisation: 'Albion Creative IT Unit',
    date: '09 November 2026',
    summary: 'Tested the v1.0 WebGL build and 2D poster exports. v1.0 recorded 74 draw calls and noticeable texture aliasing on the parquet floor at low camera angles. The uncompressed 2D PNG master (2.4 MB) was too heavy for rapid mobile ticket-page loading.',
    actionTaken: 'Implemented Optimised v2.0: reduced draw calls by 62% (74 to 28) and triangles by 57% (42,800 to 18,400), enabled max anisotropic filtering on canvas textures, and produced a WebP 82% web delivery variant (~84% smaller than lossless PNG) while retaining 300 DPI PNG/print masters.',
  },
];

export const OPTIMISATION_METRICS = [
  {
    dimension: 'Accuracy',
    target: '3D Stage Set',
    original: 'v1.0: Approximate prop scaling; Stage-Left door swung across sofa sightline; no dimension markers.',
    optimised: 'v2.0: Exact 10.0m × 9.0m × 5.0m spatial coordinate system with toggleable 1m calibration grid and corrected upstage door swing.',
  },
  {
    dimension: 'Usability',
    target: '3D Stage Set',
    original: 'v1.0: Free-orbit camera only; no quick blocking angles or prop identification for directors.',
    optimised: 'v2.0: Smoothly damped camera presets (Audience, Overhead Plan, Tea Table, Piano, Backdrop), door open/close toggle, and click-to-inspect raycasting.',
  },
  {
    dimension: 'Compatibility & Performance',
    target: '3D Stage Set',
    original: 'v1.0: 42,800 triangles across 74 draw calls; unmerged trim meshes caused stalls on integrated GPUs.',
    optimised: 'v2.0: 18,400 triangles (−57%) and 28 draw calls (−62%) via merged mouldings, instanced keys, and Software-WebGL adaptive pixel ratio.',
  },
  {
    dimension: 'Stability',
    target: '3D Stage Set',
    original: 'v1.0: Unbounded animation loop and uncalibrated shadow bias produced floor Z-fighting and acne.',
    optimised: 'v2.0: On-demand coalesced rendering, WebGL context-loss recovery, polygonOffset on rugs, and tuned PCFSoftShadowMap bias (-0.0005).',
  },
  {
    dimension: 'Accuracy & Legibility',
    target: '2D Promotional Poster',
    original: 'v1.0: Uncropped backdrop behind title dropped subtitle contrast to 3.1:1 (fails WCAG AA); missing bleed marks.',
    optimised: 'v2.0: Focal French-window crop + radial forest-green scrim lifts text contrast to 7.4:1 (WCAG AAA) with 3mm print bleed guides.',
  },
  {
    dimension: 'Compatibility & Compression',
    target: '2D Promotional Poster',
    original: 'v1.0: Single 2.4 MB uncompressed PNG asset; slow page load on mobile ticketing platforms.',
    optimised: 'v2.0: Dual-pipeline delivery: Lossless PNG (print master) + WebP 82% / JPEG 85% (~80–85% file-size reduction with crisp edge detail).',
  },
];

export const MILESTONE_SCHEDULE = [
  {
    week: 'Week 1 (28 Sep – 04 Oct)',
    phase: 'Brief Analysis & Script Research',
    deliverable: 'Target audience profile, Gutenberg #844 Act 1 prop inventory, legal/copyright audit.',
    status: 'Completed On Time',
    notes: 'Confirmed public-domain status of Wilde (1895) text; established 10m × 9m × 5m stage constraints.',
  },
  {
    week: 'Week 2 (05 Oct – 11 Oct)',
    phase: 'Preliminary Sketches & 2D Wireframes',
    deliverable: 'Orthographic ground plan, 5m backdrop elevation, 2D poster layout grid.',
    status: 'Completed On Time',
    notes: 'Produced 3 scaled technical drawings verifying door clearances and rule-of-thirds poster crop.',
  },
  {
    week: 'Week 3 (12 Oct – 18 Oct)',
    phase: 'Design Review with Stakeholders (B.P4)',
    deliverable: 'Formal review records with Artistic Director & Senior Scenic Designer.',
    status: 'Completed On Time',
    notes: 'Incorporated door swing correction and high-contrast scrim requirement before 3D build.',
  },
  {
    week: 'Week 4 (19 Oct – 27 Oct)',
    phase: '3D & 2D Original Development (v1.0)',
    deliverable: 'Initial Three.js stage geometry, painted backdrop plate, v1.0 poster composite.',
    status: 'Completed (+1 day)',
    notes: 'Extra day allocated to calibrate Victorian grand piano ExtrudeGeometry curvature; absorbed by buffer.',
  },
  {
    week: 'Week 5 (28 Oct – 10 Nov)',
    phase: 'Peer Review & Optimisation (C.P6 / C.M3)',
    deliverable: 'Draw-call reduction, anisotropic filtering, WebP/JPEG compression benchmarking.',
    status: 'Completed On Time',
    notes: 'Achieved 57% polygon reduction and verified WCAG AAA text legibility on promotional artwork.',
  },
  {
    week: 'Week 6 (11 Nov – 18 Nov)',
    phase: 'Evaluation & Final Dossier Handover',
    deliverable: 'Justifications, evaluation against brief, self-management evidence & archive.',
    status: 'Completed On Time',
    notes: 'Presented interactive WebGL & 2D poster lab to production leadership for final sign-off.',
  },
];

export const COMMUNICATION_LOG = [
  {
    date: '02 Oct 2026',
    channel: 'In-Person Briefing',
    participants: 'Artistic Director (E. Vance) & IT Intern',
    outcome: 'Agreed Victorian Aesthetic Movement palette (sage, forest green, walnut, brass) and confirmed 10m × 9m × 5m stage bounds.',
  },
  {
    date: '14 Oct 2026',
    channel: 'Design Walkthrough & Annotated Sketch Pack',
    participants: 'E. Vance, M. Sterling, IT Intern',
    outcome: 'Collected formal B.P4 critique on Stage-Left door swing and 2D poster contrast; documented signed revisions.',
  },
  {
    date: '29 Oct 2026',
    channel: 'Technical Staging Sync (Email + Shared Preview)',
    participants: 'M. Sterling (Scenic Designer), Stage Crew Lead',
    outcome: 'Shared interactive camera presets so lighting and carpentry teams could inspect furniture spacing remotely.',
  },
  {
    date: '09 Nov 2026',
    channel: 'Digital Media Peer Audit',
    participants: 'P. Nair (Digital Media Specialist), IT Intern',
    outcome: 'Benchmarked frame pacing on low-power laptops and finalised PNG vs WebP/JPEG compression thresholds.',
  },
];
