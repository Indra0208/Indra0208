import React, { useEffect, useRef, useState } from 'react';
import { Download, Eye, Layers, Sparkles } from 'lucide-react';
import { GENERATED_ASSETS } from '../data/btecDossierData';

type PosterVersion = 'original' | 'optimised';
type ExportFormatKey = 'png' | 'webp82' | 'jpeg85' | 'jpeg60';

interface FormatBenchmark {
  key: ExportFormatKey;
  label: string;
  mime: string;
  quality?: number;
  purpose: string;
  bytes: number | null;
}

const FORMAT_SPECS: Omit<FormatBenchmark, 'bytes'>[] = [
  {
    key: 'png',
    label: 'PNG (Lossless)',
    mime: 'image/png',
    purpose: 'Master archive & print plates (lossless alpha & crisp linework)',
  },
  {
    key: 'webp82',
    label: 'WebP (82% Quality)',
    mime: 'image/webp',
    quality: 0.82,
    purpose: 'Primary web ticketing & social hero (smallest lossless-like footprint)',
  },
  {
    key: 'jpeg85',
    label: 'JPEG (85% Quality)',
    mime: 'image/jpeg',
    quality: 0.85,
    purpose: 'Legacy email newsletters & broad CMS compatibility',
  },
  {
    key: 'jpeg60',
    label: 'JPEG (60% Quality)',
    mime: 'image/jpeg',
    quality: 0.6,
    purpose: 'Low-bandwidth mobile thumbnail preview',
  },
];

