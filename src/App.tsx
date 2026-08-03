import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { UrlInspector } from './components/UrlInspector';
import { Presets } from './components/Presets';
import { DownloadOptionsTabs } from './components/DownloadOptionsTabs';
import { CliPreview, buildCliArgs } from './components/CliPreview';
import { DownloadQueue } from './components/DownloadQueue';
import { DownloadGallery } from './components/DownloadGallery';
import { LogViewerModal } from './components/LogViewerModal';
import { SystemStatus, VideoMetadata, DownloadOptions, DownloadItem, DownloadedFile } from './types';

const defaultOptions: DownloadOptions = {
  preset: 'best',
  selectedFormatCode: 'bestvideo+bestaudio/best',
  container: 'mp4',
  extractAudio: false,
  audioFormat: 'mp3',
  audioQuality: '0',
  embedSubtitles: false,
  writeAutoSubs: false,
  subLanguages: '',
  subFormat: 'best',
  embedThumbnail: true,
  embedMetadata: true,
  embedChapters: true,
  splitChapters: false,
  sponsorBlockRemove: [],
  remuxVideo: 'none',
  browserCookies: 'none',
  proxy: '',
  limitRate: '',
  geoBypass: false,
  userAgent: '',
  downloadPath: '',
  outputTemplate: '%(title)s [%(id)s].%(ext)s',
  downloadArchive: false,
  trimSections: '',
  customArgs: '',
};

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
  const [url, setUrl] = useState('');
  const [mode, setMode] = useState<'single' | 'batch'>('single');
  const [batchUrls, setBatchUrls] = useState('');
  const [loading, setLoading] = useState(false);
  const [metadata, setMetadata] = useState<VideoMetadata | null>(null);
  const [options, setOptions] = useState<DownloadOptions>(defaultOptions);
  const [queue, setQueue] = useState<DownloadItem[]>([]);
  const [galleryFiles, setGalleryFiles] = useState<DownloadedFile[]>([]);
  const [activeLogItem, setActiveLogItem] = useState<DownloadItem | null>(null);

  const wsRef = useRef<WebSocket | null>(null);

  // Initialize theme class
  useEffect(() => {
    document.documentElement.className = theme === 'light' ? 'theme-light' : '';
  }, [theme]);

  // Fetch System Status & Gallery on load
  useEffect(() => {
    fetchSystemStatus();
    initWebSocket();

    return () => {
      wsRef.current?.close();
    };
  }, []);

  useEffect(() => {
    fetchGallery();
  }, [options.downloadPath]);

  const fetchSystemStatus = async () => {
    try {
      const res = await fetch('/api/system');
      const data = await res.json();
      if (data.success) {
        setSystemStatus(data);
        setOptions((prev) => ({
          ...prev,
          downloadPath: prev.downloadPath || data.downloadsPath,
        }));
      }
    } catch (e) {
      console.error('Failed to fetch system status:', e);
    }
  };

  const fetchGallery = async () => {
    try {
      const targetFolder = options.downloadPath || systemStatus?.downloadsPath || '';
      const query = targetFolder ? `?folder=${encodeURIComponent(targetFolder)}` : '';
      const res = await fetch(`/api/downloads${query}`);
      const data = await res.json();
      if (data.success) {
        setGalleryFiles(data.files);
      }
    } catch (e) {
      console.error('Failed to fetch gallery files:', e);
    }
  };

  const handleOpenFolder = async () => {
    try {
      const targetFolder = options.downloadPath || systemStatus?.downloadsPath || '';
      await fetch('/api/open-folder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder: targetFolder }),
      });
    } catch (e) {
      console.error('Failed to open folder:', e);
    }
  };

  const initWebSocket = () => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log('[WS Connected to YT-DLP Backend]');
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        const { type, downloadId, percent, speed, eta, totalBytes, filename, text, error } = msg;

        setQueue((prevQueue) =>
          prevQueue.map((item) => {
            if (item.id !== downloadId) return item;

            const updatedLogs = text ? [...item.logs, text] : item.logs;

            if (type === 'progress') {
              return {
                ...item,
                percent: percent ?? item.percent,
                speed: speed || item.speed,
                eta: eta || item.eta,
                totalBytes: totalBytes || item.totalBytes,
                filename: filename || item.filename,
                logs: updatedLogs,
              };
            } else if (type === 'log') {
              return {
                ...item,
                logs: updatedLogs,
              };
            } else if (type === 'complete') {
              fetchGallery(); // refresh gallery on complete
              return {
                ...item,
                status: 'completed',
                percent: 100,
                logs: updatedLogs,
              };
            } else if (type === 'error') {
              return {
                ...item,
                status: 'error',
                error: error || 'Failed',
                logs: updatedLogs,
              };
            } else if (type === 'cancelled') {
              return {
                ...item,
                status: 'cancelled',
                logs: updatedLogs,
              };
            }
            return item;
          })
        );
      } catch (e) {
        console.error('WS Parse Error', e);
      }
    };

    ws.onclose = () => {
      console.log('[WS Disconnected - Reconnecting in 3s...]');
      setTimeout(initWebSocket, 3000);
    };

    wsRef.current = ws;
  };

  // Inspect URL metadata
  const handleInspect = async (inputUrl: string) => {
    setLoading(true);
    setMetadata(null);
    try {
      const res = await fetch('/api/inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: inputUrl }),
      });
      const data = await res.json();
      if (data.success) {
        setMetadata(data.metadata);
      } else {
        alert(`Metadata inspection error: ${data.error}`);
      }
    } catch (e: any) {
      alert(`Network error inspecting URL: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Trigger Download Execution
  const handleStartDownload = () => {
    const urlsToProcess =
      mode === 'single'
        ? [url.trim()]
        : batchUrls
            .split('\n')
            .map((u) => u.trim())
            .filter(Boolean);

    if (urlsToProcess.length === 0) return;

    const cliArgs = buildCliArgs(options);

    urlsToProcess.forEach((targetUrl) => {
      const downloadId = 'dl_' + Math.random().toString(36).substring(2, 9);
      const title = metadata?.webpage_url === targetUrl ? metadata.title : targetUrl;

      const newItem: DownloadItem = {
        id: downloadId,
        url: targetUrl,
        title,
        status: 'downloading',
        percent: 0,
        speed: '',
        eta: '',
        totalBytes: '',
        filename: '',
        logs: [],
        startedAt: new Date().toLocaleTimeString(),
      };

      setQueue((prev) => [newItem, ...prev]);

      // Send to WebSocket
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: 'start_download',
            downloadId,
            payload: {
              url: targetUrl,
              cliArgs,
              downloadPath: options.downloadPath || systemStatus?.downloadsPath,
            },
          })
        );
      }
    });
  };

  const handleCancelDownload = (downloadId: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: 'cancel_download',
          downloadId,
        })
      );
    }
  };

  const activeDownloadsCount = queue.filter((i) => i.status === 'downloading').length;

  return (
    <div className="min-h-screen bg-[var(--color-canvas)] text-[var(--color-ink)] transition-colors duration-200 pb-28">
      {/* Header Bar */}
      <Header
        systemStatus={systemStatus}
        theme={theme}
        onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        onOpenFolder={handleOpenFolder}
        activeDownloadsCount={activeDownloadsCount}
      />

      {/* Main Container */}
      <main className="mx-auto max-w-[1280px] px-4 py-8 flex flex-col gap-6">
        {/* URL Inspector & Search Section */}
        <UrlInspector
          url={url}
          setUrl={setUrl}
          onInspect={handleInspect}
          loading={loading}
          metadata={metadata}
          mode={mode}
          setMode={setMode}
          batchUrls={batchUrls}
          setBatchUrls={setBatchUrls}
        />

        {/* Quick Presets Bar */}
        <Presets options={options} setOptions={setOptions} />

        {/* Download Option Tabs Engine */}
        <DownloadOptionsTabs
          options={options}
          setOptions={setOptions}
          metadata={metadata}
          defaultDownloadsPath={systemStatus?.downloadsPath}
        />

        {/* Download Queue if active items exist */}
        <DownloadQueue
          queue={queue}
          onCancel={handleCancelDownload}
          onOpenLogs={(item) => setActiveLogItem(item)}
        />

        {/* Downloaded Files Gallery */}
        <DownloadGallery
          files={galleryFiles}
          onRefresh={fetchGallery}
          onOpenFolder={handleOpenFolder}
        />
      </main>

      {/* Sticky Bottom Real-Time CLI Command Generator Bar */}
      <CliPreview
        options={options}
        url={url}
        onStartDownload={handleStartDownload}
        isDownloading={loading}
      />

      {/* Log Modal Window */}
      {activeLogItem && (
        <LogViewerModal
          item={activeLogItem}
          onClose={() => setActiveLogItem(null)}
        />
      )}
    </div>
  );
}
