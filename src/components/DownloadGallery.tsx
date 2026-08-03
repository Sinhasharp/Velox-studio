import React, { useState } from 'react';
import { DownloadedFile } from '../types';
import { Folder, Film, Music, Download, Play, X, RefreshCw } from 'lucide-react';

interface DownloadGalleryProps {
  files: DownloadedFile[];
  onRefresh: () => void;
  onOpenFolder: () => void;
}

export const DownloadGallery: React.FC<DownloadGalleryProps> = ({
  files,
  onRefresh,
  onOpenFolder,
}) => {
  const [activeMedia, setActiveMedia] = useState<DownloadedFile | null>(null);

  const formatSize = (bytes: number) => {
    if (bytes >= 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div className="card-surface p-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Folder className="h-4 w-4 text-emerald-400" />
          <h3 className="font-geist text-sm font-bold text-[var(--color-ink)]">
            Downloaded Library ({files.length} files)
          </h3>
        </div>

        <div className="flex gap-2">
          <button
            onClick={onRefresh}
            className="btn-pill btn-ghost h-8 px-2.5 text-xs"
            title="Refresh files"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
          <button
            onClick={onOpenFolder}
            className="btn-pill btn-outline h-8 px-3 text-xs"
          >
            Open Folder
          </button>
        </div>
      </div>

      {files.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[16px] border border-dashed border-[var(--color-hairline)] p-8 text-center text-xs text-[var(--color-mid-gray)]">
          <Film className="mb-2 h-8 w-8 opacity-40" />
          <p>No downloaded files in library yet.</p>
          <p className="text-[11px] opacity-70">Downloaded media files will appear here automatically.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {files.map((file) => (
            <div
              key={file.name}
              className="flex flex-col justify-between rounded-[16px] border border-[var(--color-hairline)] bg-[var(--color-surface-alt)] p-4 transition-all hover:border-[var(--color-mid-gray)]"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[var(--color-paper)] border border-[var(--color-hairline)]">
                  {file.isAudio ? (
                    <Music className="h-5 w-5 text-indigo-400" />
                  ) : (
                    <Film className="h-5 w-5 text-emerald-400" />
                  )}
                </div>
                <div className="overflow-hidden">
                  <h4 className="font-geist text-xs font-semibold text-[var(--color-ink)] line-clamp-2" title={file.name}>
                    {file.name}
                  </h4>
                  <div className="mt-1 flex items-center gap-2 font-mono text-[10px] text-[var(--color-mid-gray)]">
                    <span>{formatSize(file.size)}</span>
                    <span>•</span>
                    <span>{formatDate(file.mtime)}</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-3 flex gap-2 border-t border-[var(--color-hairline)] pt-2.5">
                <button
                  onClick={() => setActiveMedia(file)}
                  className="btn-pill btn-ghost h-7 flex-1 text-[11px]"
                >
                  <Play className="h-3 w-3 fill-current" /> Play Preview
                </button>
                <a
                  href={file.url}
                  download={file.name}
                  className="btn-pill btn-outline h-7 px-2.5 text-[11px]"
                  title="Save/Save to disk"
                >
                  <Download className="h-3 w-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Built-in Player Modal */}
      {activeMedia && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-3xl rounded-[24px] border border-[var(--color-hairline)] bg-[var(--color-paper)] p-6 shadow-2xl">
            <button
              onClick={() => setActiveMedia(null)}
              className="absolute right-4 top-4 btn-pill btn-ghost h-8 w-8 p-0"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="mb-4 font-geist text-sm font-bold text-[var(--color-ink)] pr-8 line-clamp-1">
              {activeMedia.name}
            </h3>

            {activeMedia.isVideo ? (
              <video
                controls
                autoPlay
                src={activeMedia.url}
                className="w-full max-h-[70vh] rounded-[16px] bg-black"
              />
            ) : (
              <div className="flex flex-col items-center justify-center p-8 bg-[var(--color-surface-alt)] rounded-[16px]">
                <Music className="h-16 w-16 text-indigo-400 mb-4 animate-bounce" />
                <audio controls autoPlay src={activeMedia.url} className="w-full max-w-md" />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