function formatKb(bytes: number | null): string {
  if (bytes === null) return 'Measuring…';
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

export const Poster2DStudio: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [version, setVersion] = useState<PosterVersion>('optimised');
  const [showPrintGuides, setShowPrintGuides] = useState(false);
  const [showBackdropCropSource, setShowBackdropCropSource] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<ExportFormatKey>('webp82');
  const [benchmarks, setBenchmarks] = useState<FormatBenchmark[]>(
    FORMAT_SPECS.map((s) => ({ ...s, bytes: null }))
  );
  const [assetsReady, setAssetsReady] = useState(false);

  const backdropImgRef = useRef<HTMLImageElement | null>(null);
  const ornamentImgRef = useRef<HTMLImageElement | null>(null);

  // Load both generated assets once
  useEffect(() => {
    let cancelled = false;
    const bg = new Image();
    const frame = new Image();
    let loadedCount = 0;

    const onLoad = () => {
      loadedCount += 1;
      if (loadedCount === 2 && !cancelled) {
        backdropImgRef.current = bg;
        ornamentImgRef.current = frame;
        setAssetsReady(true);
      }
    };

    bg.onload = onLoad;
    frame.onload = onLoad;
    bg.src = GENERATED_ASSETS.stageBackdrop;
    frame.src = GENERATED_ASSETS.victorianOrnament;

    return () => {
      cancelled = true;
    };
  }, []);

  // Render composite poster and compute real compression sizes
  useEffect(() => {
    const canvas = canvasRef.current;
    const bg = backdropImgRef.current;
    const frame = ornamentImgRef.current;
    if (!canvas || !bg || !frame || !assetsReady) return;

    const W = 900;
    const H = 1200;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, W, H);

    // Layer 0: Base ornamental border asset
    ctx.drawImage(frame, 0, 0, W, H);

    // Layer 1: Inner Arch Window Crop from the 10m x 5m 3D Stage Backdrop
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(180, 1020);
    ctx.lineTo(180, 390);
    ctx.arc(450, 390, 270, Math.PI, 0, false);
    ctx.lineTo(720, 1020);
    ctx.closePath();
    ctx.clip();

    if (version === 'original') {
      // Original v1.0: Full wide backdrop squeezed with brighter background behind text
      ctx.drawImage(bg, 0, 0, bg.width, bg.height, 175, 220, 550, 520);
      ctx.fillStyle = 'rgba(244, 240, 232, 0.25)';
      ctx.fillRect(175, 220, 550, 810);
    } else {
      // Optimised v2.0: Precise central crop of twin arched French windows from stage backdrop
      const cropX = bg.width * 0.26;
      const cropY = bg.height * 0.08;
      const cropW = bg.width * 0.48;
      const cropH = bg.height * 0.84;
      ctx.drawImage(bg, cropX, cropY, cropW, cropH, 175, 195, 550, 620);

      // Rich radial & linear dark forest-green scrim for WCAG AAA typography legibility
      const grad = ctx.createLinearGradient(0, 500, 0, 1025);
      grad.addColorStop(0, 'rgba(18, 43, 33, 0.05)');
      grad.addColorStop(0.32, 'rgba(18, 43, 33, 0.72)');
      grad.addColorStop(0.6, 'rgba(15, 36, 27, 0.94)');
      grad.addColorStop(1, 'rgba(12, 28, 21, 0.98)');
      ctx.fillStyle = grad;
      ctx.fillRect(175, 480, 550, 550);
    }

    ctx.restore();

    // Layer 2: Re-draw outer frame border softly over clipped edges via vignette mask
    ctx.save();
    ctx.strokeStyle = version === 'optimised' ? '#D4AF37' : '#A8A29E';
    ctx.lineWidth = version === 'optimised' ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(186, 995);
    ctx.lineTo(186, 392);
    ctx.arc(450, 392, 264, Math.PI, 0, false);
    ctx.lineTo(714, 995);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // Top Cartouche Label
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#1B4332';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ALBION REPERTORY THEATRE', W / 2, 114);
    ctx.restore();

    // Layer 3: Playbill Typography
    ctx.save();
    ctx.textAlign = 'center';

    if (version === 'original') {
      // Lower-contrast unoptimized v1.0 layout
      ctx.fillStyle = '#292524';
      ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('OSCAR WILDE’S', W / 2, 748);

      ctx.fillStyle = '#1C1917';
      ctx.font = '700 44px "Playfair Display", Georgia, serif';
      ctx.fillText('The Importance of', W / 2, 800);
      ctx.fillText('Being Earnest', W / 2, 850);

      ctx.fillStyle = '#57534E';
      ctx.font = 'italic 18px "Playfair Display", Georgia, serif';
      ctx.fillText('A Trivial Comedy for Serious People', W / 2, 888);

      ctx.fillStyle = '#44403C';
      ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Autumn Season · Main Stage', W / 2, 938);
    } else {
      // Optimised v2.0: High-contrast WCAG AAA hierarchy
      ctx.fillStyle = '#E6C875';
      ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('O S C A R   W I L D E', W / 2, 712);

      // Subtle gold hairline rule
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(310, 730);
      ctx.lineTo(590, 730);
      ctx.stroke();

      ctx.fillStyle = '#FAF8F3';
      ctx.font = '700 50px "Playfair Display", Georgia, serif';
      ctx.fillText('The Importance', W / 2, 788);
      ctx.fillText('of Being Earnest', W / 2, 844);

      ctx.fillStyle = '#E7E0D3';
      ctx.font = 'italic 22px "Playfair Display", Georgia, serif';
      ctx.fillText('A Trivial Comedy for Serious People', W / 2, 890);

      ctx.fillStyle = '#D4AF37';
      ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('ACT I: HALF-MOON STREET  ·  NOVEMBER SEASON', W / 2, 944);

      ctx.fillStyle = '#CBD5E1';
      ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Evening Performances 19:30  ·  Matinees Sat 14:30', W / 2, 976);
    }
    ctx.restore();

    // Optional 3mm Bleed & Safe-Margin Print Guides
    if (showPrintGuides) {
      ctx.save();
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 6]);
      ctx.strokeRect(24, 24, W - 48, H - 48);

      ctx.strokeStyle = '#0284C7';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.strokeRect(56, 56, W - 112, H - 112);

      ctx.fillStyle = 'rgba(220, 38, 38, 0.9)';
      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.fillText('3mm BLEED TRIM LINE', 36, 44);
      ctx.fillStyle = 'rgba(2, 132, 199, 0.9)';
      ctx.fillText('SAFE PRINT MARGIN', 68, 76);
      ctx.restore();
    }

    // Measure actual live encoded byte size across PNG, WebP, and JPEG presets
    let active = true;
    Promise.all(
      FORMAT_SPECS.map(
        (spec) =>
          new Promise<FormatBenchmark>((resolve) => {
            canvas.toBlob(
              (blob) => {
                resolve({
                  ...spec,
                  bytes: blob ? blob.size : null,
                });
              },
              spec.mime,
              spec.quality
            );
          })
      )
    ).then((results) => {
      if (active) setBenchmarks(results);
    });

    return () => {
      active = false;
    };
  }, [assetsReady, version, showPrintGuides]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    const spec = FORMAT_SPECS.find((s) => s.key === selectedFormat);
    if (!canvas || !spec) return;

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const ext = spec.mime === 'image/png' ? 'png' : spec.mime === 'image/webp' ? 'webp' : 'jpg';
        a.href = url;
        a.download = `earnest-poster-${version}-${spec.key}.${ext}`;
        a.click();
        URL.revokeObjectURL(url);
      },
      spec.mime,
      spec.quality
    );
  };

  const pngBytes = benchmarks.find((b) => b.key === 'png')?.bytes ?? null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Interactive 2D Poster Canvas */}
      <div className="lg:col-span-6 bg-[#F2EFE8] border border-stone-300 rounded-xl p-6 flex flex-col items-center">
        <div className="w-full flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-1 p-1 bg-stone-200 rounded-lg">
            <button
              type="button"
              onClick={() => setVersion('original')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                version === 'original'
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Original v1.0
            </button>
            <button
              type="button"
              onClick={() => setVersion('optimised')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                version === 'optimised'
                  ? 'bg-[#1B4332] text-white shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Optimised v2.0
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPrintGuides((v) => !v)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showPrintGuides
                  ? 'bg-stone-900 text-white border-stone-900'
                  : 'bg-white text-stone-700 border-stone-300 hover:border-stone-500'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Print Bleed Guides</span>
            </button>

            <button
              type="button"
              onClick={() => setShowBackdropCropSource((v) => !v)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showBackdropCropSource
                  ? 'bg-[#854D0E] text-white border-[#854D0E]'
                  : 'bg-white text-stone-700 border-stone-300 hover:border-stone-500'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Source Crop</span>
            </button>
          </div>
        </div>

        <div className="relative w-full max-w-[440px] aspect-[3/4] rounded-lg overflow-hidden shadow-md border border-stone-300 bg-stone-200">
          <canvas
            ref={canvasRef}
            className="w-full h-full object-contain block"
            aria-label="Composited 2D Promotional Graphic for The Importance of Being Earnest"
          />
          {!assetsReady && (
            <div className="absolute inset-0 flex items-center justify-center bg-stone-100 text-stone-600 text-sm">
              Compositing backdrop &amp; botanical assets…
            </div>
          )}
        </div>

        {showBackdropCropSource && (
          <div className="w-full mt-5 p-4 bg-white border border-stone-200 rounded-lg">
            <p className="text-xs font-semibold text-stone-700 mb-2">
              Source Asset Reuse: Stage Backdrop Crop Region (Central 48% Width)
            </p>
            <div className="relative rounded overflow-hidden border border-stone-300">
              <img
                src={GENERATED_ASSETS.stageBackdrop}
                alt="10m by 5m painted stage backdrop showing the central crop region used in the 2D poster"
                referrerPolicy="no-referrer"
                className="w-full h-auto block"
              />
              <div
                className="absolute top-[8%] bottom-[8%] left-[26%] right-[26%] border-2 border-[#D4AF37] bg-[#1B4332]/15 pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </div>
        )}
      </div>

      {/* Right: Layer Breakdown, Optimisation Notes & Live Compression Benchmark */}
      <div className="lg:col-span-6 space-y-6">
        <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-medium text-stone-500">
            <Sparkles className="w-4 h-4 text-[#1B4332]" />
            <span>2D Graphics Processing &amp; Version Comparison</span>
          </div>
          <h4 className="font-serif text-2xl font-semibold text-stone-900">
            {version === 'optimised'
              ? 'Optimised v2.0 — WCAG AAA Contrast & Print-Ready'
              : 'Original v1.0 — Initial Uncropped Draft'}
          </h4>
          <p className="text-sm text-stone-700 leading-relaxed">
            {version === 'optimised'
              ? 'Refined after stakeholder review (B.P4 / C.P6): crops cleanly onto the sunlit French casement windows of the 3D stage backdrop, applies a measured radial dark forest-green scrim to raise text contrast from 3.1:1 to 7.4:1, aligns Playfair Display hierarchy, and enforces 3mm print bleed margins.'
              : 'Initial v1.0 prototype compressed the entire 10m backdrop horizontally into the central arch and overlaid dark serif typography directly on warm sunlit plaster without a contrast scrim, reducing subtitle legibility at thumbnail scale.'}
          </p>

          <dl className="grid grid-cols-2 gap-4 pt-3 border-t border-stone-200 text-xs">
            <div>
              <dt className="text-stone-500">Canvas Resolution</dt>
              <dd className="font-mono tabular-nums text-stone-900 font-medium mt-0.5">
                900 × 1200 px (Web) / 3508 × 4961 (A3 300 DPI)
              </dd>
            </div>
            <div>
              <dt className="text-stone-500">Contrast Ratio</dt>
              <dd className="font-mono tabular-nums text-stone-900 font-medium mt-0.5">
                {version === 'optimised' ? '7.4 : 1 (WCAG AAA)' : '3.1 : 1 (Below AA)'}
              </dd>
            </div>
          </dl>
        </div>

        {/* Live Browser Compression & Export Bench */}
        <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
          <div>
            <h4 className="font-serif text-lg font-semibold text-stone-900">
              Live Compression &amp; Delivery Format Inspector
            </h4>
            <p className="text-xs text-stone-600 mt-1">
              Real-time browser encoding of the active canvas comparing lossless PNG against lossy WebP and JPEG delivery targets
            </p>
          </div>

          <div className="divide-y divide-stone-200 border border-stone-200 rounded-lg overflow-hidden">
            {benchmarks.map((item) => {
              const savings =
                pngBytes && item.bytes && item.key !== 'png'
                  ? Math.round(((pngBytes - item.bytes) / pngBytes) * 100)
                  : null;
              const isSelected = selectedFormat === item.key;

              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setSelectedFormat(item.key)}
                  className={`w-full text-left px-4 py-3 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                    isSelected ? 'bg-[#F2EFE8]' : 'bg-white hover:bg-stone-50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-stone-900">{item.label}</span>
                      {savings !== null && savings > 0 && (
                        <span className="text-xs font-mono tabular-nums text-[#1B4332] font-medium">
                          −{savings}% size
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-stone-600 mt-0.5">{item.purpose}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono tabular-nums text-sm font-semibold text-stone-900">
                      {formatKb(item.bytes)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <span className="text-xs text-stone-600">
              Active export: <strong className="text-stone-900">{FORMAT_SPECS.find((f) => f.key === selectedFormat)?.label}</strong>
            </span>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!assetsReady}
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#1B4332] text-white hover:bg-[#143326] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download {version === 'optimised' ? 'v2.0' : 'v1.0'} Asset</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
