import React, { useState } from 'react';
import { DownloadOptions, VideoMetadata } from '../types';
import { FormatTab } from './Tabs/FormatTab';
import { AudioSubTab } from './Tabs/AudioSubTab';
import { PostProcTab } from './Tabs/PostProcTab';
import { NetworkAuthTab } from './Tabs/NetworkAuthTab';
import { AdvancedTrimTab } from './Tabs/AdvancedTrimTab';
import { Film, Music, Tag, Shield, Terminal } from 'lucide-react';

interface DownloadOptionsTabsProps {
  options: DownloadOptions;
  setOptions: React.Dispatch<React.SetStateAction<DownloadOptions>>;
  metadata: VideoMetadata | null;
  defaultDownloadsPath?: string;
}

export const DownloadOptionsTabs: React.FC<DownloadOptionsTabsProps> = ({
  options,
  setOptions,
  metadata,
  defaultDownloadsPath,
}) => {
  const [activeTab, setActiveTab] = useState<'format' | 'audio' | 'postproc' | 'network' | 'advanced'>('format');

  const tabs = [
    { id: 'format', label: 'Format & Quality', icon: Film },
    { id: 'audio', label: 'Audio & Subtitles', icon: Music },
    { id: 'postproc', label: 'Post-Processing', icon: Tag },
    { id: 'network', label: 'Network & Cookies', icon: Shield },
    { id: 'advanced', label: 'Advanced & Path', icon: Terminal },
  ];

  return (
    <div className="card-surface p-6">
      {/* Tabs Navigation Header */}
      <div className="mb-6 flex overflow-x-auto border-b border-[var(--color-hairline)] pb-3 scrollbar-none gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`btn-pill text-xs px-4 h-9 whitespace-nowrap transition-all ${
                isActive
                  ? 'btn-primary shadow-sm font-semibold'
                  : 'btn-ghost text-[var(--color-mid-gray)] hover:text-[var(--color-ink)]'
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-amber-400' : ''}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Tab Content */}
      <div className="transition-all duration-200">
        {activeTab === 'format' && (
          <FormatTab options={options} setOptions={setOptions} metadata={metadata} />
        )}
        {activeTab === 'audio' && (
          <AudioSubTab options={options} setOptions={setOptions} />
        )}
        {activeTab === 'postproc' && (
          <PostProcTab options={options} setOptions={setOptions} />
        )}
        {activeTab === 'network' && (
          <NetworkAuthTab options={options} setOptions={setOptions} />
        )}
        {activeTab === 'advanced' && (
          <AdvancedTrimTab
            options={options}
            setOptions={setOptions}
            defaultDownloadsPath={defaultDownloadsPath}
          />
        )}
      </div>
    </div>
  );
};
