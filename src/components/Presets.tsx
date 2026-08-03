import React from 'react';
import { Sparkles, Music, Video, Zap, Archive, Subtitles, Sliders } from 'lucide-react';
import { DownloadOptions } from '../types';

interface PresetsProps {
  options: DownloadOptions;
  setOptions: React.Dispatch<React.SetStateAction<DownloadOptions>>;
}

export const Presets: React.FC<PresetsProps> = ({ options, setOptions }) => {
  const presetList = [
    {
      id: 'best',
      label: 'Best Quality 4K/HD',
      desc: 'Max video res + best audio',
      icon: Sparkles,
      apply: (prev: DownloadOptions) => ({
        ...prev,
        preset: 'best',
        selectedFormatCode: 'bestvideo+bestaudio/best',
        extractAudio: false,
        container: 'mp4',
        embedThumbnail: true,
        embedMetadata: true,
      }),
    },
    {
      id: 'audio_mp3',
      label: 'Audio Only (MP3 320k)',
      desc: 'Extract MP3 audio file',
      icon: Music,
      apply: (prev: DownloadOptions) => ({
        ...prev,
        preset: 'audio_mp3',
        extractAudio: true,
        audioFormat: 'mp3',
        audioQuality: '0',
        embedThumbnail: true,
        embedMetadata: true,
      }),
    },
    {
      id: 'audio_flac',
      label: 'Audio Only (FLAC)',
      desc: 'Uncompressed audio FLAC',
      icon: Music,
      apply: (prev: DownloadOptions) => ({
        ...prev,
        preset: 'audio_flac',
        extractAudio: true,
        audioFormat: 'flac',
        audioQuality: '0',
        embedMetadata: true,
      }),
    },
    {
      id: 'fast_h264',
      label: 'Fast 1080p H.264',
      desc: 'Compatible MP4 format',
      icon: Zap,
      apply: (prev: DownloadOptions) => ({
        ...prev,
        preset: 'fast_h264',
        selectedFormatCode: 'bestvideo[height<=1080][ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best',
        extractAudio: false,
        container: 'mp4',
      }),
    },
    {
      id: 'archive',
      label: 'Archive Channel/Playlist',
      desc: 'Prevent duplicates with archive',
      icon: Archive,
      apply: (prev: DownloadOptions) => ({
        ...prev,
        preset: 'archive',
        downloadArchive: true,
        embedMetadata: true,
        embedThumbnail: true,
      }),
    },
    {
      id: 'subtitles',
      label: 'Video + Subtitles',
      desc: 'Embed english & auto-subs',
      icon: Subtitles,
      apply: (prev: DownloadOptions) => ({
        ...prev,
        preset: 'subtitles',
        embedSubtitles: true,
        subLanguages: 'en,es,auto',
        writeAutoSubs: true,
      }),
    },
    {
      id: 'custom',
      label: 'Custom Builder',
      desc: 'Full manual parameter control',
      icon: Sliders,
      apply: (prev: DownloadOptions) => ({
        ...prev,
        preset: 'custom',
      }),
    },
  ];

  return (
    <div className="card-surface p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-geist text-xs font-semibold uppercase tracking-wider text-[var(--color-mid-gray)]">
          Quick Preset Selector
        </h3>
        <span className="text-[11px] text-[var(--color-mid-gray)]">Select a preset to auto-configure flags</span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
        {presetList.map((p) => {
          const Icon = p.icon;
          const isActive = options.preset === p.id;

          return (
            <button
              key={p.id}
              onClick={() => setOptions(p.apply)}
              className={`flex flex-col items-start gap-1.5 rounded-[16px] p-3 text-left transition-all duration-200 ${
                isActive
                  ? 'bg-[var(--color-ink)] text-[var(--color-canvas)] shadow-md ring-1 ring-[var(--color-ink)]'
                  : 'bg-[var(--color-surface-alt)] text-[var(--color-ink)] hover:bg-[var(--color-hairline)]'
              }`}
            >
              <div className="flex items-center gap-1.5 font-semibold text-xs">
                <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-amber-400' : 'text-[var(--color-mid-gray)]'}`} />
                <span className="line-clamp-1">{p.label}</span>
              </div>
              <span className={`text-[10px] line-clamp-1 ${isActive ? 'opacity-70' : 'text-[var(--color-mid-gray)]'}`}>
                {p.desc}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
