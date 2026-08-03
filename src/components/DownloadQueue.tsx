import React from 'react';
import { DownloadItem } from '../types';
import { Play, Pause, XCircle, Terminal, CheckCircle2, AlertTriangle, FileVideo, HardDrive } from 'lucide-react';

interface DownloadQueueProps {
  queue: DownloadItem[];
  onCancel: (id: string) => void;
  onOpenLogs: (item: DownloadItem) => void;
}

export const DownloadQueue: React.FC<DownloadQueueProps> = ({
  queue,
  onCancel,
  onOpenLogs,
}) => {
  if (queue.length === 0) return null;

  return (
    <div className="card-surface p-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <HardDrive className="h-4 w-4 text-indigo-400" />
          <h3 className="font-geist text-sm font-bold text-[var(--color-ink)]">
            Active Download Jobs ({queue.length})
          </h3>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {queue.map((item) => {
          const isDownloading = item.status === 'downloading';
          const isCompleted = item.status === 'completed';
          const isError = item.status === 'error';
          const isCancelled = item.status === 'cancelled';

          return (
            <div
              key={item.id}
              className="flex flex-col gap-3 rounded-[16px] border border-[var(--color-hairline)] bg-[var(--color-surface-alt)] p-4 transition-all"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[var(--color-paper)] text-[var(--color-ink)] border border-[var(--color-hairline)]">
                    {isCompleted ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    ) : isError ? (
                      <AlertTriangle className="h-5 w-5 text-rose-500" />
                    ) : (
                      <FileVideo className="h-5 w-5 text-indigo-400 animate-pulse" />
                    )}
                  </div>
                  <div>
                    <h4 className="font-geist text-xs font-semibold text-[var(--color-ink)] line-clamp-1">
                      {item.title || item.url}
                    </h4>
                    <span className="font-mono text-[11px] text-[var(--color-mid-gray)]">
                      {item.filename || item.url}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onOpenLogs(item)}
                    className="btn-pill btn-ghost h-8 px-2.5 text-xs font-mono"
                    title="View live stdout logs"
                  >
                    <Terminal className="h-3.5 w-3.5" /> Logs
                  </button>

                  {isDownloading && (
                    <button
                      onClick={() => onCancel(item.id)}
                      className="btn-pill btn-destructive h-8 px-2.5 text-xs"
                      title="Cancel download process"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Cancel
                    </button>
                  )}
                </div>
              </div>

              {/* Progress Bar & Status details */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between font-mono text-[11px] text-[var(--color-mid-gray)]">
                  <span>
                    {isCompleted
                      ? 'Download Complete'
                      : isError
                      ? `Error: ${item.error || 'Failed'}`
                      : isCancelled
                      ? 'Cancelled'
                      : `Progress: ${item.percent.toFixed(1)}%`}
                  </span>
                  {isDownloading && (
                    <div className="flex gap-3">
                      <span>Speed: {item.speed || '0 B/s'}</span>
                      <span>ETA: {item.eta || '--:--'}</span>
                      <span>Size: {item.totalBytes || 'N/A'}</span>
                    </div>
                  )}
                </div>

                {/* Smooth Animated Progress Bar */}
                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--color-surface-input)]">
                  <div
                    className={`h-full transition-all duration-300 ${
                      isCompleted
                        ? 'bg-emerald-500'
                        : isError || isCancelled
                        ? 'bg-rose-500'
                        : 'bg-gradient-to-r from-indigo-500 to-purple-500'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(0, item.percent))}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
