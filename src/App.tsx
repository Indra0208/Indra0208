import React, { useState } from 'react';
import { Printer, ArrowUpRight, Plus, CheckCircle2 } from 'lucide-react';
import {
  COMMUNICATION_LOG,
  GENERATED_ASSETS,
  INITIAL_REVIEWS,
  MILESTONE_SCHEDULE,
  OPTIMISATION_METRICS,
  ReviewEntry,
} from './data/btecDossierData';
import { DesignSketches } from './components/DesignSketches';
import { Stage3DViewer } from './components/Stage3DViewer';
import { Poster2DStudio } from './components/Poster2DStudio';

type DocTab = 'brief' | 'research' | 'legal' | 'technical' | 'sketches';

export default function App() {
  const [activeDocTab, setActiveDocTab] = useState<DocTab>('brief');
  const [reviews, setReviews] = useState<ReviewEntry[]>(INITIAL_REVIEWS);
  const [showReviewForm, setShowReviewForm] = useState(false);

  const [newReviewer, setNewReviewer] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newStage, setNewStage] = useState<ReviewEntry['stage']>('Post-Development Review (C.P6)');
  const [newSummary, setNewSummary] = useState('');
  const [newAction, setNewAction] = useState('');

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewer.trim() || !newSummary.trim()) return;
    const entry: ReviewEntry = {
      id: `rev-${Date.now()}`,
      stage: newStage,
      reviewerName: newReviewer.trim(),
      role: newRole.trim() || 'Peer Reviewer',
      organisation: 'Albion Repertory Theatre',
      date: 'November 2026',
      summary: newSummary.trim(),
      actionTaken: newAction.trim() || 'Logged for verification in final product review.',
    };
    setReviews((prev) => [...prev, entry]);
    setNewReviewer('');
    setNewRole('');
    setNewSummary('');
    setNewAction('');
    setShowReviewForm(false);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#1C1917] flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#FAF8F3]/95 border-b border-stone-200 px-6 lg:px-10 py-4 flex items-center justify-between gap-8">
        <a
          href="#overview"
          className="font-serif text-xl font-semibold tracking-tight text-stone-900 whitespace-nowrap shrink-0"
        >
          Earnest Stage Studio
        </a>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600">
          <a href="#overview" className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
            Overview
          </a>
          <a href="#design-docs" className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
            Design Docs
          </a>
          <a href="#stage-3d" className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
            3D Stage Set
          </a>
          <a href="#poster-2d" className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
            2D Poster Lab
          </a>
          <a href="#reviews-eval" className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
            Reviews &amp; Eval
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1B4332] rounded-lg hover:bg-[#143326] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Dossier</span>
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-6 lg:px-10 py-10 space-y-20">
        {/* SECTION 1: HERO OVERVIEW & SPECIFICATION STRIP */}
        <section id="overview" className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <p className="text-xs font-medium text-stone-500">
                  Pearson BTEC Unit 16 · Learning Aims B &amp; C · Albion Repertory Theatre Internship
                </p>
                <h1 className="font-serif text-4xl lg:text-5xl font-semibold tracking-tight text-stone-900 leading-[1.12]">
                  The Importance of Being Earnest — Act 1 Stage &amp; Promotional Graphics
                </h1>
                <p className="text-base text-stone-700 leading-relaxed max-w-2xl">
                  Digital 2D and 3D production portfolio prepared for the Artistic Director and scenic crew. Presents the scaled 10m × 9m × 5m WebGL stage model of Algernon Moncrieff’s Half-Moon Street morning-room alongside the composited promotional playbill artwork, peer reviews, optimisation benchmarks, and full project evaluation.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#stage-3d"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1B4332] rounded-lg hover:bg-[#143326] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Inspect 3D Stage Set</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                <a
                  href="#poster-2d"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-stone-900 bg-[#F2EFE8] border border-stone-300 rounded-lg hover:bg-stone-200 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Open 2D Poster Lab</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <figure className="h-full flex flex-col">
                <div className="relative flex-1 min-h-[280px] rounded-xl overflow-hidden border border-stone-300 bg-stone-200">
                  <img
                    src={GENERATED_ASSETS.rehearsalMaquette}
                    alt="Scaled Victorian scenic workshop maquette for Act 1 of The Importance of Being Earnest"
                    referrerPolicy="no-referrer"
                    className="w-full h-full lg:h-full object-cover block"
                  />
                </div>
                <figcaption className="text-xs font-serif italic text-stone-500 mt-2">
                  Fig. 1 — Physical scenic reference aesthetic guiding the 1895 Half-Moon Street 3D digital stage set.
                </figcaption>
              </figure>
            </div>
          </div>

          {/* 4-Column Quantitative Production Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 border-t border-b border-stone-300 py-6">
            <div>
              <p className="text-xs text-stone-500">Stage Floor Footprint</p>
              <p className="font-mono tabular-nums text-2xl font-semibold text-stone-900 mt-1">10.0m × 9.0m</p>
              <p className="text-xs text-stone-600 mt-0.5">5.0m rear scenic backdrop</p>
            </div>
            <div>
              <p className="text-xs text-stone-500">3D Mesh Optimisation</p>
              <p className="font-mono tabular-nums text-2xl font-semibold text-[#1B4332] mt-1">−57% Tris</p>
              <p className="text-xs text-stone-600 mt-0.5">42,800 → 18,400 triangles</p>
            </div>
            <div>
              <p className="text-xs text-stone-500">Draw Call Budget</p>
              <p className="font-mono tabular-nums text-2xl font-semibold text-[#1B4332] mt-1">28 Calls</p>
              <p className="text-xs text-stone-600 mt-0.5">Down from 74 in v1.0 (−62%)</p>
            </div>
            <div>
              <p className="text-xs text-stone-500">2D Poster Accessibility</p>
              <p className="font-mono tabular-nums text-2xl font-semibold text-stone-900 mt-1">7.4 : 1 AAA</p>
              <p className="text-xs text-stone-600 mt-0.5">WebP 82% + 300 DPI PNG master</p>
            </div>
          </div>
        </section>

        {/* SECTION 2: DESIGN DOCUMENTATION (B.P3) */}
        <section id="design-docs" className="space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-300 pb-4">
            <div>
              <p className="text-xs font-medium text-stone-500">Learning Aim B · Criteria B.P3</p>
              <h2 className="font-serif text-3xl font-semibold text-stone-900 mt-1">
                01. Design Documentation &amp; Technical Specification
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EBE6DF] rounded-lg no-print">
              {(
                [
                  { id: 'brief', label: 'Brief & Audience' },
                  { id: 'research', label: 'Research & Planning' },
                  { id: 'legal', label: 'Legal & Sources' },
                  { id: 'technical', label: 'Specs & Compression' },
                  { id: 'sketches', label: 'Preliminary Sketches' },
                ] as { id: DocTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveDocTab(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeDocTab === tab.id
                      ? 'bg-white text-stone-900 shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {activeDocTab === 'brief' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-5 text-[15px] text-stone-700 leading-relaxed">
                <h3 className="font-serif text-2xl font-semibold text-stone-900">
                  Client Brief, Purpose &amp; Act 1 Script Alignment
                </h3>
                <p>
                  <strong>Purpose:</strong> Following the initial IT capabilities presentation to the Artistic Director at Albion Repertory Theatre, two coordinated digital graphic deliverables were commissioned for the autumn production of Oscar Wilde’s <em>The Importance of Being Earnest</em> (1895): (1) an interactive 3D pre-visualisation model of the Act 1 stage set, and (2) a 2D promotional background graphic derived directly from the stage backdrop paired with period ornamental assets.
                </p>
                <p>
                  <strong>Spatial &amp; Scenic Requirements:</strong> In Act 1 (<em>Project Gutenberg EBook #844</em>), the setting is specified as the <em>“Morning-room in Algernon’s flat in Half-Moon Street. The room is luxuriously and artistically furnished. The sound of a piano is heard in the adjoining room.”</em> The theatre’s proscenium stage measures exactly <strong>10.0m wide by 9.0m deep</strong>, bounded at the rear by a <strong>5.0m tall painted scenic backdrop</strong>. Practical architectural doors must accommodate actor entrances from the flat’s hallway (Stage Left) and the adjoining music room (Stage Right), alongside period furniture: Chesterfield sofa, armchairs, tea table with silver service and cucumber sandwiches, carved fireplace, and boudoir grand piano.
                </p>
                <p>
                  <strong>Target Audience:</strong> Dual stakeholder groups: (a) <em>Internal production crew</em> (Artistic Director, scenic carpenters, lighting technicians) verifying blocking, sightlines, and prop placement; and (b) <em>External theatre patrons</em> (aged 25–65, regional repertory subscribers, literature students) engaging with online ticketing pages, social previews, and foyer A3 posters.
                </p>
              </div>

              <div className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-6 space-y-4">
                <h4 className="font-serif text-lg font-semibold text-stone-900">
                  Visual Themes &amp; Period Aesthetics
                </h4>
                <p className="text-sm text-stone-700 leading-relaxed">
                  Inspired by London’s 1895 Aesthetic Movement (specifically the St James’s Theatre premiere), the visual identity balances aristocratic Mayfair warmth with Wildean satirical poise:
                </p>
                <dl className="divide-y divide-stone-200 border-t border-stone-200 text-xs">
                  <div className="py-3 flex items-center justify-between gap-4">
                    <dt className="font-medium text-stone-600">Primary Scenic Wall</dt>
                    <dd className="flex items-center gap-2 font-mono text-stone-900">
                      <span className="w-3.5 h-3.5 rounded-sm bg-[#8F9B8B] border border-stone-300 inline-block" />
                      <span>Sage Distemper (#8F9B8B)</span>
                    </dd>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <dt className="font-medium text-stone-600">Upholstery &amp; Carnation Motif</dt>
                    <dd className="flex items-center gap-2 font-mono text-stone-900">
                      <span className="w-3.5 h-3.5 rounded-sm bg-[#1B4332] border border-stone-300 inline-block" />
                      <span>Bottle Velvet (#1B4332)</span>
                    </dd>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <dt className="font-medium text-stone-600">Cornice &amp; Playbill Trim</dt>
                    <dd className="flex items-center gap-2 font-mono text-stone-900">
                      <span className="w-3.5 h-3.5 rounded-sm bg-[#C8A24B] border border-stone-300 inline-block" />
                      <span>Burnished Gilt (#C8A24B)</span>
                    </dd>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <dt className="font-medium text-stone-600">Typography Pairing</dt>
                    <dd className="text-stone-900 font-medium">Playfair Display + Plus Jakarta Sans</dd>
                  </div>
                </dl>
              </div>
            </div>
          )}

          {activeDocTab === 'research' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
                <h3 className="font-serif text-xl font-semibold text-stone-900">
                  Market &amp; Theatrical Precedent Research
                </h3>
                <p className="text-sm text-stone-700 leading-relaxed">
                  Comparative research examined historic London West End revivals (Vaudeville Theatre and National Theatre production archives) alongside modern digital stage visualisations described in <em>Carver (2003), Computer Visualization for the Theatre</em>. Key insights shaped both products:
                </p>
                <ul className="list-disc pl-5 text-sm text-stone-700 space-y-2 leading-relaxed">
                  <li>
                    <strong>Interactive Pre-Visualisation Reduces Build Rework:</strong> Allowing directors to toggle between Audience Stalls, Overhead Plan, and Close-Up Tea Table viewpoints identifies blocking conflicts (such as inward-swinging doors) prior to timber flat construction.
                  </li>
                  <li>
                    <strong>Visual Continuity Across 3D &amp; 2D:</strong> Reusing the central French-window motif from the 5m stage backdrop inside the 2D poster establishes immediate brand recognition between print playbills and the live stage curtain-up.
                  </li>
                  <li>
                    <strong>Aesthetic Symbolism:</strong> Oscar Wilde famously associated the green carnation with the 1890s Aesthetic Movement; incorporating stylised green carnations into the 2D ornamental frame anchors period authenticity without visual clutter.
                  </li>
                </ul>
              </div>

              <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
                <h3 className="font-serif text-xl font-semibold text-stone-900">
                  Process Planning &amp; Production Pipeline
                </h3>
                <p className="text-sm text-stone-700 leading-relaxed">
                  A structured six-stage waterfall-iterative workflow was planned to align with rehearsal deadlines:
                </p>
                <ol className="list-decimal pl-5 text-sm text-stone-700 space-y-2 leading-relaxed">
                  <li><strong>Discovery &amp; Script Audit:</strong> Extract Act 1 props, entrances, and spatial dimensions from Gutenberg #844.</li>
                  <li><strong>2D Orthographic Drafting:</strong> Produce 1:50 ground plan, 5m backdrop elevation, and 3:4 poster wireframe.</li>
                  <li><strong>Peer Design Review (B.P4):</strong> Present sketches to Artistic Director and Scenic Designer for sign-off.</li>
                  <li><strong>v1.0 Asset Creation:</strong> Build procedural 3D Three.js stage groups, generate painted scenic plates, composite v1.0 poster.</li>
                  <li><strong>Optimisation &amp; Testing (C.M3):</strong> Reduce draw calls/polygons, calibrate PBR lighting, benchmark WebP/JPEG compression, conduct C.P6 review.</li>
                  <li><strong>Final Handover (BC.D2 / BC.D3):</strong> Export print/web masters and document full critical evaluation.</li>
                </ol>
              </div>
            </div>
          )}

          {activeDocTab === 'legal' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
                <h3 className="font-serif text-xl font-semibold text-stone-900">
                  Legal, Copyright &amp; Ethical Considerations
                </h3>
                <ul className="list-disc pl-5 text-sm text-stone-700 space-y-2.5 leading-relaxed">
                  <li>
                    <strong>Copyright &amp; Public Domain Status:</strong> Oscar Wilde died in 1900; under UK Copyright, Designs and Patents Act 1988 (life + 70 years), the original 1895 play text (<em>Project Gutenberg #844</em>) is fully in the public domain. No performance royalties apply to the script text or historical quotes used in the promotional artwork.
                  </li>
                  <li>
                    <strong>Asset Ownership &amp; Licensing:</strong> Rather than scraping copyrighted photographs of commercial West End sets, all 3D geometries are procedurally constructed in TypeScript/Three.js, textures (parquet oak, Aubusson rug) are generated mathematically via HTML5 Canvas, and scenic backdrop/ornamental plates were generated specifically for this production with full commercial/educational clearance.
                  </li>
                  <li>
                    <strong>Ethical Representation &amp; Accessibility:</strong> Promotional graphics adhere to WCAG 2.1 Level AA/AAA contrast standards (achieving 7.4:1 on v2.0), ensuring visually impaired patrons can read performance dates and venue metadata clearly without misleading ticketing claims.
                  </li>
                </ul>
              </div>

              <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
                <h3 className="font-serif text-xl font-semibold text-stone-900">
                  Sources of Images, Fonts &amp; Technical References
                </h3>
                <dl className="divide-y divide-stone-200 border-t border-stone-200 text-sm">
                  <div className="py-3">
                    <dt className="font-semibold text-stone-900">Play Script Reference</dt>
                    <dd className="text-stone-600 mt-0.5">
                      Wilde, O. (1895). <em>The Importance of Being Earnest</em>, Act 1. Project Gutenberg EBook #844 (Public Domain).
                    </dd>
                  </div>
                  <div className="py-3">
                    <dt className="font-semibold text-stone-900">Procedural &amp; Bespoke Visual Assets</dt>
                    <dd className="text-stone-600 mt-0.5">
                      Custom 10m×5m Georgian morning-room scenic backdrop plate; Aesthetic Movement carnation border plate; HTML5 Canvas procedural parquet &amp; Aubusson rug textures.
                    </dd>
                  </div>
                  <div className="py-3">
                    <dt className="font-semibold text-stone-900">Typography Licenses</dt>
                    <dd className="text-stone-600 mt-0.5">
                      Playfair Display, Plus Jakarta Sans, and JetBrains Mono — distributed under SIL Open Font License (OFL) via Google Fonts.
                    </dd>
                  </div>
                  <div className="py-3">
                    <dt className="font-semibold text-stone-900">Academic Literature</dt>
                    <dd className="text-stone-600 mt-0.5">
                      Carver, G. (2003) <em>Computer Visualization for the Theatre</em>; Caplin, S. (2013) <em>3D Photoshop</em>; Hughes &amp; Van Dam (2013) <em>Computer Graphics: Principles and Practice</em>.
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          )}

          {activeDocTab === 'technical' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
                <h3 className="font-serif text-lg font-semibold text-stone-900">
                  Delivery Platform, Hardware &amp; Software
                </h3>
                <p className="text-sm text-stone-700 leading-relaxed">
                  <strong>Intended Delivery Platform:</strong> Cross-platform WebGL 2.0 browser viewport for rehearsal tablets/desktops (no proprietary CAD viewer install needed) paired with dual 2D deliverables: 300 DPI print playbill master and compressed web hero artwork.
                </p>
                <p className="text-sm text-stone-700 leading-relaxed">
                  <strong>Hardware Spec:</strong> Workstation with 16 GB RAM, dedicated or integrated WebGL 2.0 GPU (tested across hardware GPU and SwiftShader software fallback), and sRGB-calibrated IPS display.
                </p>
                <p className="text-sm text-stone-700 leading-relaxed">
                  <strong>Software Stack:</strong> Three.js PBR engine, TypeScript, HTML5 2D Canvas compositor, and SVG vector drafting tools.
                </p>
              </div>

              <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
                <h3 className="font-serif text-lg font-semibold text-stone-900">
                  Graphics Processing &amp; Editing Techniques
                </h3>
                <ul className="list-disc pl-4 text-sm text-stone-700 space-y-2 leading-relaxed">
                  <li><strong>Procedural Modelling:</strong> <code className="font-mono text-xs">ExtrudeGeometry</code> bevels for the curved grand piano rim; <code className="font-mono text-xs">LatheGeometry</code> for turned walnut tea-table pedestals and piano legs; <code className="font-mono text-xs">InstancedMesh</code> for 36 piano keys.</li>
                  <li><strong>PBR Material Calibration:</strong> Differentiated surface roughness (velvet 0.86 vs ebonised clearcoat piano 0.16 vs brushed brass metalness 0.90) illuminated by 3-point theatrical lights and <code className="font-mono text-xs">RoomEnvironment</code> IBL.</li>
                  <li><strong>2D Compositing:</strong> Arched clipping paths, focal backdrop cropping, radial contrast scrims, and 3mm bleed/safe-margin overlays.</li>
                </ul>
              </div>

              <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
                <h3 className="font-serif text-lg font-semibold text-stone-900">
                  Compression Strategy &amp; User Experience
                </h3>
                <p className="text-sm text-stone-700 leading-relaxed">
                  <strong>Use of Compression:</strong> Lossless PNG is preserved strictly for archival masters and print litho plates where zero compression artefacts are tolerated. For digital ticketing pages and social previews, <strong>WebP (82% lossy)</strong> and <strong>JPEG (85% lossy)</strong> reduce payload size by ~80–85% while retaining crisp serif letterforms.
                </p>
                <p className="text-sm text-stone-700 leading-relaxed">
                  <strong>User Experience (UX):</strong> The 3D viewport uses a collapsible bottom dock so controls never obscure the stage, smooth exponential camera damping between preset blocking views, click-to-inspect prop callouts, and adaptive pixel-ratio throttling so laptops remain responsive.
                </p>
              </div>
            </div>
          )}

          {activeDocTab === 'sketches' && <DesignSketches />}
        </section>

        {/* SECTION 3: INTERACTIVE 3D STAGE SET (C.P5 / C.M3) */}
        <section id="stage-3d" className="space-y-6">
          <div className="border-b border-stone-300 pb-4">
            <p className="text-xs font-medium text-stone-500">
              Learning Aim C · Criteria C.P5 &amp; C.M3 · Interactive WebGL Deliverable
            </p>
            <h2 className="font-serif text-3xl font-semibold text-stone-900 mt-1">
              02. 3D Stage Set Model — Act 1 (10m × 9m × 5m)
            </h2>
            <p className="text-sm text-stone-600 mt-1.5 max-w-3xl">
              Switch between <strong>Original v1.0</strong> and <strong>Optimised v2.0</strong> inside the dock below to compare door-swing blocking, theatrical hearth/footlight illumination, anisotropic texture sharpening, and geometry/draw-call efficiency.
            </p>
          </div>

          <Stage3DViewer />
        </section>

        {/* SECTION 4: INTERACTIVE 2D PROMOTIONAL GRAPHIC LAB (C.P5 / C.M3) */}
        <section id="poster-2d" className="space-y-6">
          <div className="border-b border-stone-300 pb-4">
            <p className="text-xs font-medium text-stone-500">
              Learning Aim C · Criteria C.P5 &amp; C.M3 · Interactive 2D Compositor &amp; Compression Lab
            </p>
            <h2 className="font-serif text-3xl font-semibold text-stone-900 mt-1">
              03. 2D Promotional Background Graphic Studio
            </h2>
            <p className="text-sm text-stone-600 mt-1.5 max-w-3xl">
              Combines a focal architectural crop of the 3D stage backdrop with the Aesthetic-Movement green-carnation border asset. Compare Original v1.0 against Optimised v2.0, inspect print bleed marks, and measure real PNG, WebP, and JPEG compression outputs.
            </p>
          </div>

          <Poster2DStudio />
        </section>

        {/* SECTION 5: PEER REVIEWS, JUSTIFICATION, OPTIMISATION, EVALUATION & SELF-MANAGEMENT */}
        <section id="reviews-eval" className="space-y-14">
          <div className="border-b border-stone-300 pb-4">
            <p className="text-xs font-medium text-stone-500">
              Criteria B.P4, B.M2, C.P6, C.M3, BC.D2 &amp; BC.D3
            </p>
            <h2 className="font-serif text-3xl font-semibold text-stone-900 mt-1">
              04. Peer Reviews, Justification &amp; Critical Evaluation
            </h2>
          </div>

          {/* 5A. Stakeholder & Peer Reviews (B.P4 & C.P6) */}
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-serif text-2xl font-semibold text-stone-900">
                  Stakeholder &amp; Peer Review Records (B.P4 &amp; C.P6)
                </h3>
                <p className="text-sm text-stone-600 mt-1">
                  Documented feedback gathered across both the preliminary design stage and post-development optimisation testing
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowReviewForm((v) => !v)}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-stone-300 bg-white text-stone-800 hover:bg-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer no-print"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{showReviewForm ? 'Close Form' : 'Log Peer Review'}</span>
              </button>
            </div>

            {showReviewForm && (
              <form
                onSubmit={handleAddReview}
                className="bg-white border border-stone-300 rounded-xl p-6 grid grid-cols-1 md:grid-cols-2 gap-4 no-print"
              >
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Reviewer Full Name</label>
                  <input
                    type="text"
                    required
                    value={newReviewer}
                    onChange={(e) => setNewReviewer(e.target.value)}
                    placeholder="e.g. Jordan Patel"
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-[#FAF8F3] focus:outline-none focus:border-[#1B4332]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Role / Department</label>
                  <input
                    type="text"
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    placeholder="e.g. Stage Lighting Technician"
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-[#FAF8F3] focus:outline-none focus:border-[#1B4332]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Review Stage</label>
                  <select
                    value={newStage}
                    onChange={(e) => setNewStage(e.target.value as ReviewEntry['stage'])}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-[#FAF8F3] focus:outline-none focus:border-[#1B4332]"
                  >
                    <option value="Design Review (B.P4)">Design Review (B.P4)</option>
                    <option value="Post-Development Review (C.P6)">Post-Development Review (C.P6)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Action / Change Made</label>
                  <input
                    type="text"
                    value={newAction}
                    onChange={(e) => setNewAction(e.target.value)}
                    placeholder="How the graphics were updated in response"
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-[#FAF8F3] focus:outline-none focus:border-[#1B4332]"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Feedback Summary</label>
                  <textarea
                    required
                    rows={2}
                    value={newSummary}
                    onChange={(e) => setNewSummary(e.target.value)}
                    placeholder="Specific strengths, usability observations, or technical improvements identified…"
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-[#FAF8F3] focus:outline-none focus:border-[#1B4332]"
                  />
                </div>
                <div className="md:col-span-2 flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#1B4332] rounded-lg hover:bg-[#143326] transition-colors cursor-pointer"
                  >
                    Save Review Entry
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.map((rev) => (
                <article key={rev.id} className="bg-white border border-stone-200 rounded-xl p-6 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <p className="text-xs font-medium text-[#1B4332]">
                      {rev.stage} · {rev.date}
                    </p>
                    <h4 className="font-serif text-lg font-semibold text-stone-900">
                      {rev.reviewerName}
                    </h4>
                    <p className="text-xs text-stone-500">
                      {rev.role}, {rev.organisation}
                    </p>
                    <p className="text-sm text-stone-700 leading-relaxed">
                      “{rev.summary}”
                    </p>
                  </div>
                  <div className="pt-4 border-t border-stone-200">
                    <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1">
                      Response &amp; Refinement
                    </p>
                    <p className="text-xs text-stone-700 leading-relaxed">{rev.actionTaken}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* 5B. Design Justification (B.M2) & Optimisation Matrix (C.M3) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-6 space-y-4">
              <p className="text-xs font-medium text-stone-500">Criteria B.M2</p>
              <h3 className="font-serif text-2xl font-semibold text-stone-900">
                Justification of Design Decisions
              </h3>
              <div className="space-y-3 text-sm text-stone-700 leading-relaxed">
                <p>
                  Every spatial, aesthetic, and technical choice directly serves the dual needs of theatre pre-production and audience marketing. Enforcing exact 1:1 metric coordinates (10.0m × 9.0m × 5.0m) in Three.js guarantees that furniture footprints and door-swing arcs verified digitally translate safely onto the physical stage floor without carpenter guesswork.
                </p>
                <p>
                  Choosing browser-native WebGL with procedural PBR materials over static pre-rendered stills allows the Artistic Director to inspect blocking sightlines from any seat in real time. Similarly, anchoring the 2D promotional poster around a central crop of the 3D stage backdrop creates unified visual branding while reducing scenic asset duplication.
                </p>
                <p>
                  Finally, pairing lossless PNG print masters with lossy WebP (82%) digital exports solves both print precision and fast mobile web delivery—maximising reach across the target audience without sacrificing typographic sharpness.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white border border-stone-200 rounded-xl p-6 space-y-4">
              <div>
                <p className="text-xs font-medium text-stone-500">Criteria C.M3</p>
                <h3 className="font-serif text-2xl font-semibold text-stone-900">
                  Original (v1.0) vs Optimised (v2.0) Matrix
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-stone-300 text-stone-500">
                      <th className="py-2.5 pr-3 font-semibold">Criterion</th>
                      <th className="py-2.5 pr-3 font-semibold">Product</th>
                      <th className="py-2.5 pr-3 font-semibold">Original v1.0</th>
                      <th className="py-2.5 font-semibold text-[#1B4332]">Optimised v2.0</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 text-stone-700">
                    {OPTIMISATION_METRICS.map((row, idx) => (
                      <tr key={idx}>
                        <td className="py-3 pr-3 font-semibold text-stone-900 align-top whitespace-nowrap">
                          {row.dimension}
                        </td>
                        <td className="py-3 pr-3 text-stone-600 align-top whitespace-nowrap">
                          {row.target}
                        </td>
                        <td className="py-3 pr-3 align-top leading-relaxed">{row.original}</td>
                        <td className="py-3 align-top leading-relaxed text-stone-900 font-medium">
                          {row.optimised}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* 5C. Critical Evaluation Against Client Brief (BC.D2) */}
          <div className="bg-white border border-stone-200 rounded-xl p-8 space-y-5">
            <div className="max-w-3xl">
              <p className="text-xs font-medium text-stone-500">Criteria BC.D2</p>
              <h3 className="font-serif text-2xl font-semibold text-stone-900 mt-1">
                Critical Evaluation of Designs, Processing Techniques &amp; Final Solutions
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-sm text-stone-700 leading-relaxed pt-2">
              <div className="space-y-2">
                <h4 className="font-semibold text-stone-900">1. Fitness Against the Client Brief</h4>
                <p>
                  Both optimised deliverables satisfy every constraint of the brief: the 3D stage faithfully models the 10m × 9m stage apron, 5m painted backdrop, dual entrance/exit doors, and all Act 1 props (grand piano, tea table with cucumber sandwiches, Chesterfield sofa, and marble hearth). The 2D poster successfully adapts the backdrop’s French windows into a cohesive playbill graphic with print bleed guides.
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-stone-900">2. Effectiveness of Processing Techniques</h4>
                <p>
                  Procedural <code className="font-mono text-xs">ExtrudeGeometry</code> and <code className="font-mono text-xs">LatheGeometry</code> delivered authentic Victorian profiles without external `.glb` loading failures, while <code className="font-mono text-xs">InstancedMesh</code> piano keys and merged trim buffers cut draw calls by 62%. Applying <code className="font-mono text-xs">anisotropy</code> to canvas textures eliminated oblique floor blurring, and the 2D radial scrim resolved the subtitle contrast defect flagged in review.
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-stone-900">3. Trade-Offs &amp; Future Recommendations</h4>
                <p>
                  A conscious trade-off was omitting real-time multi-bounce raytraced mirrors on the Stage-Left overmantel to preserve 60 fps compatibility on integrated GPUs; instead, metallic environment reflections (<code className="font-mono text-xs">RoomEnvironment</code>) provide convincing specular highlights. For future touring runs, exporting the scene to glTF with Draco compression and adding stage-lighting cue presets (Morning vs Evening) is recommended.
                </p>
              </div>
            </div>
          </div>

          {/* 5D. Individual Responsibility & Time-Management (BC.D3) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 bg-white border border-stone-200 rounded-xl p-6 space-y-4">
              <div>
                <p className="text-xs font-medium text-stone-500">Criteria BC.D3</p>
                <h3 className="font-serif text-2xl font-semibold text-stone-900 mt-1">
                  Time-Management Plan &amp; Milestone Delivery
                </h3>
                <p className="text-xs text-stone-600 mt-1">
                  Demonstrates structured self-management, proactive risk buffering, and on-time milestone execution across the 6-week internship sprint
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-stone-300 text-stone-500">
                      <th className="py-2 pr-3 font-semibold">Timeline</th>
                      <th className="py-2 pr-3 font-semibold">Stage &amp; Deliverable</th>
                      <th className="py-2 font-semibold">Outcome</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 text-stone-700">
                    {MILESTONE_SCHEDULE.map((m, i) => (
                      <tr key={i}>
                        <td className="py-3 pr-3 font-mono tabular-nums text-stone-900 whitespace-nowrap align-top">
                          {m.week}
                        </td>
                        <td className="py-3 pr-3 align-top">
                          <div className="font-semibold text-stone-900">{m.phase}</div>
                          <div className="text-stone-600 mt-0.5">{m.deliverable}</div>
                        </td>
                        <td className="py-3 align-top">
                          <div className="flex items-center gap-1 font-medium text-[#1B4332]">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>{m.status}</span>
                          </div>
                          <div className="text-stone-600 mt-0.5">{m.notes}</div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-6 space-y-4">
              <div>
                <p className="text-xs font-medium text-stone-500">Criteria BC.D3</p>
                <h3 className="font-serif text-2xl font-semibold text-stone-900 mt-1">
                  Professionalism &amp; Communication Log
                </h3>
                <p className="text-xs text-stone-600 mt-1">
                  Record of constructive collaboration, respectful response to critique, and clear technical communication with non-IT stakeholders
                </p>
              </div>

              <div className="divide-y divide-stone-200 border-t border-stone-200">
                {COMMUNICATION_LOG.map((entry, idx) => (
                  <div key={idx} className="py-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-stone-900">{entry.channel}</span>
                      <span className="font-mono tabular-nums text-stone-500">{entry.date}</span>
                    </div>
                    <p className="text-xs text-[#1B4332] font-medium">{entry.participants}</p>
                    <p className="text-xs text-stone-700 leading-relaxed">{entry.outcome}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-stone-200 bg-[#F2EFE8] px-6 lg:px-10 py-8 mt-12">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-stone-600">
          <div>
            <span className="font-serif font-semibold text-stone-900">Earnest Stage Studio</span>
            <span aria-hidden="true"> · </span>
            <span>BTEC Unit 16: Digital 2D and 3D Graphics (Learning Aims B &amp; C)</span>
          </div>
          <div>
            <span>Reference Text: Oscar Wilde, </span>
            <a
              href="https://www.gutenberg.org/files/844/844-h/844-h.htm"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2 hover:text-stone-900"
            >
              Project Gutenberg #844 (Act 1)
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
