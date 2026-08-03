import React, { useState } from 'react';
import { Search, Loader2, Link2, Eye, Clock, User, Film, ListMusic, Clipboard, Check } from 'lucide-react';
import { VideoMetadata } from '../types';

interface UrlInspectorProps {
  url: string;
  setUrl: (url: string) => void;
  onInspect: (inputUrl: string) => Promise<void>;
  loading: boolean;
  metadata: VideoMetadata | null;
  mode: 'single' | 'batch';
  setMode: (mode: 'single' | 'batch') => void;
  batchUrls: string;
  setBatchUrls: (text: string) => void;
}

export const UrlInspector: React.FC<UrlInspectorProps> = ({
  url,
  setUrl,
  onInspect,
  loading,
  metadata,
  mode,
  setMode,
  batchUrls,
  setBatchUrls,
}) => {
  const [copied, setCopied] = useState(false);

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        if (mode === 'single') {
          setUrl(text);
          onInspect(text);
        } else {
          setBatchUrls(text);
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (e) {
      console.error('Failed to read clipboard', e);
    }
  };

  const formatDuration = (seconds: number) => {
    if (!seconds) return 'N/A';
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatViews = (views: number) => {
    if (!views) return '0';
    if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M`;
    if (views >= 1000) return `${(views / 1000).toFixed(1)}K`;
    return views.toString();
  };

  return (
    <div className="card-surface p-6 transition-all duration-300">
      {/* Mode Selector Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMode('single')}
            className={`btn-pill text-xs ${
              mode === 'single' ? 'btn-primary' : 'btn-ghost'
            }`}
          >
            <Film className="h-3.5 w-3.5" /> Single Video / Playlist
          </button>
          <button
            onClick={() => setMode('batch')}
            className={`btn-pill text-xs ${
              mode === 'batch' ? 'btn-primary' : 'btn-ghost'
            }`}
          >
            <ListMusic className="h-3.5 w-3.5" /> Batch Queue URLs
          </button>
        </div>

        <button
          onClick={handlePaste}
          className="btn-pill btn-outline h-8 px-3 text-xs"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Clipboard className="h-3.5 w-3.5" />}
          <span>{copied ? 'Pasted!' : 'Paste Clipboard'}</span>
        </button>
      </div>

      {/* Input Field Area */}
      {mode === 'single' ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (url.trim()) onInspect(url.trim());
          }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste YouTube, Vimeo, Twitch, Twitter, TikTok, or video URL..."
              className="input-surface w-full py-3.5 pl-11 pr-4 text-sm tracking-tight focus:ring-1 focus:ring-[var(--color-ink)]"
            />
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-mid-gray)]" />
          </div>

          <button
            type="submit"
            disabled={loading || !url.trim()}
            className="btn-pill btn-primary px-6 text-sm font-semibold disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Extracting...</span>
              </>
            ) : (
              <span>Inspect URL</span>
            )}
          </button>
        </form>
      ) : (
        <div className="flex flex-col gap-3">
          <textarea
            rows={4}
            value={batchUrls}
            onChange={(e) => setBatchUrls(e.target.value)}
            placeholder="Paste multiple URLs (one per line)...&#10;https://www.youtube.com/watch?v=...&#10;https://www.youtube.com/watch?v=..."
            className="input-surface w-full p-4 font-mono text-xs focus:ring-1 focus:ring-[var(--color-ink)]"
          />
          <p className="text-xs text-[var(--color-mid-gray)]">
            Batch mode downloads each URL sequentially using your configured settings.
          </p>
        </div>
      )}

      {/* Video Preview Card if metadata fetched */}
      {metadata && mode === 'single' && (
        <div className="mt-6 flex flex-col overflow-hidden rounded-[16px] border border-[var(--color-hairline)] bg-[var(--color-surface-alt)] p-4 sm:flex-row sm:items-center sm:gap-5">
          {/* Thumbnail */}
          {metadata.thumbnail ? (
            <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-[12px] bg-black sm:w-48">
              <img
                src={metadata.thumbnail}
                alt={metadata.title}
                className="h-full w-full object-cover"
              />
              {metadata.duration > 0 && (
                <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[11px] font-medium text-white">
                  {formatDuration(metadata.duration)}
                </span>
              )}
            </div>
          ) : (
            <div className="flex aspect-video w-full shrink-0 items-center justify-center rounded-[12px] bg-neutral-800 text-neutral-500 sm:w-48">
              <Film className="h-8 w-8" />
            </div>
          )}

          {/* Video Metadata Details */}
          <div className="mt-3 flex flex-1 flex-col justify-between gap-2 sm:mt-0">
            <div>
              <div className="flex items-center gap-2">
                {metadata.is_playlist && (
                  <span className="badge-pill bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                    Playlist ({metadata.playlist_count || 'Multi-video'})
                  </span>
                )}
                <a
                  href={metadata.webpage_url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 font-mono text-xs text-[var(--color-mid-gray)] hover:text-[var(--color-ink)]"
                >
                  <Link2 className="h-3 w-3" /> View Source
                </a>
              </div>

              <h2 className="mt-1 font-geist text-base font-semibold text-[var(--color-ink)] line-clamp-2">
                {metadata.title}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--color-mid-gray)]">
              <span className="flex items-center gap-1">
                <User className="h-3.5 w-3.5" /> {metadata.uploader}
              </span>
              {metadata.view_count > 0 && (
                <span className="flex items-center gap-1">
                  <Eye className="h-3.5 w-3.5" /> {formatViews(metadata.view_count)} views
                </span>
              )}
              {metadata.duration > 0 && (
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> {formatDuration(metadata.duration)}
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
