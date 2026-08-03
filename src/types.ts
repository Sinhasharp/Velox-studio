export interface StreamFormat {
  format_id: string;
  ext: string;
  resolution: string;
  height: number | null;
  fps: number | null;
  vcodec: string;
  acodec: string;
  filesize: number | null;
  tbr: number | null;
  note: string;
  isAudioOnly: boolean;
  isVideoOnly: boolean;
  isCombined: boolean;
}

export interface VideoMetadata {
  id: string;
  title: string;
  uploader: string;
  uploader_url: string;
  duration: number;
  view_count: number;
  thumbnail: string;
  description: string;
  webpage_url: string;
  formats: StreamFormat[];
  subtitles: string[];
  automatic_captions: string[];
  is_playlist: boolean;
  playlist_count: number | null;
}

export interface DownloadOptions {
  // Format
  preset: string; // 'best' | 'audio_mp3' | 'audio_flac' | 'fast_h264' | 'custom'
  selectedFormatCode: string; // e.g. 'bestvideo+bestaudio/best'
  container: string; // 'mp4' | 'mkv' | 'webm' | 'auto'

  // Audio & Subtitles
  extractAudio: boolean;
  audioFormat: string; // 'mp3' | 'm4a' | 'flac' | 'wav' | 'opus' | 'aac'
  audioQuality: string; // '0' (best) to '9'
  embedSubtitles: boolean;
  writeAutoSubs: boolean;
  subLanguages: string; // 'en,es,fr' or 'all'
  subFormat: string; // 'srt' | 'vtt' | 'best'

  // Post-Processing
  embedThumbnail: boolean;
  embedMetadata: boolean;
  embedChapters: boolean;
  splitChapters: boolean;
  sponsorBlockRemove: string[]; // ['sponsor', 'intro', 'outro', 'selfpromo']
  remuxVideo: string; // 'mp4' | 'mkv' | 'webm' | 'none'

  // Network & Auth
  browserCookies: string; // 'none' | 'chrome' | 'firefox' | 'edge' | 'brave'
  proxy: string;
  limitRate: string; // e.g. '5M' or ''
  geoBypass: boolean;
  userAgent: string;

  // Advanced & Trim
  downloadPath: string;
  outputTemplate: string; // '%(title)s [%(id)s].%(ext)s'
  downloadArchive: boolean;
  trimSections: string; // '*00:01:00-00:03:30' or ''
  customArgs: string; // raw flags
}

export interface DownloadItem {
  id: string;
  url: string;
  title: string;
  thumbnail?: string;
  status: 'queued' | 'downloading' | 'completed' | 'error' | 'cancelled';
  percent: number;
  speed: string;
  eta: string;
  totalBytes: string;
  filename: string;
  logs: string[];
  error?: string;
  startedAt: string;
}

export interface DownloadedFile {
  name: string;
  size: number;
  mtime: string;
  isVideo: boolean;
  isAudio: boolean;
  url: string;
  path: string;
}

export interface SystemStatus {
  ytdlpVersion: string;
  ffmpegAvailable: boolean;
  ffmpegVersion: string;
  downloadsPath: string;
  platform: string;
}
