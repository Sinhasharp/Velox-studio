import React from 'react';
import { DownloadOptions } from '../../types';
import { Image, Tag, Scissors, ShieldAlert, Film } from 'lucide-react';

interface PostProcTabProps {
  options: DownloadOptions;
  setOptions: React.Dispatch<React.SetStateAction<DownloadOptions>>;
}

export const PostProcTab: React.FC<PostProcTabProps> = ({ options, setOptions }) => {
  const sponsorCategories = [
    { id: 'sponsor', label: 'Sponsor Ads' },
    { id: 'intro', label: 'Intermission / Intro' },
    { id: 'outro', label: 'End Credits / Outro' },
    { id: 'selfpromo', label: 'Self Promotion' },
  ];

  const toggleSponsorCategory = (catId: string) => {
    setOptions((prev) => {
      const exists = prev.sponsorBlockRemove.includes(catId);
      const next = exists
        ? prev.sponsorBlockRemove.filter((c) => c !== catId)
        : [...prev.sponsorBlockRemove, catId];
      return { ...prev, sponsorBlockRemove: next };
    });
  };

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      {/* Metadata & Thumbnail */}
      <div className="flex flex-col gap-4 rounded-[18px] border border-[var(--color-hairline)] bg-[var(--color-surface-alt)] p-4">
        <div className="flex items-center gap-2 border-b border-[var(--color-hairline)] pb-3">
          <Tag className="h-4 w-4 text-purple-400" />
          <h4 className="font-geist text-xs font-semibold text-[var(--color-ink)]">
            Metadata & Cover Embedding
          </h4>
        </div>

        {/* Thumbnail */}
        <label className="flex items-center justify-between cursor-pointer">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-ink)]">
            <Image className="h-3.5 w-3.5 text-[var(--color-mid-gray)]" />
            <span>Embed Cover Thumbnail (--embed-thumbnail)</span>
          </div>
          <input
            type="checkbox"
            checked={options.embedThumbnail}
            onChange={(e) =>
              setOptions((prev) => ({
                ...prev,
                embedThumbnail: e.target.checked,
              }))
            }
            className="h-4 w-4 rounded accent-purple-500"
          />
        </label>

        {/* Metadata */}
        <label className="flex items-center justify-between cursor-pointer">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-ink)]">
            <Tag className="h-3.5 w-3.5 text-[var(--color-mid-gray)]" />
            <span>Embed Metadata / ID3 Tags (--embed-metadata)</span>
          </div>
          <input
            type="checkbox"
            checked={options.embedMetadata}
            onChange={(e) =>
              setOptions((prev) => ({
                ...prev,
                embedMetadata: e.target.checked,
              }))
            }
            className="h-4 w-4 rounded accent-purple-500"
          />
        </label>

        {/* Chapters */}
        <label className="flex items-center justify-between cursor-pointer">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-ink)]">
            <Scissors className="h-3.5 w-3.5 text-[var(--color-mid-gray)]" />
            <span>Embed Video Chapters (--embed-chapters)</span>
          </div>
          <input
            type="checkbox"
            checked={options.embedChapters}
            onChange={(e) =>
              setOptions((prev) => ({
                ...prev,
                embedChapters: e.target.checked,
              }))
            }
            className="h-4 w-4 rounded accent-purple-500"
          />
        </label>

        {/* Split Chapters */}
        <label className="flex items-center justify-between cursor-pointer">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-ink)]">
            <Scissors className="h-3.5 w-3.5 text-amber-400" />
            <span>Split Video by Chapters (--split-chapters)</span>
          </div>
          <input
            type="checkbox"
            checked={options.splitChapters}
            onChange={(e) =>
              setOptions((prev) => ({
                ...prev,
                splitChapters: e.target.checked,
              }))
            }
            className="h-4 w-4 rounded accent-amber-500"
          />
        </label>

        {/* Remux Video */}
        <div className="flex flex-col gap-1.5 pt-2">
          <label className="text-[11px] font-semibold text-[var(--color-mid-gray)] flex items-center gap-1">
            <Film className="h-3 w-3" /> FFmpeg Remux Video Container (--remux-video)
          </label>
          <select
            value={options.remuxVideo}
            onChange={(e) =>
              setOptions((prev) => ({
                ...prev,
                remuxVideo: e.target.value,
              }))
            }
            className="input-surface px-3 py-2 text-xs"
          >
            <option value="none">No remuxing (keep stream codec format)</option>
            <option value="mp4">remux to MP4 container</option>
            <option value="mkv">remux to MKV container</option>
            <option value="webm">remux to WEBM container</option>
          </select>
        </div>
      </div>

      {/* SponsorBlock Options */}
      <div className="flex flex-col gap-4 rounded-[18px] border border-[var(--color-hairline)] bg-[var(--color-surface-alt)] p-4">
        <div className="flex items-center gap-2 border-b border-[var(--color-hairline)] pb-3">
          <ShieldAlert className="h-4 w-4 text-amber-400" />
          <h4 className="font-geist text-xs font-semibold text-[var(--color-ink)]">
            SponsorBlock Integration (--sponsorblock-remove)
          </h4>
        </div>

        <p className="text-xs text-[var(--color-mid-gray)]">
          Automatically cut sponsor segments, intros, credit overlays, and self-promotions using crowdsourced SponsorBlock data.
        </p>

        <div className="flex flex-col gap-2">
          {sponsorCategories.map((cat) => {
            const isChecked = options.sponsorBlockRemove.includes(cat.id);
            return (
              <label
                key={cat.id}
                className={`flex items-center justify-between rounded-[12px] p-2.5 transition-colors cursor-pointer border ${
                  isChecked
                    ? 'border-amber-500/40 bg-amber-500/10 text-[var(--color-ink)]'
                    : 'border-[var(--color-hairline)] bg-[var(--color-paper)] text-[var(--color-mid-gray)]'
                }`}
              >
                <span className="text-xs font-medium">{cat.label}</span>
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleSponsorCategory(cat.id)}
                  className="h-4 w-4 rounded accent-amber-500"
                />
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
};
