 import { useState } from 'react';

export default function ProjectPreviewMedia({
  src,
  alt,
  fallbackIcon = '💻',
  eager = false,
  highPriority = false
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const showImage = Boolean(src) && failedSrc !== src;

  if (showImage) {
    return (
      <>
        <img
          src={src}
          alt={alt}
          width={1280}
          height={800}
          loading={eager || highPriority ? undefined : 'lazy'}
          fetchPriority={highPriority ? 'high' : undefined}
          decoding="async"
          onError={() => setFailedSrc(src)}
          className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
        />
        {/* Subtle edge scrims so overlaid badges stay crisp over light or dark screenshots */}
        <div
          className="pointer-events-none absolute inset-0 bg-linear-to-b from-slate-950/30 via-transparent to-slate-950/35 opacity-80 group-hover:opacity-60 transition-opacity duration-500"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-slate-900/10 dark:ring-white/10 rounded-xl"
          aria-hidden="true"
        />
      </>
    );
  }

  return (
    <>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.12),transparent_60%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(99,102,241,0.10),transparent_55%)]" />
      <div className="absolute inset-0 bg-linear-to-tr from-blue-600/0 via-indigo-600/0 to-blue-600/0 group-hover:from-blue-600/10 group-hover:via-indigo-600/8 group-hover:to-blue-600/10 transition-all duration-500" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative">
          <div className="absolute inset-0 rounded-3xl bg-blue-500/10 blur-2xl group-hover:scale-150 transition-transform duration-700" />
          <div className="relative flex items-center justify-center w-16 h-16 rounded-2xl bg-white/60 dark:bg-slate-800/50 border border-white/70 dark:border-slate-700/50 backdrop-blur-md shadow-lg shadow-slate-900/5 group-hover:scale-110 transition-transform duration-500">
            <span className="text-3xl drop-shadow-sm">{fallbackIcon}</span>
          </div>
        </div>
      </div>
    </>
  );
}
