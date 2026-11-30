import React, { useState } from 'react';

type SketchTab = 'ground-plan' | 'backdrop-elevation' | 'poster-wireframe';

export const DesignSketches: React.FC = () => {
  const [activeSketch, setActiveSketch] = useState<SketchTab>('ground-plan');

  return (
    <div className="border border-stone-300 bg-white rounded-lg overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 border-b border-stone-200 bg-[#F5F2EB]">
        <div>
          <h4 className="font-serif text-lg font-semibold text-stone-900">
            Preliminary Technical Sketches &amp; Wireframes
          </h4>
          <p className="text-xs text-stone-600 mt-0.5">
            Scale 1:50 orthographic stage plans and 3:4 promotional layout grids produced prior to 3D/2D development
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-stone-200/70 rounded-md">
          <button
            type="button"
            onClick={() => setActiveSketch('ground-plan')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSketch === 'ground-plan'
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            01. Stage Plan (10m × 9m)
          </button>
          <button
            type="button"
            onClick={() => setActiveSketch('backdrop-elevation')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSketch === 'backdrop-elevation'
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            02. Backdrop Elevation (5m)
          </button>
          <button
            type="button"
            onClick={() => setActiveSketch('poster-wireframe')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSketch === 'poster-wireframe'
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            03. 2D Poster Grid
          </button>
        </div>
      </div>

      <div className="p-6 bg-[#FCFBF8]">
        {activeSketch === 'ground-plan' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 border border-stone-200 bg-white p-4 rounded">
              <svg
                viewBox="0 0 700 560"
                className="w-full h-auto"
                role="img"
                aria-label="Orthographic ground plan of 10m by 9m stage set for Act 1"
              >
                <defs>
                  <pattern id="grid1m" width="50" height="50" patternUnits="userSpaceOnUse">
                    <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#E7E5E4" strokeWidth="1" />
                  </pattern>
                </defs>

                {/* Stage floor 10m (500px) x 9m (450px) centered at x=100..600, y=50..500 */}
                <rect x="100" y="50" width="500" height="450" fill="url(#grid1m)" stroke="#1C1917" strokeWidth="2.5" />

                {/* Dimension Callouts */}
                <line x1="100" y1="28" x2="600" y2="28" stroke="#1B4332" strokeWidth="1.2" />
                <line x1="100" y1="22" x2="100" y2="34" stroke="#1B4332" strokeWidth="1.2" />
                <line x1="600" y1="22" x2="600" y2="34" stroke="#1B4332" strokeWidth="1.2" />
                <text x="350" y="22" textAnchor="middle" fontSize="12" fontFamily="JetBrains Mono, monospace" fill="#1B4332" fontWeight="600">
                  STAGE WIDTH: 10.0m (1 square = 1.0m)
                </text>

                <line x1="628" y1="50" x2="628" y2="500" stroke="#1B4332" strokeWidth="1.2" />
                <line x1="622" y1="50" x2="634" y2="50" stroke="#1B4332" strokeWidth="1.2" />
                <line x1="622" y1="500" x2="634" y2="500" stroke="#1B4332" strokeWidth="1.2" />
                <text x="652" y="275" textAnchor="middle" fontSize="12" fontFamily="JetBrains Mono, monospace" fill="#1B4332" fontWeight="600" transform="rotate(90 652 275)">
                  STAGE DEPTH: 9.0m
                </text>

                {/* Back Wall / 5m Tall Painted Backdrop */}
                <rect x="100" y="50" width="500" height="14" fill="#1B4332" />
                <text x="350" y="82" textAnchor="middle" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif" fill="#1C1917" fontWeight="600">
                  UPSTAGE: PAINTED SCENIC BACKDROP (10.0m × 5.0m H) — FRENCH WINDOWS &amp; BALCONY
                </text>

                {/* Rug boundary */}
                <rect x="190" y="185" width="310" height="210" fill="#F5F0E6" stroke="#A8A29E" strokeWidth="1.5" strokeDasharray="5 3" />

                {/* Stage Left Fireplace & Hearth */}
                <rect x="100" y="190" width="32" height="90" fill="#D6D3D1" stroke="#44403C" strokeWidth="1.5" />
                <text x="142" y="240" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif" fill="#44403C">
                  Fireplace Mantel
                </text>

                {/* Stage Left Entrance Door (Revised v2.0 upstage swing) */}
                <rect x="94" y="340" width="12" height="60" fill="#854D0E" />
                <path d="M 106 340 A 56 56 0 0 1 162 396" fill="none" stroke="#854D0E" strokeWidth="1.2" strokeDasharray="4 3" />
                <line x1="106" y1="340" x2="162" y2="340" stroke="#854D0E" strokeWidth="1.5" />
                <text x="168" y="370" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif" fill="#854D0E" fontWeight="600">
                  Entrance Door (Hallway)
                </text>

                {/* Stage Right Door to Music Room */}
                <rect x="594" y="220" width="12" height="60" fill="#854D0E" />
                <path d="M 594 220 A 56 56 0 0 0 538 276" fill="none" stroke="#854D0E" strokeWidth="1.2" strokeDasharray="4 3" />
                <line x1="594" y1="220" x2="538" y2="220" stroke="#854D0E" strokeWidth="1.5" />
                <text x="530" y="255" textAnchor="end" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif" fill="#854D0E" fontWeight="600">
                  Door to Music Room
                </text>

                {/* Grand Piano Upstage Right */}
                <path d="M 455 115 L 545 115 L 545 170 C 545 198 505 205 492 185 C 482 170 455 168 455 145 Z" fill="#292524" stroke="#1C1917" strokeWidth="1.5" />
                <circle cx="440" cy="142" r="11" fill="#57534E" />
                <text x="500" y="106" textAnchor="middle" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif" fill="#1C1917" fontWeight="600">
                  Grand Piano &amp; Stool
                </text>

                {/* Chesterfield Sofa */}
                <rect x="210" y="225" width="115" height="48" rx="6" fill="#1B4332" opacity="0.88" stroke="#14532D" strokeWidth="1.5" />
                <text x="267" y="253" textAnchor="middle" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif" fill="#FFFFFF" fontWeight="600">
                  Chesterfield Sofa
                </text>

                {/* Tea Table + Cucumber Sandwiches */}
                <circle cx="345" cy="300" r="24" fill="#78350F" stroke="#451A03" strokeWidth="1.5" />
                <circle cx="345" cy="300" r="8" fill="#FAF8F3" />
                <text x="345" y="338" textAnchor="middle" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif" fill="#1C1917" fontWeight="600">
                  Tea Table (Sandwiches)
                </text>

                {/* Pair of Armchairs */}
                <rect x="415" y="280" width="44" height="44" rx="5" fill="#1B4332" opacity="0.78" stroke="#14532D" strokeWidth="1.5" />
                <text x="437" y="306" textAnchor="middle" fontSize="9" fontFamily="Plus Jakarta Sans, sans-serif" fill="#FFFFFF">
                  Chair
                </text>
                <rect x="220" y="318" width="44" height="44" rx="5" fill="#1B4332" opacity="0.78" stroke="#14532D" strokeWidth="1.5" />
                <text x="242" y="344" textAnchor="middle" fontSize="9" fontFamily="Plus Jakarta Sans, sans-serif" fill="#FFFFFF">
                  Chair
                </text>

                {/* Proscenium Opening & Sightlines */}
                <line x1="100" y1="500" x2="600" y2="500" stroke="#9A3412" strokeWidth="2.5" strokeDasharray="8 4" />
                <path d="M 100 500 L 210 110 M 600 500 L 490 110" stroke="#D6D3D1" strokeWidth="1" strokeDasharray="3 3" />
                <text x="350" y="530" textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono, monospace" fill="#9A3412" fontWeight="600">
                  PROSCENIUM APRON / AUDIENCE SIGHTLINE PLANE
                </text>
              </svg>
            </div>

            <div className="lg:col-span-4 space-y-4">
              <h5 className="font-serif text-base font-semibold text-stone-900">
                Ground Plan Annotations
              </h5>
              <p className="text-sm text-stone-700 leading-relaxed">
                Designed around a 10.0m × 9.0m stage apron. All furniture clusters sit inside the central Aubusson rug zone (6.2m × 4.2m), preserving clear 1.6m actor traffic lanes from both Stage-Left and Stage-Right doors.
              </p>
              <dl className="divide-y divide-stone-200 border-t border-b border-stone-200 text-xs">
                <div className="py-2.5 flex justify-between gap-2">
                  <dt className="text-stone-500 font-medium">Stage Dimensions</dt>
                  <dd className="font-mono tabular-nums text-stone-900">10.0m W × 9.0m D</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-2">
                  <dt className="text-stone-500 font-medium">Minimum Walkway</dt>
                  <dd className="font-mono tabular-nums text-stone-900">1.60m Clear</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-2">
                  <dt className="text-stone-500 font-medium">Door Swing Correction</dt>
                  <dd className="font-mono tabular-nums text-stone-900">Upstage Clear (75°)</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-2">
                  <dt className="text-stone-500 font-medium">Sightline Convergence</dt>
                  <dd className="font-mono tabular-nums text-stone-900">34° Stalls / Circle</dd>
                </div>
              </dl>
            </div>
          </div>
        )}

        {activeSketch === 'backdrop-elevation' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 border border-stone-200 bg-white p-4 rounded">
              <svg
                viewBox="0 0 700 420"
                className="w-full h-auto"
                role="img"
                aria-label="Front elevation sketch of 10m wide by 5m tall painted backdrop"
              >
                {/* 10m (500px) x 5m (250px) backdrop at x=100..600, y=80..330 */}
                <rect x="100" y="80" width="500" height="250" fill="#F5F2EB" stroke="#1C1917" strokeWidth="2.5" />
                {/* Cornice header */}
                <rect x="100" y="80" width="500" height="22" fill="#E7E0D3" stroke="#78716C" strokeWidth="1" />
                {/* Dado rail */}
                <line x1="100" y1="275" x2="600" y2="275" stroke="#78716C" strokeWidth="1.5" />
                <line x1="100" y1="280" x2="600" y2="280" stroke="#A8A29E" strokeWidth="1" />

                {/* Left & Right Neo-classical Panels + Bookcases */}
                <rect x="120" y="122" width="75" height="140" fill="#E6EAE4" stroke="#57534E" strokeWidth="1.2" />
                <rect x="505" y="122" width="75" height="140" fill="#E6EAE4" stroke="#57534E" strokeWidth="1.2" />
                <text x="157" y="195" textAnchor="middle" fontSize="10" fill="#44403C">Pilaster / Books</text>
                <text x="542" y="195" textAnchor="middle" fontSize="10" fill="#44403C">Pilaster / Books</text>

                {/* Twin Arched French Windows */}
                <path d="M 230 330 L 230 160 A 45 45 0 0 1 320 160 L 320 330 Z" fill="#DDE6E1" stroke="#1B4332" strokeWidth="1.8" />
                <path d="M 380 330 L 380 160 A 45 45 0 0 1 470 160 L 470 330 Z" fill="#DDE6E1" stroke="#1B4332" strokeWidth="1.8" />
                <line x1="275" y1="115" x2="275" y2="330" stroke="#57534E" strokeWidth="1" />
                <line x1="425" y1="115" x2="425" y2="330" stroke="#57534E" strokeWidth="1" />

                {/* 2D Poster Crop Overlay Dashed Box */}
                <rect x="215" y="102" width="270" height="228" fill="none" stroke="#9A3412" strokeWidth="2" strokeDasharray="6 4" />
                <text x="350" y="352" textAnchor="middle" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif" fill="#9A3412" fontWeight="600">
                  2D POSTER CROP REGION (CENTRAL FRENCH WINDOW ARCHES)
                </text>

                {/* Dimension Arrows */}
                <line x1="100" y1="52" x2="600" y2="52" stroke="#1B4332" strokeWidth="1.2" />
                <text x="350" y="45" textAnchor="middle" fontSize="12" fontFamily="JetBrains Mono, monospace" fill="#1B4332" fontWeight="600">
                  BACKDROP WIDTH: 10.0m
                </text>

                <line x1="72" y1="80" x2="72" y2="330" stroke="#1B4332" strokeWidth="1.2" />
                <text x="56" y="205" textAnchor="middle" fontSize="12" fontFamily="JetBrains Mono, monospace" fill="#1B4332" fontWeight="600" transform="rotate(-90 56 205)">
                  HEIGHT: 5.0m
                </text>
              </svg>
            </div>

            <div className="lg:col-span-4 space-y-4">
              <h5 className="font-serif text-base font-semibold text-stone-900">
                Backdrop Elevation Proportions
              </h5>
              <p className="text-sm text-stone-700 leading-relaxed">
                The 10.0m × 5.0m scenic cloth provides a strict 2:1 aspect ratio compatible with 2048×1024 UV texture mapping. Symmetrical French casement windows anchor the centre axis while giving a clean, balanced crop region for the 2D promotional artwork.
              </p>
              <dl className="divide-y divide-stone-200 border-t border-b border-stone-200 text-xs">
                <div className="py-2.5 flex justify-between gap-2">
                  <dt className="text-stone-500 font-medium">Backdrop Area</dt>
                  <dd className="font-mono tabular-nums text-stone-900">50.0 m² (10m × 5m)</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-2">
                  <dt className="text-stone-500 font-medium">Dado Rail Height</dt>
                  <dd className="font-mono tabular-nums text-stone-900">1.10m above stage</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-2">
                  <dt className="text-stone-500 font-medium">Cornice Depth</dt>
                  <dd className="font-mono tabular-nums text-stone-900">0.44m gilded trim</dd>
                </div>
              </dl>
            </div>
          </div>
        )}

        {activeSketch === 'poster-wireframe' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 border border-stone-200 bg-white p-4 rounded flex justify-center">
              <svg
                viewBox="0 0 420 520"
                className="w-full max-w-md h-auto"
                role="img"
                aria-label="2D promotional poster wireframe grid and typography hierarchy"
              >
                {/* Bleed box */}
                <rect x="20" y="20" width="380" height="480" fill="#FAF8F3" stroke="#9A3412" strokeWidth="1" strokeDasharray="4 4" />
                <text x="210" y="14" textAnchor="middle" fontSize="9" fontFamily="JetBrains Mono, monospace" fill="#9A3412">
                  3mm PRINT BLEED BOUNDARY (3:4 RATIO)
                </text>

                {/* Trim & Ornamental Frame */}
                <rect x="34" y="34" width="352" height="452" fill="#1B4332" stroke="#1C1917" strokeWidth="2" />
                <rect x="58" y="58" width="304" height="404" fill="#F2EFE8" stroke="#854D0E" strokeWidth="1.5" />

                {/* Backdrop Crop Layer */}
                <rect x="74" y="74" width="272" height="215" fill="#D4DDD7" stroke="#57534E" strokeWidth="1" strokeDasharray="3 3" />
                <text x="210" y="176" textAnchor="middle" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif" fill="#1B4332" fontWeight="600">
                  LAYER 1: STAGE BACKDROP CROP
                </text>
                <text x="210" y="194" textAnchor="middle" fontSize="9.5" fontFamily="Plus Jakarta Sans, sans-serif" fill="#44403C">
                  (Arched French Windows + Garden Light)
                </text>

                {/* Contrast Scrim */}
                <rect x="74" y="245" width="272" height="198" fill="#142C22" opacity="0.92" />
                <text x="210" y="276" textAnchor="middle" fontSize="9" fontFamily="JetBrains Mono, monospace" fill="#D4AF37">
                  LAYER 2: RADIAL SCRIM (7.4:1 CONTRAST)
                </text>

                {/* Title Zone */}
                <rect x="90" y="294" width="240" height="58" fill="none" stroke="#D4AF37" strokeWidth="1" strokeDasharray="3 2" />
                <text x="210" y="320" textAnchor="middle" fontSize="14" fontFamily="Playfair Display, serif" fill="#FFFFFF" fontWeight="700">
                  The Importance of Being Earnest
                </text>
                <text x="210" y="338" textAnchor="middle" fontSize="9.5" fontFamily="Plus Jakarta Sans, sans-serif" fill="#E7E0D3">
                  PRIMARY DISPLAY SERIF ZONE
                </text>

                {/* Metadata & Venue Zone */}
                <rect x="100" y="366" width="220" height="56" fill="none" stroke="#A8A29E" strokeWidth="1" strokeDasharray="3 2" />
                <text x="210" y="390" textAnchor="middle" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif" fill="#FAF8F3">
                  Oscar Wilde · Albion Repertory Theatre
                </text>
                <text x="210" y="408" textAnchor="middle" fontSize="9" fontFamily="JetBrains Mono, monospace" fill="#D6D3D1">
                  VENUE / BOOKING FOOTER ZONE
                </text>
              </svg>
            </div>

            <div className="lg:col-span-4 space-y-4">
              <h5 className="font-serif text-base font-semibold text-stone-900">
                2D Graphic Composition &amp; Layer Stack
              </h5>
              <p className="text-sm text-stone-700 leading-relaxed">
                The promotional poster reuses the central window section of the 3D stage backdrop as Layer 1, composites the Aesthetic-Movement green-carnation border as Layer 2, and places Playfair Display typography over a measured dark scrim for WCAG AAA legibility across print and mobile ticket portals.
              </p>
              <dl className="divide-y divide-stone-200 border-t border-b border-stone-200 text-xs">
                <div className="py-2.5 flex justify-between gap-2">
                  <dt className="text-stone-500 font-medium">Print Master</dt>
                  <dd className="font-mono tabular-nums text-stone-900">A3 @ 300 DPI (3508×4961)</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-2">
                  <dt className="text-stone-500 font-medium">Web Master</dt>
                  <dd className="font-mono tabular-nums text-stone-900">1200×1600 px (3:4)</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-2">
                  <dt className="text-stone-500 font-medium">Text Contrast</dt>
                  <dd className="font-mono tabular-nums text-stone-900">7.4:1 (WCAG AAA)</dd>
                </div>
              </dl>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
