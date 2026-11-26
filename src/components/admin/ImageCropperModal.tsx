import { useState, useRef, useEffect, useCallback } from 'react';
import {
  X,
  Check,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Upload,
  Sparkles,
  Move,
  Info,
} from 'lucide-react';

interface ImageCropperModalProps {
  isOpen: boolean;
  initialImage: string;
  slotIndex: number;
  slotLabel: string;
  onSave: (croppedDataUrl: string) => void;
  onClose: () => void;
}

type AspectRatioOption = '3:4' | '1:1' | '4:5' | 'free';

interface CropBox {
  x: number; // percentage 0 - 100
  y: number; // percentage 0 - 100
  width: number; // percentage 0 - 100
  height: number; // percentage 0 - 100
}

const PRESET_SAMPLE_IMAGES = [
  { label: 'Oversized Tee (Camel)', src: '/images/prod-classic-oversized-tee.webp' },
  { label: 'Model Studio Look', src: '/images/collection-tee.webp' },
  { label: 'Combed Cotton Drape', src: '/images/brand-story.webp' },
  { label: 'Signature Cap Studio', src: '/images/prod-signature-cap.webp' },
  { label: 'Streetwear Graphic Tee', src: '/images/prod-graphic-street-tee.webp' },
  { label: 'Lifestyle Duo', src: '/images/style-comfort-duo.webp' },
];

