import React, { useState } from 'react';
import { DownloadOptions, VideoMetadata, StreamFormat } from '../../types';
import { Code, Check, SlidersHorizontal } from 'lucide-react';

interface FormatTabProps {
  options: DownloadOptions;
  setOptions: React.Dispatch<React.SetStateAction<DownloadOptions>>;
  metadata: VideoMetadata | null;
}

export const FormatTab: React.FC<FormatTabProps> = ({ options, setOptions, metadata }) => {
  const [filterType, setFilterType] = useState<'all' | 'combined' | 'video' | 'audio'>('all');

  const resolutionPresets = [
    { label: 'Best Available', value: 'bestvideo+bestaudio/best' },
    { label: '4K (2160p)', value: 'bestvideo[height<=2160]+bestaudio/best' },
    { label: '2K (1440p)', value: 'bestvideo[height<=1440]+bestaudio/best' },
    { label: 'Full HD (1080p)', value: 'bestvideo[height<=1080]+bestaudio/best' },
    { label: 'HD (720p)', value: 'bestvideo[height<=720]+bestaudio/best' },
    { label: 'SD (480p)', value: 'bestvideo[height<=480]+bestaudio/best' },
  ];

  const filteredFormats = (metadata?.formats || []).filter((f) => {
    if (filterType === 'combined') return f.isCombined;
    if (filterType === 'video') return f.isVideoOnly;
    if (filterType === 'audio') return f.isAudioOnly;
    return true;
  });

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return 'N/A';
    if (bytes >= 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Format Selection Header */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Custom Format Code */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold text-[var(--color-ink)] flex items-center gap-1.5">
            <Code className="h-3.5 w-3.5 text-[var(--color-mid-gray)]" />
            Format Selector Code (-f)
          </label>
          <input
            type="text"
            value={options.selectedFormatCode}
            onChange={(e) =>
              setOptions((prev) => ({
                ...prev,
                selectedFormatCode: e.target.value,
                preset: 'custom',
              }))
            }
            placeholder="e.g. bestvideo+bestaudio/best"
            className="input-surface px-3.5 py-2 font-mono text-xs"
          />
          <span className="text-[11px] text-[var(--color-mid-gray)]">
            yt-dlp format expression (e.g., <code>137+140</code> or <code>bestvideo[ext=mp4]+bestaudio</code>)
          </span>
        </div>

        {/* Video Container Choice */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold text-[var(--color-ink)] flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--color-mid-gray)]" />
            Output Video Container
          </label>
          <select
            value={options.container}
            onChange={(e) =>
              setOptions((prev) => ({
                ...prev,
                container: e.target.value,
              }))
            }
            className="input-surface px-3.5 py-2 text-xs"
          >
            <option value="mp4">MP4 (Recommended for compatibility)</option>
            <option value="mkv">MKV (Supports multiple sub & audio tracks)</option>
            <option value="webm">WEBM (Native web container)</option>
            <option value="auto">Auto / Source Default</option>
          </select>
          <span className="text-[11px] text-[var(--color-mid-gray)]">
            Forces merged video/audio stream into specified container.
          </span>
        </div>
      </div>

      {/* Resolution Shortcuts */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-[var(--color-ink)]">Quick Resolution Limits</label>
        <div className="flex flex-wrap gap-2">
          {resolutionPresets.map((r) => {
            const isSelected = options.selectedFormatCode === r.value;
            return (
              <button
                key={r.label}
                onClick={() =>
                  setOptions((prev) => ({
                    ...prev,
                    selectedFormatCode: r.value,
                  }))
                }
                className={`btn-pill text-xs h-8 px-3 ${
                  isSelected ? 'btn-primary' : 'btn-ghost'
                }`}
              >
                {isSelected && <Check className="h-3 w-3 text-amber-400" />}
                {r.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Detailed Formats Table if Metadata is Available */}
      {metadata && (
        <div className="flex flex-col gap-3 border-t border-[var(--color-hairline)] pt-5">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-mid-gray)]">
              Available Video & Audio Streams ({metadata.formats.length} streams found)
            </h4>

            {/* Filter buttons */}
            <div className="flex gap-1 text-[11px]">
              {(['all', 'combined', 'video', 'audio'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setFilterType(t)}
                  className={`rounded-full px-2.5 py-0.5 capitalize transition-colors ${
                    filterType === t
                      ? 'bg-[var(--color-ink)] text-[var(--color-canvas)]'
                      : 'bg-[var(--color-surface-input)] text-[var(--color-mid-gray)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-60 overflow-y-auto rounded-[12px] border border-[var(--color-hairline)] bg-[var(--color-paper)]">
            <table className="w-full text-left font-mono text-[11px]">
              <thead className="sticky top-0 bg-[var(--color-surface-alt)] text-[var(--color-mid-gray)] border-b border-[var(--color-hairline)]">
                <tr>
                  <th className="p-2.5 font-medium">Format ID</th>
                  <th className="p-2.5 font-medium">Ext</th>
                  <th className="p-2.5 font-medium">Resolution</th>
                  <th className="p-2.5 font-medium">FPS</th>
                  <th className="p-2.5 font-medium">Video Codec</th>
                  <th className="p-2.5 font-medium">Audio Codec</th>
                  <th className="p-2.5 font-medium">Est. Size</th>
                  <th className="p-2.5 font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-hairline)]">
                {filteredFormats.map((f) => {
                  const isSelected = options.selectedFormatCode === f.format_id;
                  return (
                    <tr
                      key={f.format_id}
                      className={`hover:bg-[var(--color-surface-input)] ${
                        isSelected ? 'bg-indigo-500/10 font-bold' : ''
                      }`}
                    >
                      <td className="p-2.5 text-[var(--color-ink)] font-semibold">{f.format_id}</td>
                      <td className="p-2.5 uppercase">{f.ext}</td>
                      <td className="p-2.5">{f.resolution}</td>
                      <td className="p-2.5">{f.fps ? `${f.fps}fps` : '-'}</td>
                      <td className="p-2.5 truncate max-w-[100px]" title={f.vcodec}>{f.vcodec}</td>
                      <td className="p-2.5 truncate max-w-[100px]" title={f.acodec}>{f.acodec}</td>
                      <td className="p-2.5">{formatFileSize(f.filesize)}</td>
                      <td className="p-2.5">
                        <button
                          onClick={() =>
                            setOptions((prev) => ({
                              ...prev,
                              selectedFormatCode: f.format_id,
                            }))
                          }
                          className="rounded bg-[var(--color-surface-input)] px-2 py-0.5 text-[10px] hover:bg-[var(--color-ink)] hover:text-[var(--color-canvas)]"
                        >
                          Select
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
