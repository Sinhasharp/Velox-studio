import React from 'react';
import { DownloadOptions } from '../../types';
import { Music, Subtitles, Volume2, Globe } from 'lucide-react';

interface AudioSubTabProps {
  options: DownloadOptions;
  setOptions: React.Dispatch<React.SetStateAction<DownloadOptions>>;
}

export const AudioSubTab: React.FC<AudioSubTabProps> = ({ options, setOptions }) => {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      {/* Audio Options Card */}
      <div className="flex flex-col gap-4 rounded-[18px] border border-[var(--color-hairline)] bg-[var(--color-surface-alt)] p-4">
        <div className="flex items-center gap-2 border-b border-[var(--color-hairline)] pb-3">
          <Music className="h-4 w-4 text-indigo-400" />
          <h4 className="font-geist text-xs font-semibold text-[var(--color-ink)]">
            Audio Extraction Options (-x)
          </h4>
        </div>

        {/* Extract Audio Switch */}
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-xs font-medium text-[var(--color-ink)]">Extract Audio Only</span>
          <input
            type="checkbox"
            checked={options.extractAudio}
            onChange={(e) =>
              setOptions((prev) => ({
                ...prev,
                extractAudio: e.target.checked,
              }))
            }
            className="h-4 w-4 rounded accent-indigo-500"
          />
        </label>

        {/* Audio Format */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-semibold text-[var(--color-mid-gray)]">Audio Format (--audio-format)</label>
          <select
            value={options.audioFormat}
            disabled={!options.extractAudio}
            onChange={(e) =>
              setOptions((prev) => ({
                ...prev,
                audioFormat: e.target.value,
              }))
            }
            className="input-surface px-3 py-2 text-xs disabled:opacity-40"
          >
            <option value="mp3">MP3 (High compatibility, 320kbps)</option>
            <option value="flac">FLAC (Lossless uncompressed)</option>
            <option value="m4a">M4A (AAC format)</option>
            <option value="wav">WAV (Raw PCM audio)</option>
            <option value="opus">OPUS (Modern web codec)</option>
            <option value="aac">AAC</option>
          </select>
        </div>

        {/* Audio Quality Slider */}
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between text-[11px] font-semibold text-[var(--color-mid-gray)]">
            <span>Audio Quality (--audio-quality)</span>
            <span className="font-mono">{options.audioQuality} ({options.audioQuality === '0' ? 'Best VBR/320k' : 'Standard'})</span>
          </div>
          <input
            type="range"
            min="0"
            max="9"
            step="1"
            value={options.audioQuality}
            disabled={!options.extractAudio}
            onChange={(e) =>
              setOptions((prev) => ({
                ...prev,
                audioQuality: e.target.value,
              }))
            }
            className="accent-indigo-500 disabled:opacity-40"
          />
          <span className="text-[10px] text-[var(--color-mid-gray)]">
            0 = Best audio quality/bitrate, 9 = Lowest file size.
          </span>
        </div>
      </div>

      {/* Subtitles Options Card */}
      <div className="flex flex-col gap-4 rounded-[18px] border border-[var(--color-hairline)] bg-[var(--color-surface-alt)] p-4">
        <div className="flex items-center gap-2 border-b border-[var(--color-hairline)] pb-3">
          <Subtitles className="h-4 w-4 text-emerald-400" />
          <h4 className="font-geist text-xs font-semibold text-[var(--color-ink)]">
            Subtitle Options (--embed-subs)
          </h4>
        </div>

        {/* Embed Subtitles Toggle */}
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-xs font-medium text-[var(--color-ink)]">Embed Subtitles into Video</span>
          <input
            type="checkbox"
            checked={options.embedSubtitles}
            onChange={(e) =>
              setOptions((prev) => ({
                ...prev,
                embedSubtitles: e.target.checked,
              }))
            }
            className="h-4 w-4 rounded accent-emerald-500"
          />
        </label>

        {/* Auto Subtitles Toggle */}
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-xs font-medium text-[var(--color-ink)]">Include Auto-Generated Subtitles</span>
          <input
            type="checkbox"
            checked={options.writeAutoSubs}
            onChange={(e) =>
              setOptions((prev) => ({
                ...prev,
                writeAutoSubs: e.target.checked,
              }))
            }
            className="h-4 w-4 rounded accent-emerald-500"
          />
        </label>

        {/* Subtitle Languages */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-semibold text-[var(--color-mid-gray)] flex items-center gap-1">
            <Globe className="h-3 w-3" /> Subtitle Languages (--sub-langs)
          </label>
          <input
            type="text"
            value={options.subLanguages}
            onChange={(e) =>
              setOptions((prev) => ({
                ...prev,
                subLanguages: e.target.value,
              }))
            }
            placeholder="e.g. en,es,fr or all"
            className="input-surface px-3 py-2 text-xs font-mono"
          />
          <div className="flex gap-1.5">
            {['en', 'es', 'fr', 'de', 'all'].map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() =>
                  setOptions((prev) => ({
                    ...prev,
                    subLanguages: lang,
                  }))
                }
                className="rounded bg-[var(--color-surface-input)] px-2 py-0.5 text-[10px] text-[var(--color-mid-gray)] hover:text-[var(--color-ink)]"
              >
                +{lang}
              </button>
            ))}
          </div>
        </div>

        {/* Subtitle Format */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-semibold text-[var(--color-mid-gray)]">Subtitle File Format</label>
          <select
            value={options.subFormat}
            onChange={(e) =>
              setOptions((prev) => ({
                ...prev,
                subFormat: e.target.value,
              }))
            }
            className="input-surface px-3 py-2 text-xs"
          >
            <option value="best">Best Default</option>
            <option value="srt">SRT (SubRip - Standard)</option>
            <option value="vtt">VTT (WebVTT - Modern)</option>
            <option value="ass">ASS (Advanced SubStation Alpha)</option>
          </select>
        </div>
      </div>
    </div>
  );
};