export function ImageCropperModal({
  isOpen,
  initialImage,
  slotIndex,
  slotLabel,
  onSave,
  onClose,
}: ImageCropperModalProps) {
  const [currentImageSrc, setCurrentImageSrc] = useState<string>(initialImage);
  const [aspectRatio, setAspectRatio] = useState<AspectRatioOption>('3:4');
  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [isDraggingBox, setIsDraggingBox] = useState(false);
  const [activeHandle, setActiveHandle] = useState<string | null>(null);

  // Normalized crop box in percentages (0..100)
  const [crop, setCrop] = useState<CropBox>({
    x: 10,
    y: 10,
    width: 80,
    height: 80,
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const cardCanvasRef = useRef<HTMLCanvasElement>(null);
  const dragStartRef = useRef<{ startX: number; startY: number; initialCrop: CropBox }>({
    startX: 0,
    startY: 0,
    initialCrop: { x: 0, y: 0, width: 0, height: 0 },
  });

  // Reset or initialize when modal opens or initialImage changes
  useEffect(() => {
    if (isOpen) {
      setCurrentImageSrc(initialImage || PRESET_SAMPLE_IMAGES[0].src);
      setZoom(1);
      setRotation(0);
      setAspectRatio('3:4');
      initCropForAspect('3:4');
    }
  }, [isOpen, initialImage]);

  const initCropForAspect = (aspect: AspectRatioOption) => {
    if (aspect === 'free') {
      setCrop({ x: 10, y: 10, width: 80, height: 80 });
      return;
    }

    let targetRatio = 3 / 4;
    if (aspect === '1:1') targetRatio = 1;
    if (aspect === '4:5') targetRatio = 4 / 5;

    // Default centered crop box matching ratio
    const boxWidth = 75;
    const boxHeight = Math.min(90, boxWidth / targetRatio);
    const finalWidth = boxHeight * targetRatio;

    setCrop({
      x: Math.max(5, (100 - finalWidth) / 2),
      y: Math.max(5, (100 - boxHeight) / 2),
      width: Math.min(90, finalWidth),
      height: Math.min(90, boxHeight),
    });
  };

  const handleAspectChange = (aspect: AspectRatioOption) => {
    setAspectRatio(aspect);
    initCropForAspect(aspect);
  };

  // Redraw the live preview canvases
  const updateLivePreviews = useCallback(() => {
    const img = imageRef.current;
    const previewCanvas = previewCanvasRef.current;
    const cardCanvas = cardCanvasRef.current;

    if (!img || !img.complete || img.naturalWidth === 0) return;

    const natW = img.naturalWidth;
    const natH = img.naturalHeight;

    const sx = (crop.x / 100) * natW;
    const sy = (crop.y / 100) * natH;
    const sw = (crop.width / 100) * natW;
    const sh = (crop.height / 100) * natH;

    // 1. Primary High-Res Preview Canvas
    if (previewCanvas) {
      const targetW = 360;
      const targetH = Math.round(targetW * (sh / sw));
      previewCanvas.width = targetW;
      previewCanvas.height = targetH;
      const ctx = previewCanvas.getContext('2d');
      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.clearRect(0, 0, targetW, targetH);

        // Apply rotation if needed
        if (rotation !== 0) {
          ctx.save();
          ctx.translate(targetW / 2, targetH / 2);
          ctx.rotate((rotation * Math.PI) / 180);
          ctx.drawImage(img, sx, sy, sw, sh, -targetW / 2, -targetH / 2, targetW, targetH);
          ctx.restore();
        } else {
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
        }
      }
    }

    // 2. Storefront Card Canvas Preview (exact look in Aaram layout)
    if (cardCanvas) {
      const cardW = 240;
      const cardH = 320; // 3:4 ratio standard
      cardCanvas.width = cardW;
      cardCanvas.height = cardH;
      const ctx2 = cardCanvas.getContext('2d');
      if (ctx2) {
        ctx2.imageSmoothingEnabled = true;
        ctx2.imageSmoothingQuality = 'high';
        ctx2.clearRect(0, 0, cardW, cardH);
        ctx2.drawImage(img, sx, sy, sw, sh, 0, 0, cardW, cardH);
      }
    }
  }, [crop, rotation]);

  // Update previews whenever crop, rotation, or image changes
  useEffect(() => {
    updateLivePreviews();
  }, [updateLivePreviews, currentImageSrc]);

  // Mouse / Touch handlers for dragging and resizing crop box
  const handleMouseDown = (e: React.MouseEvent, type: 'move' | string) => {
    e.preventDefault();
    e.stopPropagation();

    dragStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialCrop: { ...crop },
    };

    if (type === 'move') {
      setIsDraggingBox(true);
    } else {
      setActiveHandle(type);
    }
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingBox && !activeHandle) return;
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const deltaXPercent = ((e.clientX - dragStartRef.current.startX) / rect.width) * 100;
      const deltaYPercent = ((e.clientY - dragStartRef.current.startY) / rect.height) * 100;
      const initial = dragStartRef.current.initialCrop;

      if (isDraggingBox) {
        // Drag whole box
        let newX = initial.x + deltaXPercent;
        let newY = initial.y + deltaYPercent;

        newX = Math.max(0, Math.min(100 - initial.width, newX));
        newY = Math.max(0, Math.min(100 - initial.height, newY));

        setCrop((prev) => ({ ...prev, x: newX, y: newY }));
      } else if (activeHandle) {
        // Resizing with handle
        let newCrop = { ...initial };

        if (activeHandle === 'se') {
          newCrop.width = Math.max(15, Math.min(100 - initial.x, initial.width + deltaXPercent));
          if (aspectRatio === '3:4') newCrop.height = newCrop.width * (4 / 3);
          else if (aspectRatio === '1:1') newCrop.height = newCrop.width;
          else if (aspectRatio === '4:5') newCrop.height = newCrop.width * (5 / 4);
          else newCrop.height = Math.max(15, Math.min(100 - initial.y, initial.height + deltaYPercent));
        } else if (activeHandle === 'nw') {
          const proposedW = initial.width - deltaXPercent;
          if (proposedW > 15 && initial.x + deltaXPercent >= 0) {
            newCrop.x = initial.x + deltaXPercent;
            newCrop.width = proposedW;
          }
          const proposedH = initial.height - deltaYPercent;
          if (proposedH > 15 && initial.y + deltaYPercent >= 0) {
            newCrop.y = initial.y + deltaYPercent;
            newCrop.height = proposedH;
          }
        } else if (activeHandle === 'ne') {
          newCrop.width = Math.max(15, Math.min(100 - initial.x, initial.width + deltaXPercent));
          const proposedH = initial.height - deltaYPercent;
          if (proposedH > 15 && initial.y + deltaYPercent >= 0) {
            newCrop.y = initial.y + deltaYPercent;
            newCrop.height = proposedH;
          }
        } else if (activeHandle === 'sw') {
          const proposedW = initial.width - deltaXPercent;
          if (proposedW > 15 && initial.x + deltaXPercent >= 0) {
            newCrop.x = initial.x + deltaXPercent;
            newCrop.width = proposedW;
          }
          newCrop.height = Math.max(15, Math.min(100 - initial.y, initial.height + deltaYPercent));
        }

        // Clamp inside bounds
        if (newCrop.x + newCrop.width > 100) newCrop.width = 100 - newCrop.x;
        if (newCrop.y + newCrop.height > 100) newCrop.height = 100 - newCrop.y;

        setCrop(newCrop);
      }
    };

    const handleMouseUp = () => {
      setIsDraggingBox(false);
      setActiveHandle(null);
    };

    if (isDraggingBox || activeHandle) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDraggingBox, activeHandle, aspectRatio]);

  // Handle local image file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCurrentImageSrc(reader.result);
        setZoom(1);
        setRotation(0);
        initCropForAspect(aspectRatio);
      }
    };
    reader.readAsDataURL(file);
  };

  // Rotate 90 degrees
  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  // Final export of the cropped canvas
  const handleApplyCrop = () => {
    const img = imageRef.current;
    if (!img) return;

    const exportCanvas = document.createElement('canvas');
    // Export at standard studio resolution (900x1200 or proportional)
    const exportW = 900;
    const exportH = Math.round(exportW * (crop.height / crop.width));
    exportCanvas.width = exportW;
    exportCanvas.height = exportH;

    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const natW = img.naturalWidth;
    const natH = img.naturalHeight;
    const sx = (crop.x / 100) * natW;
    const sy = (crop.y / 100) * natH;
    const sw = (crop.width / 100) * natW;
    const sh = (crop.height / 100) * natH;

    if (rotation !== 0) {
      ctx.save();
      ctx.translate(exportW / 2, exportH / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.drawImage(img, sx, sy, sw, sh, -exportW / 2, -exportH / 2, exportW, exportH);
      ctx.restore();
    } else {
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, exportW, exportH);
    }

    try {
      const croppedDataUrl = exportCanvas.toDataURL('image/webp', 0.92);
      onSave(croppedDataUrl);
    } catch {
      // Fallback if external URL blocks canvas readback due to CORS
      onSave(currentImageSrc);
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-5 overflow-hidden"
      data-lenis-prevent
    >
      <div className="relative w-full max-w-5xl rounded-2xl bg-[#171412] border border-[#3A302A] text-[#FAF6F0] shadow-2xl overflow-hidden flex flex-col max-h-[94dvh]">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between border-b border-[#2C241F] px-6 py-4 bg-[#1F1A17]">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#B84C2E]/20 text-[#D96E4E] font-mono text-sm font-bold border border-[#B84C2E]/40">
              #{slotIndex}
            </span>
            <div>
              <h3 className="text-lg font-semibold tracking-tight text-white flex items-center gap-2">
                Crop & Fit Editor
                <span className="text-xs font-normal text-[#B08968] bg-[#2E241E] px-2 py-0.5 rounded-full border border-[#3E3027]">
                  {slotLabel}
                </span>
              </h3>
              <p className="text-xs text-[#A8988B]">
                Drag handles to crop manually. Live preview updates on the right in real time.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-[#A8988B] hover:bg-[#2C241F] hover:text-white transition-colors"
            title="Close Cropper"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body */}
        <div
          data-lenis-prevent
          className="admin-modal-scroll min-h-0 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-y-auto overscroll-contain"
        >
          {/* Left / Center: Interactive Crop Canvas (7 cols) */}
          <div className="lg:col-span-7 p-5 flex flex-col border-b lg:border-b-0 lg:border-r border-[#2C241F] bg-[#120F0D]">
            {/* Top Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              {/* Aspect Ratio Buttons */}
              <div className="flex items-center gap-1.5 bg-[#1F1A17] p-1 rounded-lg border border-[#342921]">
                <span className="text-[11px] font-medium text-[#8F7D70] px-2 uppercase tracking-wider">
                  Ratio:
                </span>
                {(['3:4', '1:1', '4:5', 'free'] as AspectRatioOption[]).map((aspect) => (
                  <button
                    key={aspect}
                    type="button"
                    onClick={() => handleAspectChange(aspect)}
                    className={`px-2.5 py-1 text-xs rounded font-medium transition-all ${
                      aspectRatio === aspect
                        ? 'bg-[#B84C2E] text-white shadow-sm'
                        : 'text-[#C9B9AA] hover:bg-[#2A221C]'
                    }`}
                  >
                    {aspect === '3:4' ? '3:4 (Aaram)' : aspect === 'free' ? 'Free' : aspect}
                  </button>
                ))}
              </div>

              {/* Utility Tools: Zoom & Rotate */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRotate}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1F1A17] hover:bg-[#2A221C] text-xs text-[#DCC9B0] border border-[#342921] transition-colors"
                  title="Rotate 90 degrees"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  Rotate
                </button>
                <button
                  type="button"
                  onClick={() => initCropForAspect(aspectRatio)}
                  className="px-3 py-1.5 rounded-lg bg-[#1F1A17] hover:bg-[#2A221C] text-xs text-[#DCC9B0] border border-[#342921] transition-colors"
                  title="Center & Reset Crop"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Viewport Frame with Draggable Crop Box */}
            <div className="relative w-full flex-1 min-h-[340px] max-h-[460px] bg-[#0A0807] rounded-xl border border-[#2D231C] overflow-hidden flex items-center justify-center select-none shadow-inner">
              <div
                ref={containerRef}
                className="relative max-w-full max-h-full inline-block select-none overflow-hidden"
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: 'center center',
                  transition: 'transform 0.15s ease-out',
                }}
              >
                {/* Source Image */}
                <img
                  ref={imageRef}
                  src={currentImageSrc}
                  alt="Crop source"
                  crossOrigin={currentImageSrc.startsWith('http') ? undefined : 'anonymous'}
                  onLoad={updateLivePreviews}
                  className="max-h-[380px] w-auto object-contain block pointer-events-none"
                  style={{
                    filter: 'brightness(0.75)',
                  }}
                />

                {/* Dark Mask Overlay over unselected area */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    boxShadow: 'inset 0 0 0 9999px rgba(0, 0, 0, 0.65)',
                    clipPath: `polygon(
                      0% 0%, 100% 0%, 100% 100%, 0% 100%,
                      0% ${crop.y}%,
                      ${crop.x}% ${crop.y}%,
                      ${crop.x}% ${crop.y + crop.height}%,
                      ${crop.x + crop.width}% ${crop.y + crop.height}%,
                      ${crop.x + crop.width}% ${crop.y}%,
                      0% ${crop.y}%
                    )`,
                  }}
                />

                {/* Interactive Crop Frame Box */}
                <div
                  className={`absolute border-2 border-[#E88C6F] cursor-move shadow-[0_0_0_1px_rgba(0,0,0,0.8),0_0_20px_rgba(232,140,111,0.3)] ${
                    isDraggingBox ? 'border-dashed border-white' : ''
                  }`}
                  style={{
                    left: `${crop.x}%`,
                    top: `${crop.y}%`,
                    width: `${crop.width}%`,
                    height: `${crop.height}%`,
                  }}
                  onMouseDown={(e) => handleMouseDown(e, 'move')}
                >
                  {/* Grid Lines inside crop */}
                  <div className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3">
                    <div className="border-r border-b border-[#E88C6F]/30" />
                    <div className="border-r border-b border-[#E88C6F]/30" />
                    <div className="border-b border-[#E88C6F]/30" />
                    <div className="border-r border-b border-[#E88C6F]/30" />
                    <div className="border-r border-b border-[#E88C6F]/30" />
                    <div className="border-b border-[#E88C6F]/30" />
                    <div className="border-r border-[#E88C6F]/30" />
                    <div className="border-r border-[#E88C6F]/30" />
                    <div />
                  </div>

                  {/* Move indicator in center */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
                    <Move className="h-6 w-6 text-white drop-shadow" />
                  </div>

                  {/* Corner Resize Handles */}
                  <div
                    className="absolute -top-2 -left-2 h-4 w-4 rounded-sm bg-white border-2 border-[#B84C2E] cursor-nwse-resize shadow-md"
                    onMouseDown={(e) => handleMouseDown(e, 'nw')}
                  />
                  <div
                    className="absolute -top-2 -right-2 h-4 w-4 rounded-sm bg-white border-2 border-[#B84C2E] cursor-nesw-resize shadow-md"
                    onMouseDown={(e) => handleMouseDown(e, 'ne')}
                  />
                  <div
                    className="absolute -bottom-2 -left-2 h-4 w-4 rounded-sm bg-white border-2 border-[#B84C2E] cursor-nesw-resize shadow-md"
                    onMouseDown={(e) => handleMouseDown(e, 'sw')}
                  />
                  <div
                    className="absolute -bottom-2 -right-2 h-4 w-4 rounded-sm bg-white border-2 border-[#B84C2E] cursor-nwse-resize shadow-md"
                    onMouseDown={(e) => handleMouseDown(e, 'se')}
                  />
                </div>
              </div>
            </div>

            {/* Zoom Slider Controls */}
            <div className="flex items-center gap-3 mt-4 px-2">
              <ZoomOut className="h-4 w-4 text-[#8F7D70]" />
              <input
                type="range"
                min="0.8"
                max="2.5"
                step="0.05"
                value={zoom}
                onChange={(e) => setZoom(parseFloat(e.target.value))}
                className="w-full accent-[#B84C2E] h-1.5 bg-[#2C241F] rounded-lg cursor-pointer"
              />
              <ZoomIn className="h-4 w-4 text-[#8F7D70]" />
              <span className="text-xs font-mono text-[#A8988B] w-12 text-right">
                {Math.round(zoom * 100)}%
              </span>
            </div>

            {/* Presets / Upload Quick Bar */}
            <div className="mt-4 pt-3 border-t border-[#261E19]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#A8988B] flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-[#B08968]" />
                  Or choose a sample apparel photo / upload new:
                </span>
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#2A221C] hover:bg-[#382D26] text-xs font-medium text-[#DCC9B0] border border-[#3E3027] transition-colors">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload File</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
                {PRESET_SAMPLE_IMAGES.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setCurrentImageSrc(preset.src);
                      setZoom(1);
                      setRotation(0);
                      initCropForAspect(aspectRatio);
                    }}
                    className={`flex-shrink-0 flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs transition-all ${
                      currentImageSrc === preset.src
                        ? 'bg-[#2E241E] border-[#B84C2E] text-white shadow-sm'
                        : 'bg-[#181411] border-[#2E241E] text-[#9E8E81] hover:text-[#DCC9B0]'
                    }`}
                  >
                    <img
                      src={preset.src}
                      alt={preset.label}
                      className="h-5 w-5 rounded object-cover"
                    />
                    <span className="truncate max-w-[110px]">{preset.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Live Preview Panel (5 cols) */}
          <div className="lg:col-span-5 p-5 flex flex-col bg-[#1A1513] justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <h4 className="text-sm font-semibold tracking-wide uppercase text-white">
                    Live Preview Studio
                  </h4>
                </div>
                <span className="text-[11px] font-mono text-[#B08968] bg-[#29201A] px-2 py-0.5 rounded border border-[#3D3027]">
                  {aspectRatio === '3:4' ? '900 × 1200 px' : 'Realtime Render'}
                </span>
              </div>

              {/* Two-Tab / Dual Live View: Cropped Canvas + Storefront Card View */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                {/* 1. Cropped Output Canvas */}
                <div className="flex flex-col items-center">
                  <span className="text-[11px] font-medium text-[#8F7D70] mb-1.5 uppercase tracking-wider">
                    Cropped Output
                  </span>
                  <div className="w-full aspect-[3/4] bg-[#0E0C0B] rounded-xl border border-[#322720] overflow-hidden flex items-center justify-center shadow-lg relative">
                    <canvas
                      ref={previewCanvasRef}
                      className="w-full h-full object-contain"
                    />
                    <div className="absolute bottom-1 right-1 bg-black/75 px-1.5 py-0.5 rounded text-[9px] font-mono text-[#DCC9B0]">
                      HD WebP
                    </div>
                  </div>
                </div>

                {/* 2. Live Storefront Mock Preview Card */}
                <div className="flex flex-col items-center">
                  <span className="text-[11px] font-medium text-[#8F7D70] mb-1.5 uppercase tracking-wider">
                    Storefront Appearance
                  </span>
                  <div className="w-full aspect-[3/4] bg-[#FAF6F0] rounded-xl border border-[#DCC9B0] overflow-hidden shadow-lg flex flex-col justify-between p-2 text-[#2B1D14]">
                    <div className="flex justify-between items-center text-[9px] font-mono tracking-widest text-[#6B4A32] uppercase">
                      <span>AARAM</span>
                      <span className="bg-[#B84C2E] text-white px-1.5 py-0.2 rounded-full text-[8px] font-sans">
                        NEW
                      </span>
                    </div>

                    <div className="flex-1 my-1.5 overflow-hidden rounded-lg bg-[#F2EADF] flex items-center justify-center">
                      <canvas
                        ref={cardCanvasRef}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex items-center justify-between text-[10px] leading-tight pt-1 border-t border-[#E5DACD]">
                      <div className="font-semibold truncate max-w-[95px]">Studio Sample</div>
                      <div className="font-mono font-bold text-[#B84C2E]">₹799</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Info Note */}
              <div className="rounded-lg bg-[#241D18] border border-[#382B22] p-3 text-xs text-[#A8988B] flex items-start gap-2.5">
                <Info className="h-4 w-4 text-[#D96E4E] flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#FAF6F0] block font-medium mb-0.5">
                    Live Cropping Engine Active
                  </strong>
                  Adjusting handles, aspect ratio, and zoom renders directly to high-density canvases at 60fps. Pressing <em>Apply & Save</em> saves this image to slot #{slotIndex}.
                </div>
              </div>
            </div>

            {/* Bottom Modal Actions */}
            <div className="pt-5 border-t border-[#2C241F] flex items-center justify-end gap-3 mt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-[#3E3027] bg-[#221B17] hover:bg-[#2C231E] text-sm font-medium text-[#DCC9B0] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplyCrop}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B84C2E] hover:bg-[#9A3B21] text-sm font-semibold text-white shadow-lg shadow-[#B84C2E]/25 transition-all transform active:scale-[0.98]"
              >
                <Check className="h-4 w-4" />
                Apply & Save Crop
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
