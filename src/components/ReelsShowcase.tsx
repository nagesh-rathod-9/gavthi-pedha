import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { ReelItemTranslation } from '../../content/translations';
import { SectionHeader } from './SectionHeader';

export interface ReelControlsLabels {
  playLabel: string;
  pauseLabel: string;
  muteLabel: string;
  unmuteLabel: string;
  expandLabel: string;
  closeLabel: string;
  prevLabel: string;
  nextLabel: string;
  reelAriaPrefix: string;
}

export interface ReelsGridProps {
  reels: ReelItemTranslation[];
  labels: ReelControlsLabels;
  className?: string;
}

export interface ReelsShowcaseProps {
  id: string;
  headingId: string;
  heading: string;
  subtitle?: string;
  reels: ReelItemTranslation[];
  labels: ReelControlsLabels;
}

interface ReelTileProps {
  reel: ReelItemTranslation;
  index: number;
  isActive: boolean;
  onRequestPlay: (id: string) => void;
  onRequestPause: (id: string) => void;
  onExpand: (index: number) => void;
  labels: ReelControlsLabels;
}

function ReelTile({
  reel,
  index,
  isActive,
  onRequestPlay,
  onRequestPause,
  onExpand,
  labels,
}: ReelTileProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [videoReady, setVideoReady] = useState(false);
  const [progress, setProgress] = useState(0);

  // Smoothly coordinate single-active playback & pause cleanly when another reel starts
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isActive) {
      let cancelled = false;
      const startPlayback = async () => {
        try {
          await video.play();
          if (!cancelled) {
            setIsPlaying(true);
          }
        } catch {
          if (!cancelled) {
            setIsPlaying(false);
            onRequestPause(reel.id);
          }
        }
      };
      void startPlayback();
      return () => {
        cancelled = true;
      };
    }

    if (!video.paused) {
      video.pause();
    }
    setIsPlaying(false);
  }, [isActive, reel.id, onRequestPause]);

  // Smooth rAF progress bar synced directly to video playback clock
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;

    const updateProgress = () => {
      const video = videoRef.current;
      if (video && video.duration > 0) {
        setProgress(Math.min(100, (video.currentTime / video.duration) * 100));
      }
      rafId = window.requestAnimationFrame(updateProgress);
    };

    rafId = window.requestAnimationFrame(updateProgress);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying]);

  const handleTogglePlay = () => {
    if (isActive && isPlaying) {
      onRequestPause(reel.id);
    } else {
      onRequestPlay(reel.id);
    }
  };

  const handleToggleMute = () => {
    const video = videoRef.current;
    const nextMuted = !isMuted;
    if (video) {
      video.muted = nextMuted;
    }
    setIsMuted(nextMuted);
  };

  const seqText = String(index + 1).padStart(2, '0');

  return (
    <div className="bg-[#FFFDF9] border border-[#E5D4B3] rounded-[2px] p-1.5 shadow-[0_4px_14px_rgba(122,46,29,0.06)] hover:border-[#8B5A2B]/60 transition-colors flex flex-col">
      <div className="relative aspect-[9/16] w-full rounded-[2px] overflow-hidden bg-[#2D1B10] select-none">
        {/* Crisp eager poster frame underlay so video never flashes black */}
        <img
          src={reel.posterSrc}
          alt={reel.ariaLabel}
          loading="eager"
          decoding="sync"
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-200 pointer-events-none ${
            videoReady && isPlaying ? 'opacity-0' : 'opacity-100'
          }`}
        />

        <video
          ref={videoRef}
          src={reel.videoSrc}
          poster={reel.posterSrc}
          playsInline
          loop
          muted={isMuted}
          preload="metadata"
          aria-label={`${labels.reelAriaPrefix} ${index + 1}: ${reel.ariaLabel}`}
          onLoadedData={() => setVideoReady(true)}
          onPlaying={() => {
            setVideoReady(true);
            setIsPlaying(true);
          }}
          onPause={() => setIsPlaying(false)}
          className="relative z-10 w-full h-full object-cover block"
        />

        {/* Full-frame Play/Pause tap target */}
        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={`${isPlaying ? labels.pauseLabel : labels.playLabel} — ${index + 1}`}
          className="absolute inset-0 z-20 flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A317]"
        >
          <span
            className={`w-12 h-12 sm:w-14 sm:h-14 rounded-[2px] bg-[#FFFDF9]/92 text-[#7A2E1D] border border-[#E8A317] shadow-md flex items-center justify-center transition-all duration-200 ${
              isPlaying
                ? 'opacity-0 scale-95 hover:opacity-100'
                : 'opacity-100 scale-100 hover:bg-[#E8A317] hover:text-[#2D1B10]'
            }`}
          >
            {isPlaying ? (
              <Pause size={22} strokeWidth={2} aria-hidden="true" />
            ) : (
              <Play size={22} strokeWidth={2} className="ml-0.5 fill-current" aria-hidden="true" />
            )}
          </span>
        </button>

        {/* Sequence Index Badge (01..04) */}
        <div
          className="pointer-events-none absolute top-2 left-2 z-30 px-2 py-0.5 rounded-[2px] bg-[#2D1B10]/70 border border-white/15 text-[#FFF6E5] text-[14px] font-semibold tabular-nums leading-tight"
          aria-hidden="true"
        >
          {seqText}
        </div>

        {/* Minimal Mute + Expand Controls */}
        <div className="absolute top-2 right-2 z-30 flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleToggleMute();
            }}
            aria-label={isMuted ? labels.unmuteLabel : labels.muteLabel}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-[2px] bg-[#2D1B10]/70 text-[#FFF6E5] border border-white/15 flex items-center justify-center hover:bg-[#7A2E1D] transition-colors cursor-pointer"
          >
            {isMuted ? (
              <VolumeX size={16} strokeWidth={1.85} aria-hidden="true" />
            ) : (
              <Volume2 size={16} strokeWidth={1.85} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onExpand(index);
            }}
            aria-label={`${labels.expandLabel} ${index + 1}`}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-[2px] bg-[#2D1B10]/70 text-[#FFF6E5] border border-white/15 flex items-center justify-center hover:bg-[#7A2E1D] transition-colors cursor-pointer"
          >
            <Maximize2 size={15} strokeWidth={1.85} aria-hidden="true" />
          </button>
        </div>

        {/* Sleek bottom progress bar */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[3px] bg-black/25"
          aria-hidden="true"
        >
          <div
            className="h-full bg-[#E8A317] transition-[width] duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {reel.caption && (
        <div className="pt-2 pb-0.5 px-1 text-[14px] sm:text-[15px] font-semibold text-[#7A2E1D] text-center leading-snug">
          {reel.caption}
        </div>
      )}
    </div>
  );
}

export function ReelsGrid({ reels, labels, className = '' }: ReelsGridProps) {
  const [activeReelId, setActiveReelId] = useState<string | null>(null);
  const [modalIndex, setModalIndex] = useState<number | null>(null);
  const [modalPlaying, setModalPlaying] = useState(true);
  const [modalMuted, setModalMuted] = useState(false);
  const [modalProgress, setModalProgress] = useState(0);
  const modalVideoRef = useRef<HTMLVideoElement | null>(null);

  const handleRequestPlay = (reelId: string) => {
    setActiveReelId(reelId);
  };

  const handleRequestPause = (reelId: string) => {
    setActiveReelId((prev) => (prev === reelId ? null : prev));
  };

  const handleOpenModal = (index: number) => {
    setActiveReelId(null);
    setModalPlaying(true);
    setModalMuted(false);
    setModalProgress(0);
    setModalIndex(index);
  };

  const handleCloseModal = () => {
    setModalIndex(null);
    setModalPlaying(false);
  };

  const handleStepModal = (delta: number) => {
    if (modalIndex === null || reels.length === 0) return;
    setModalProgress(0);
    setModalPlaying(true);
    setModalIndex((prev) => {
      if (prev === null) return 0;
      return (prev + delta + reels.length) % reels.length;
    });
  };

  // Sync modal playback & keyboard controls (Esc, Arrows, Space)
  useEffect(() => {
    if (modalIndex === null) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleCloseModal();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleStepModal(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handleStepModal(-1);
      } else if (event.key === ' ') {
        event.preventDefault();
        setModalPlaying((prev) => !prev);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Auto-play active reel when modal opens or switches sequence
  useEffect(() => {
    const video = modalVideoRef.current;
    if (modalIndex === null || !video) return;

    video.currentTime = 0;
    video.muted = modalMuted;

    if (!modalPlaying) {
      video.pause();
      return;
    }

    let cancelled = false;
    const playSafe = async () => {
      try {
        await video.play();
      } catch {
        if (!cancelled) {
          video.muted = true;
          setModalMuted(true);
          try {
            await video.play();
          } catch {
            setModalPlaying(false);
          }
        }
      }
    };
    void playSafe();

    return () => {
      cancelled = true;
    };
  }, [modalIndex, modalPlaying]);

  useEffect(() => {
    if (modalIndex === null || !modalPlaying) return;
    let rafId = 0;

    const update = () => {
      const video = modalVideoRef.current;
      if (video && video.duration > 0) {
        setModalProgress(Math.min(100, (video.currentTime / video.duration) * 100));
      }
      rafId = window.requestAnimationFrame(update);
    };

    rafId = window.requestAnimationFrame(update);
    return () => window.cancelAnimationFrame(rafId);
  }, [modalIndex, modalPlaying]);

  const activeModalReel = modalIndex !== null ? reels[modalIndex] : null;

  return (
    <>
      <div className={`grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 ${className}`.trim()}>
        {reels.map((reel, idx) => (
          <ReelTile
            key={reel.id}
            reel={reel}
            index={idx}
            isActive={activeReelId === reel.id}
            onRequestPlay={handleRequestPlay}
            onRequestPause={handleRequestPause}
            onExpand={handleOpenModal}
            labels={labels}
          />
        ))}
      </div>

      {/* Sequential 9:16 Full-Screen Reel Lightbox */}
      {activeModalReel && modalIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${labels.reelAriaPrefix} ${modalIndex + 1}`}
          className="fixed inset-0 z-50 bg-[#1A0E08]/92 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={handleCloseModal}
        >
          <div
            className="relative flex items-center gap-2 sm:gap-4 max-w-full"
            onClick={(e) => e.stopPropagation()}
          >
            {reels.length > 1 && (
              <button
                type="button"
                onClick={() => handleStepModal(-1)}
                aria-label={labels.prevLabel}
                className="w-11 h-11 rounded-[2px] bg-[#FFFDF9]/15 text-[#FFF6E5] border border-white/25 hover:bg-[#E8A317] hover:text-[#2D1B10] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <ChevronLeft size={22} strokeWidth={2} aria-hidden="true" />
              </button>
            )}

            <div className="relative h-[82vh] max-h-[820px] aspect-[9/16] max-w-[calc(100vw-116px)] rounded-[2px] border border-[#E8A317]/60 bg-[#2D1B10] overflow-hidden shadow-2xl">
              <video
                ref={modalVideoRef}
                key={activeModalReel.id}
                src={activeModalReel.videoSrc}
                poster={activeModalReel.posterSrc}
                playsInline
                loop
                muted={modalMuted}
                onPlaying={() => setModalPlaying(true)}
                onPause={() => setModalPlaying(false)}
                className="w-full h-full object-cover block"
              />

              <button
                type="button"
                onClick={() => setModalPlaying((prev) => !prev)}
                aria-label={modalPlaying ? labels.pauseLabel : labels.playLabel}
                className="absolute inset-0 z-10 flex items-center justify-center cursor-pointer focus:outline-none"
              >
                {!modalPlaying && (
                  <span className="w-14 h-14 rounded-[2px] bg-[#FFFDF9]/95 text-[#7A2E1D] border border-[#E8A317] shadow-lg flex items-center justify-center">
                    <Play size={26} strokeWidth={2} className="ml-0.5 fill-current" aria-hidden="true" />
                  </span>
                )}
              </button>

              <div className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-[2px] bg-[#2D1B10]/75 border border-white/20 text-[#FFF6E5] text-[14px] font-semibold tabular-nums">
                {String(modalIndex + 1).padStart(2, '0')} / {String(reels.length).padStart(2, '0')}
              </div>

              <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const nextMuted = !modalMuted;
                    if (modalVideoRef.current) {
                      modalVideoRef.current.muted = nextMuted;
                    }
                    setModalMuted(nextMuted);
                  }}
                  aria-label={modalMuted ? labels.unmuteLabel : labels.muteLabel}
                  className="w-10 h-10 rounded-[2px] bg-[#2D1B10]/75 text-[#FFF6E5] border border-white/20 hover:bg-[#7A2E1D] flex items-center justify-center transition-colors cursor-pointer"
                >
                  {modalMuted ? (
                    <VolumeX size={18} strokeWidth={1.85} aria-hidden="true" />
                  ) : (
                    <Volume2 size={18} strokeWidth={1.85} aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleCloseModal}
                  aria-label={labels.closeLabel}
                  className="w-10 h-10 rounded-[2px] bg-[#7A2E1D] text-[#FFF6E5] border border-[#E8A317]/60 hover:bg-[#E8A317] hover:text-[#2D1B10] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X size={20} strokeWidth={2} aria-hidden="true" />
                </button>
              </div>

              {activeModalReel.caption && (
                <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center px-3">
                  <div className="px-3 py-1 rounded-[2px] bg-[#2D1B10]/80 border border-white/15 text-[#FFF6E5] text-[14px] font-semibold">
                    {activeModalReel.caption}
                  </div>
                </div>
              )}

              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[4px] bg-black/30"
                aria-hidden="true"
              >
                <div
                  className="h-full bg-[#E8A317] transition-[width] duration-100 ease-linear"
                  style={{ width: `${modalProgress}%` }}
                />
              </div>
            </div>

            {reels.length > 1 && (
              <button
                type="button"
                onClick={() => handleStepModal(1)}
                aria-label={labels.nextLabel}
                className="w-11 h-11 rounded-[2px] bg-[#FFFDF9]/15 text-[#FFF6E5] border border-white/25 hover:bg-[#E8A317] hover:text-[#2D1B10] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <ChevronRight size={22} strokeWidth={2} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export function ReelsShowcase({
  id,
  headingId,
  heading,
  subtitle,
  reels,
  labels,
}: ReelsShowcaseProps) {
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="py-10 md:py-12 bg-[#FFF6E5] fade-in-section"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <SectionHeader id={headingId} title={heading} subtitle={subtitle} />
        <ReelsGrid reels={reels} labels={labels} />
      </div>
    </section>
  );
}
