"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { cn, formatDuration } from "@/lib/utils";
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize, SkipForward, SkipBack } from "lucide-react";

interface VideoPlayerProps {
  src: string;
  poster?: string;
  title?: string;
  onProgress?: (progress: number) => void;
}

// Ambient canvas is a 128×72 offscreen render of the live video frame
// Heavily blurred via CSS — no color math needed
const AMBIENT_W = 128;
const AMBIENT_H = 72;
const DRAW_INTERVAL_MS = 50;   // ~20 fps sample rate
const OPACITY_PLAYING  = 0.80; // vivid while playing
const OPACITY_PAUSED   = 0.38; // dimmer but still visible while paused
const OPACITY_NONE     = 0;
const LERP             = 0.07;

export function VideoPlayer({ src, poster, title, onProgress }: VideoPlayerProps) {
  const videoRef        = useRef<HTMLVideoElement | undefined>(undefined);
  const containerRef    = useRef<HTMLDivElement | undefined>(undefined);
  const ambientRef      = useRef<HTMLCanvasElement | undefined>(undefined);
  const ctxRef          = useRef<CanvasRenderingContext2D | undefined>(undefined);
  const rafRef          = useRef<number | undefined>(undefined);
  const controlsTimer   = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const isPlayingRef    = useRef(false);
  const hasFirstFrame   = useRef(false);
  const lastDrawTs      = useRef(0);
  const opacityCur      = useRef(0);
  const opacityTarget   = useRef(0);

  const [playing, setPlaying]           = useState(false);
  const [muted, setMuted]               = useState(false);
  const [volume, setVolume]             = useState(1);
  const [currentTime, setCurrentTime]   = useState(0);
  const [duration, setDuration]         = useState(0);
  const [fullscreen, setFullscreen]     = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [buffered, setBuffered]         = useState(0);

  // Initialise the ambient canvas context once
  useEffect(() => {
    const canvas = ambientRef.current;
    if (!canvas) return;
    canvas.width  = AMBIENT_W;
    canvas.height = AMBIENT_H;
    const ctx = canvas.getContext("2d", { willReadFrequently: false, alpha: false });
    if (ctx) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "low";
      ctxRef.current = ctx;
    }
  }, []);

  // Draw one frame to ambient canvas
  const drawFrame = useCallback(() => {
    const video  = videoRef.current;
    const ctx    = ctxRef.current;
    if (!video || !ctx) return;
    if (video.readyState < 2 || video.videoWidth === 0) return;
    try {
      ctx.drawImage(video, 0, 0, AMBIENT_W, AMBIENT_H);
      hasFirstFrame.current = true;
    } catch { /* cross-origin guard */ }
  }, []);

  // rAF loop — draws frames and lerps opacity on the canvas element directly
  const loop = useCallback((ts: number) => {
    const canvas = ambientRef.current;
    if (canvas) {
      // Draw new frame while playing (throttled)
      if (isPlayingRef.current && ts - lastDrawTs.current >= DRAW_INTERVAL_MS) {
        lastDrawTs.current = ts;
        drawFrame();
      }

      // Choose opacity target
      if (hasFirstFrame.current) {
        opacityTarget.current = isPlayingRef.current ? OPACITY_PLAYING : OPACITY_PAUSED;
      } else {
        opacityTarget.current = OPACITY_NONE;
      }

      // Lerp toward target
      opacityCur.current += (opacityTarget.current - opacityCur.current) * LERP;

      // Write opacity to DOM directly — zero React re-renders
      canvas.style.opacity = opacityCur.current.toFixed(4);
    }

    rafRef.current = requestAnimationFrame(loop);
  }, [drawFrame]);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current !== undefined) cancelAnimationFrame(rafRef.current);
      clearTimeout(controlsTimer.current);
    };
  }, [loop]);

  // Video event listeners
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onTime    = () => {
      setCurrentTime(video.currentTime);
      onProgress?.(video.currentTime);
      if (video.buffered.length > 0)
        setBuffered(video.buffered.end(video.buffered.length - 1));
    };
    const onDur     = () => setDuration(video.duration || 0);
    const onPlay    = () => { setPlaying(true);  isPlayingRef.current = true; };
    const onPause   = () => { setPlaying(false); isPlayingRef.current = false; };
    const onEnded   = () => { setPlaying(false); isPlayingRef.current = false; };
    const onLoaded  = () => { drawFrame(); };           // capture first frame immediately
    const onSeeked  = () => { drawFrame(); };           // update on seek while paused
    const onFs      = () => setFullscreen(!!document.fullscreenElement);

    video.addEventListener("timeupdate",      onTime);
    video.addEventListener("durationchange",  onDur);
    video.addEventListener("play",            onPlay);
    video.addEventListener("pause",           onPause);
    video.addEventListener("ended",           onEnded);
    video.addEventListener("loadeddata",      onLoaded);
    video.addEventListener("seeked",          onSeeked);
    document.addEventListener("fullscreenchange", onFs);

    return () => {
      video.removeEventListener("timeupdate",      onTime);
      video.removeEventListener("durationchange",  onDur);
      video.removeEventListener("play",            onPlay);
      video.removeEventListener("pause",           onPause);
      video.removeEventListener("ended",           onEnded);
      video.removeEventListener("loadeddata",      onLoaded);
      video.removeEventListener("seeked",          onSeeked);
      document.removeEventListener("fullscreenchange", onFs);
    };
  }, [onProgress, drawFrame]);

  const showControlsTemporarily = useCallback(() => {
    setShowControls(true);
    clearTimeout(controlsTimer.current);
    controlsTimer.current = setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) setShowControls(false);
    }, 3000);
  }, []);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    playing ? v.pause() : v.play();
  };
  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !muted;
    setMuted(!muted);
  };
  const handleVolumeChange = (val: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.volume = val;
    setVolume(val);
    setMuted(val === 0);
  };
  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const v = videoRef.current;
    if (!v) return;
    const r = e.currentTarget.getBoundingClientRect();
    v.currentTime = ((e.clientX - r.left) / r.width) * duration;
  };
  const skip = (s: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = Math.max(0, Math.min(duration, v.currentTime + s));
  };
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) containerRef.current?.requestFullscreen();
    else document.exitFullscreen();
  };

  const progress      = duration > 0 ? (currentTime / duration) * 100 : 0;
  const bufferedPct   = duration > 0 ? (buffered   / duration) * 100 : 0;

  return (
    /*
     * Outer wrapper: position:relative, NO isolation, NO overflow:hidden.
     * The ambient canvas sits at z-index:0, the player container at z-index:1.
     * This guarantees the canvas is always visible between the page bg and the player.
     */
    <div className="relative w-full">

      {/* ─── Ambient glow canvas ─────────────────────────────────────────────── */}
      {/*
       * inset: -90px  → canvas overflows 90 px on every side
       * width/height  → sized to cover that overflow
       * filter        → the CSS blur IS the ambient effect; no color extraction needed
       * z-index: 0    → behind the player (z-index:1) but above page bg
       * opacity       → driven by the rAF loop, starts at 0
       */}
      <canvas
        ref={(el) => { ambientRef.current = el ?? undefined; }}
        aria-hidden
        style={{
          position:   "absolute",
          top:        "-90px",
          left:       "-90px",
          width:      "calc(100% + 180px)",
          height:     "calc(100% + 180px)",
          zIndex:     0,
          opacity:    0,
          filter:     "blur(60px) saturate(2) brightness(1.15)",
          borderRadius: "50%",
          pointerEvents: "none",
          willChange: "opacity",
        }}
      />

      {/* ─── Poster bloom (shown before first frame loads) ───────────────────── */}
      {poster && (
        <div
          aria-hidden
          style={{
            position:  "absolute",
            top:       "-90px",
            left:      "-90px",
            width:     "calc(100% + 180px)",
            height:    "calc(100% + 180px)",
            zIndex:    0,
            borderRadius: "50%",
            pointerEvents: "none",
          }}
        >
          <img
            src={poster}
            alt=""
            style={{
              width:     "100%",
              height:    "100%",
              objectFit: "cover",
              filter:    "blur(60px) saturate(1.8)",
              transform: "scale(1.1)",
              opacity:   playing ? 0 : 0.25,
              transition: "opacity 1.4s ease",
            }}
          />
        </div>
      )}

      {/* ─── Player container ────────────────────────────────────────────────── */}
      <div
        ref={(el) => { containerRef.current = el ?? undefined; }}
        className="relative w-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl shadow-black/60"
        style={{ zIndex: 1 }}
        onMouseMove={showControlsTemporarily}
        onMouseLeave={() => !videoRef.current?.paused && setShowControls(false)}
        onClick={togglePlay}
      >
        <video
          ref={(el) => { videoRef.current = el ?? undefined; }}
          src={src}
          poster={poster}
          className="w-full h-full object-contain"
          playsInline
          preload="auto"
        />

        {!playing && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-16 h-16 bg-black/60 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/10 shadow-xl">
              <Play className="w-7 h-7 text-white fill-white ml-0.5" />
            </div>
          </div>
        )}

        {/* Controls overlay */}
        <div
          className={cn(
            "absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/50 to-transparent px-4 pt-10 pb-3 transition-opacity duration-300",
            showControls ? "opacity-100" : "opacity-0"
          )}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Seek bar */}
          <div
            className="relative w-full h-1 bg-white/20 rounded-full cursor-pointer mb-3 group/seek hover:h-1.5 transition-all duration-150"
            onClick={handleSeek}
          >
            <div className="absolute inset-y-0 left-0 bg-white/25 rounded-full" style={{ width: `${bufferedPct}%` }} />
            <div className="absolute inset-y-0 left-0 bg-white rounded-full transition-all" style={{ width: `${progress}%` }} />
            <div
              className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-white rounded-full shadow-lg opacity-0 group-hover/seek:opacity-100 transition-opacity"
              style={{ left: `calc(${progress}% - 7px)` }}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={togglePlay} className="text-white hover:text-white/80 transition-colors">
                {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
              </button>
              <button onClick={() => skip(-10)} className="text-white/70 hover:text-white transition-colors">
                <SkipBack className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => skip(10)} className="text-white/70 hover:text-white transition-colors">
                <SkipForward className="w-3.5 h-3.5" />
              </button>
              <div className="flex items-center gap-2">
                <button onClick={toggleMute} className="text-white/70 hover:text-white transition-colors">
                  {muted || volume === 0 ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
                <input
                  type="range" min="0" max="1" step="0.05"
                  value={muted ? 0 : volume}
                  onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                  className="w-16 h-1 accent-white"
                />
              </div>
              <span className="text-white/70 text-[11px] font-mono tracking-wider tabular-nums">
                {formatDuration(Math.floor(currentTime))} / {formatDuration(Math.floor(duration))}
              </span>
            </div>
            <button onClick={toggleFullscreen} className="text-white/70 hover:text-white transition-colors">
              {fullscreen ? <Minimize className="w-3.5 h-3.5" /> : <Maximize className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
