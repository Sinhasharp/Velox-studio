import React, { useState, useEffect } from 'react';
import { DownloadOptions } from '../types';
import { Terminal, Copy, Check, Play, ChevronUp, ChevronDown, Eye, EyeOff } from 'lucide-react';

interface CliPreviewProps {
  options: DownloadOptions;
  url: string;
  onStartDownload: () => void;
  isDownloading: boolean;
}

export const buildCliArgs = (options: DownloadOptions): string => {
  const args: string[] = ['--js-runtimes node'];

  // Format selection
  if (options.selectedFormatCode) {
    args.push(`-f "${options.selectedFormatCode}"`);
  }

  if (options.container && options.container !== 'auto') {
    args.push(`--merge-output-format ${options.container}`);
  }

  // Audio Extraction
  if (options.extractAudio) {
    args.push('-x');
    args.push(`--audio-format ${options.audioFormat}`);
    args.push(`--audio-quality ${options.audioQuality}`);
  }

  // Subtitles
  if (options.embedSubtitles || options.writeAutoSubs) {
    if (options.embedSubtitles) {
      args.push('--embed-subs');
    }
    if (options.writeAutoSubs) {
      args.push('--write-auto-subs');
    }
    if (options.subLanguages) {
      args.push(`--sub-langs "${options.subLanguages}"`);
    }
    if (options.subFormat && options.subFormat !== 'best') {
      args.push(`--sub-format ${options.subFormat}`);
    }
  }

  // Post processing & Metadata
  if (options.embedThumbnail) {
    args.push('--embed-thumbnail');
  }
  if (options.embedMetadata) {
    args.push('--embed-metadata');
  }
  if (options.embedChapters) {
    args.push('--embed-chapters');
  }
  if (options.splitChapters) {
    args.push('--split-chapters');
  }
  if (options.remuxVideo && options.remuxVideo !== 'none') {
    args.push(`--remux-video ${options.remuxVideo}`);
  }

  // SponsorBlock
  if (options.sponsorBlockRemove && options.sponsorBlockRemove.length > 0) {
    args.push(`--sponsorblock-remove ${options.sponsorBlockRemove.join(',')}`);
  }

  // Network & Auth
  if (options.browserCookies && options.browserCookies !== 'none') {
    args.push(`--cookies-from-browser ${options.browserCookies}`);
  }
  if (options.proxy) {
    args.push(`--proxy "${options.proxy}"`);
  }
  if (options.limitRate) {
    args.push(`--limit-rate ${options.limitRate}`);
  }
  if (options.geoBypass) {
    args.push('--geo-bypass');
  }

  // Output & Advanced
  if (options.outputTemplate) {
    args.push(`-o "${options.outputTemplate}"`);
  }
  if (options.downloadArchive) {
    args.push('--download-archive archive.txt');
  }
  if (options.trimSections) {
    args.push(`--download-sections "${options.trimSections}"`);
  }
  if (options.customArgs) {
    args.push(options.customArgs);
  }

  return args.join(' ');
};

export const CliPreview: React.FC<CliPreviewProps> = ({
  options,
  url,
  onStartDownload,
  isDownloading,
}) => {
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false); // Collapsed by default (auto-hide)
  const [isHovered, setIsHovered] = useState(false);

  const cliArgs = buildCliArgs(options);
  const targetUrl = url.trim() || 'https://www.youtube.com/watch?v=...';
  const fullCommand = `yt-dlp ${cliArgs} "${targetUrl}"`;

  const handleCopy = () => {
    navigator.clipboard.writeText(fullCommand);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="fixed bottom-4 left-0 right-0 z-40 mx-auto max-w-[1280px] px-4 transition-all duration-300 pointer-events-auto"
    >
      <div
        className={`card-surface p-4 shadow-2xl border-indigo-500/30 bg-[var(--color-paper)]/95 backdrop-blur-md transition-all duration-300 ${
          isExpanded || isHovered
            ? 'opacity-100 translate-y-0'
            : 'opacity-85 translate-y-2 hover:opacity-100 hover:translate-y-0'
        }`}
      >
        <div className="flex flex-col gap-3">
          {/* Bar Control Header */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center gap-2 font-geist text-xs font-semibold text-[var(--color-ink)] hover:text-indigo-400 transition-colors"
            >
              <Terminal className="h-4 w-4 text-emerald-400" />
              <span>Real-Time YT-DLP CLI Command Generator</span>
              <span className="badge-pill badge-solid text-[10px] font-mono">
                {isExpanded ? 'Expanded' : 'Auto-Hidden'}
              </span>
              {isExpanded ? (
                <ChevronDown className="h-3.5 w-3.5 text-[var(--color-mid-gray)]" />
              ) : (
                <ChevronUp className="h-3.5 w-3.5 text-[var(--color-mid-gray)]" />
              )}
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="btn-pill btn-ghost h-7 px-2.5 text-[11px] font-mono"
                title="Copy generated CLI command"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-400" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" /> Copy CLI
                  </>
                )}
              </button>

              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="btn-pill btn-outline h-7 px-2 text-[11px]"
                title={isExpanded ? 'Minimize CLI Preview' : 'Expand CLI Preview'}
              >
                {isExpanded ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
              </button>

              <button
                onClick={onStartDownload}
                disabled={isDownloading || !url.trim()}
                className="btn-pill btn-primary text-xs px-5 h-8 font-bold shadow-md disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5 fill-current text-amber-400" />
                <span>{isDownloading ? 'Downloading...' : 'Start Download'}</span>
              </button>
            </div>
          </div>

          {/* Collapsible Command String Panel */}
          {isExpanded && (
            <div className="mt-1 animate-fadeIn">
              <div className="rounded-[12px] bg-[#09090b] p-3 border border-[var(--color-hairline)] font-mono text-xs text-emerald-400 overflow-x-auto whitespace-nowrap scrollbar-thin">
                <span className="text-purple-400 font-bold">yt-dlp </span>
                <span>{cliArgs} </span>
                <span className="text-amber-300">"{targetUrl}"</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
