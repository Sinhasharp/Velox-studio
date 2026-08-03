import React from 'react';
import { DownloadOptions } from '../../types';
import { FileText, Archive, Clock, Terminal, Folder, RotateCcw } from 'lucide-react';

interface AdvancedTrimTabProps {
  options: DownloadOptions;
  setOptions: React.Dispatch<React.SetStateAction<DownloadOptions>>;
  defaultDownloadsPath?: string;
}

export const AdvancedTrimTab: React.FC<AdvancedTrimTabProps> = ({
  options,
  setOptions,
  defaultDownloadsPath,
}) => {
  const templatePresets = [
    { label: 'Title [ID].ext', value: '%(title)s [%(id)s].%(ext)s' },
    { label: 'Uploader / Title.ext', value: '%(uploader)s/%(title)s.%(ext)s' },
    { label: '01 - Title.ext (Playlist)', value: '%(playlist_index)s - %(title)s.%(ext)s' },
    { label: 'Upload Date - Title.ext', value: '%(upload_date)s - %(title)s.%(ext)s' },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      {/* Output Naming, Destination Path & Trimming */}
      <div className="flex flex-col gap-4 rounded-[18px] border border-[var(--color-hairline)] bg-[var(--color-surface-alt)] p-4">
        <div className="flex items-center gap-2 border-b border-[var(--color-hairline)] pb-3">
          <FileText className="h-4 w-4 text-cyan-400" />
          <h4 className="font-geist text-xs font-semibold text-[var(--color-ink)]">
            Destination Path & Output Naming
          </h4>
        </div>

        {/* Adjustable Download Directory Path */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-semibold text-[var(--color-mid-gray)] flex items-center gap-1">
              <Folder className="h-3 w-3 text-amber-400" /> Custom Download Path
            </label>
            {options.downloadPath && options.downloadPath !== defaultDownloadsPath && (
              <button
                type="button"
                onClick={() =>
                  setOptions((prev) => ({
                    ...prev,
                    downloadPath: defaultDownloadsPath || '',
                  }))
                }
                className="flex items-center gap-1 text-[10px] text-[var(--color-mid-gray)] hover:text-[var(--color-ink)]"
              >
                <RotateCcw className="h-2.5 w-2.5" /> Reset Default
              </button>
            )}
          </div>
          <input
            type="text"
            value={options.downloadPath}
            onChange={(e) =>
              setOptions((prev) => ({
                ...prev,
                downloadPath: e.target.value,
              }))
            }
            placeholder={defaultDownloadsPath || 'S:\\YT-dlpUI\\downloads'}
            className="input-surface px-3 py-2 text-xs font-mono"
          />
          <span className="text-[10px] text-[var(--color-mid-gray)]">
            Specify local folder destination path (e.g. <code>C:\Users\Downloads</code> or <code>D:\Videos</code>)
          </span>
        </div>

        {/* Output Template */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-semibold text-[var(--color-mid-gray)]">Output Filename Template (-o)</label>
          <input
            type="text"
            value={options.outputTemplate}
            onChange={(e) =>
              setOptions((prev) => ({
                ...prev,
                outputTemplate: e.target.value,
              }))
            }
            className="input-surface px-3 py-2 text-xs font-mono"
          />
          <div className="flex flex-wrap gap-1.5">
            {templatePresets.map((t) => (
              <button
                key={t.label}
                type="button"
                onClick={() =>
                  setOptions((prev) => ({
                    ...prev,
                    outputTemplate: t.value,
                  }))
                }
                className="rounded bg-[var(--color-surface-input)] px-2 py-0.5 text-[10px] text-[var(--color-mid-gray)] hover:text-[var(--color-ink)]"
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Trim Section Timestamps */}
        <div className="flex flex-col gap-1.5 pt-2">
          <label className="text-[11px] font-semibold text-[var(--color-mid-gray)] flex items-center gap-1">
            <Clock className="h-3 w-3 text-amber-400" /> Trim Time Section (--download-sections)
          </label>
          <input
            type="text"
            value={options.trimSections}
            onChange={(e) =>
              setOptions((prev) => ({
                ...prev,
                trimSections: e.target.value,
              }))
            }
            placeholder='e.g. *00:01:30-00:04:15 or *00:00:30-inf'
            className="input-surface px-3 py-2 text-xs font-mono"
          />
          <span className="text-[10px] text-[var(--color-mid-gray)]">
            Syntax: <code>*start_time-end_time</code> (requires FFmpeg)
          </span>
        </div>

        {/* Download Archive */}
        <label className="flex items-center justify-between cursor-pointer pt-2">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-ink)]">
            <Archive className="h-3.5 w-3.5 text-indigo-400" />
            <span>Use Download Archive File (--download-archive)</span>
          </div>
          <input
            type="checkbox"
            checked={options.downloadArchive}
            onChange={(e) =>
              setOptions((prev) => ({
                ...prev,
                downloadArchive: e.target.checked,
              }))
            }
            className="h-4 w-4 rounded accent-indigo-500"
          />
        </label>
      </div>

      {/* Raw Custom Arguments Input */}
      <div className="flex flex-col gap-4 rounded-[18px] border border-[var(--color-hairline)] bg-[var(--color-surface-alt)] p-4">
        <div className="flex items-center gap-2 border-b border-[var(--color-hairline)] pb-3">
          <Terminal className="h-4 w-4 text-emerald-400" />
          <h4 className="font-geist text-xs font-semibold text-[var(--color-ink)]">
            Custom CLI Arguments & Flags
          </h4>
        </div>

        <p className="text-xs text-[var(--color-mid-gray)]">
          Type any custom yt-dlp flags here. They will be appended directly to the generated command line.
        </p>

        <textarea
          rows={5}
          value={options.customArgs}
          onChange={(e) =>
            setOptions((prev) => ({
              ...prev,
              customArgs: e.target.value,
            }))
          }
          placeholder="e.g. --concurrent-fragments 4 --no-mtime --write-description"
          className="input-surface p-3 font-mono text-xs focus:ring-1 focus:ring-[var(--color-ink)]"
        />

        <div className="flex flex-wrap gap-1.5">
          {['--concurrent-fragments 4', '--no-mtime', '--write-info-json', '--ignore-errors'].map((flag) => (
            <button
              key={flag}
              type="button"
              onClick={() =>
                setOptions((prev) => ({
                  ...prev,
                  customArgs: prev.customArgs ? `${prev.customArgs} ${flag}` : flag,
                }))
              }
              className="rounded bg-[var(--color-surface-input)] px-2 py-0.5 font-mono text-[10px] text-[var(--color-mid-gray)] hover:text-[var(--color-ink)]"
            >
              +{flag}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
