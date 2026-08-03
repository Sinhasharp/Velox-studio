import React from 'react';
import { Download, Terminal, Moon, Sun, FolderOpen, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';
import { SystemStatus } from '../types';

interface HeaderProps {
  systemStatus: SystemStatus | null;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenFolder: () => void;
  activeDownloadsCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  systemStatus,
  theme,
  onToggleTheme,
  onOpenFolder,
  activeDownloadsCount,
}) => {
  return (
    <header className="w-full border-b border-[var(--color-hairline)] bg-[var(--color-surface-alt)] px-6 py-4 transition-colors">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between">
        {/* Brand & Logo */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-buttons)] bg-[var(--color-ink)] text-[var(--color-canvas)] shadow-md">
            <Download className="h-5 w-5 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-geist text-xl font-bold tracking-tight text-[var(--color-ink)]">
                VELOX <span className="font-mono text-xs font-normal opacity-60">STUDIO</span>
              </h1>
              <span className="badge-pill badge-solid text-[10px] uppercase tracking-wider">
                Web UX v1.0
              </span>
            </div>
            <p className="text-xs text-[var(--color-mid-gray)]">
              Clinical blueprint media extraction suite
            </p>
          </div>
        </div>

        {/* System Badges & Actions */}
        <div className="flex items-center gap-3">
          {/* Status Badge */}
          {systemStatus ? (
            <div className="hidden items-center gap-2 rounded-[var(--radius-badges)] border border-[var(--color-hairline)] bg-[var(--color-paper)] px-3 py-1.5 text-xs text-[var(--color-ink)] md:flex">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-mono font-medium">yt-dlp v{systemStatus.ytdlpVersion}</span>
              <span className="opacity-30">|</span>
              <span className="flex items-center gap-1 font-mono text-[11px] text-[var(--color-mid-gray)]">
                {systemStatus.ffmpegAvailable ? (
                  <>
                    <CheckCircle className="h-3 w-3 text-emerald-500" /> FFmpeg Active
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-3 w-3 text-amber-500" /> FFmpeg Missing
                  </>
                )}
              </span>
            </div>
          ) : (
            <div className="h-7 w-32 animate-pulse rounded-full bg-[var(--color-hairline)]" />
          )}

          {/* Active Tasks Counter */}
          {activeDownloadsCount > 0 && (
            <div className="badge-pill bg-indigo-600 text-white font-mono animate-bounce">
              <Sparkles className="h-3 w-3" /> {activeDownloadsCount} Active
            </div>
          )}

          {/* Open Downloads Folder */}
          <button
            onClick={onOpenFolder}
            title="Open local downloads folder in explorer"
            className="btn-pill btn-ghost text-xs"
          >
            <FolderOpen className="h-4 w-4" />
            <span className="hidden sm:inline">Downloads Folder</span>
          </button>

          {/* Theme Toggle Button */}
          <button
            onClick={onToggleTheme}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
            className="btn-pill btn-outline h-9 w-9 p-0"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-slate-700" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
