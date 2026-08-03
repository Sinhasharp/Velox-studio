import express from 'express';
import cors from 'cors';
import { WebSocketServer } from 'ws';
import { spawn, exec } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.join(__dirname, '..');
const DOWNLOADS_DIR = path.join(ROOT_DIR, 'downloads');

if (!fs.existsSync(DOWNLOADS_DIR)) {
  fs.mkdirSync(DOWNLOADS_DIR, { recursive: true });
}

const app = express();
app.use(cors());
app.use(express.json());
app.use('/downloads', express.static(DOWNLOADS_DIR));

const DIST_DIR = path.join(ROOT_DIR, 'dist');
console.log('[Server] DIST_DIR:', DIST_DIR, '| exists:', fs.existsSync(DIST_DIR));
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
}

// Track active processes
const activeDownloads = new Map();

// Helper: Run command asynchronously
function runCommand(command, args = []) {
  return new Promise((resolve, reject) => {
    const proc = spawn(command, args, { shell: true });
    let stdout = '';
    let stderr = '';

    proc.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    proc.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    proc.on('close', (code) => {
      if (code === 0) {
        resolve(stdout);
      } else {
        reject(new Error(stderr || `Process exited with code ${code}`));
      }
    });

    proc.on('error', (err) => reject(err));
  });
}

// API: System Status
app.get('/api/system', async (req, res) => {
  try {
    const ytdlpVersion = (await runCommand('yt-dlp', ['--version'])).trim();
    let ffmpegAvailable = false;
    let ffmpegVersion = 'Not Installed';
    try {
      const ffmpegOut = await runCommand('ffmpeg', ['-version']);
      ffmpegAvailable = true;
      ffmpegVersion = ffmpegOut.split('\n')[0];
    } catch (e) {
      ffmpegAvailable = false;
    }

    res.json({
      success: true,
      ytdlpVersion,
      ffmpegAvailable,
      ffmpegVersion,
      downloadsPath: DOWNLOADS_DIR,
      platform: process.platform,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// API: Inspect Video / Playlist Metadata
app.post('/api/inspect', async (req, res) => {
  const { url } = req.body;
  if (!url) {
    return res.status(400).json({ success: false, error: 'URL is required' });
  }

  try {
    // Run yt-dlp -j for single video or flat-playlist info
    const rawJson = await runCommand('yt-dlp', [
      '--dump-single-json',
      '--no-warnings',
      '--no-playlist',
      `"${url}"`
    ]);

    const data = JSON.parse(rawJson);

    // Format streams array cleanly
    const formats = (data.formats || []).map(f => {
      const vcodec = f.vcodec && f.vcodec !== 'none' ? f.vcodec : null;
      const acodec = f.acodec && f.acodec !== 'none' ? f.acodec : null;
      const height = f.height || (f.resolution ? parseInt(f.resolution.split('x')[1]) : null);
      const fps = f.fps || null;
      const ext = f.ext || '';
      const filesize = f.filesize || f.filesize_approx || null;
      const tbr = f.tbr ? Math.round(f.tbr) : null;
      const note = f.format_note || f.format || '';

      return {
        format_id: f.format_id,
        ext,
        resolution: f.resolution || (height ? `${f.width || '?'}x${height}` : 'audio only'),
        height,
        fps,
        vcodec: vcodec || 'none',
        acodec: acodec || 'none',
        filesize,
        tbr,
        note,
        isAudioOnly: !vcodec && !!acodec,
        isVideoOnly: !!vcodec && !acodec,
        isCombined: !!vcodec && !!acodec,
      };
    }).reverse(); // Higher quality top

    res.json({
      success: true,
      metadata: {
        id: data.id,
        title: data.title || 'Unknown Title',
        uploader: data.uploader || data.channel || 'Unknown Uploader',
        uploader_url: data.uploader_url || data.channel_url || '',
        duration: data.duration || 0,
        view_count: data.view_count || 0,
        thumbnail: data.thumbnail || (data.thumbnails && data.thumbnails.length ? data.thumbnails[data.thumbnails.length - 1].url : ''),
        description: data.description ? data.description.substring(0, 300) : '',
        webpage_url: data.webpage_url || url,
        formats,
        subtitles: Object.keys(data.subtitles || {}),
        automatic_captions: Object.keys(data.automatic_captions || {}),
        is_playlist: data._type === 'playlist' || Array.isArray(data.entries),
        playlist_count: data.playlist_count || (data.entries ? data.entries.length : null),
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || 'Failed to inspect URL' });
  }
});

// API: List Downloaded Files
app.get('/api/downloads', (req, res) => {
  try {
    const targetDir = req.query.folder ? path.resolve(req.query.folder) : DOWNLOADS_DIR;
    if (!fs.existsSync(targetDir)) {
      return res.json({ success: true, files: [] });
    }

    const files = fs.readdirSync(targetDir).map(file => {
      const filePath = path.join(targetDir, file);
      let stat;
      try {
        stat = fs.statSync(filePath);
      } catch (e) {
        return null;
      }
      if (stat.isDirectory()) return null;

      const ext = path.extname(file).toLowerCase();
      const isVideo = ['.mp4', '.mkv', '.webm', '.avi', '.mov'].includes(ext);
      const isAudio = ['.mp3', '.m4a', '.flac', '.wav', '.opus', '.aac', '.ogg'].includes(ext);
      
      return {
        name: file,
        size: stat.size,
        mtime: stat.mtime,
        isVideo,
        isAudio,
        url: `/downloads-file?file=${encodeURIComponent(filePath)}`,
        path: filePath
      };
    }).filter(Boolean).sort((a, b) => b.mtime - a.mtime);

    res.json({ success: true, files });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// API: Serve arbitrary downloaded file securely
app.get('/downloads-file', (req, res) => {
  const filePath = req.query.file;
  if (!filePath || !fs.existsSync(filePath)) {
    return res.status(404).send('File not found');
  }
  res.sendFile(path.resolve(filePath));
});

// API: Open Download Folder in File Explorer
app.post('/api/open-folder', (req, res) => {
  try {
    const targetFolder = req.body.folder ? path.resolve(req.body.folder) : DOWNLOADS_DIR;
    if (!fs.existsSync(targetFolder)) {
      fs.mkdirSync(targetFolder, { recursive: true });
    }

    if (process.platform === 'win32') {
      exec(`explorer.exe "${targetFolder}"`);
    } else if (process.platform === 'darwin') {
      exec(`open "${targetFolder}"`);
    } else {
      exec(`xdg-open "${targetFolder}"`);
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// SPA fallback: serve index.html for any non-API route
if (fs.existsSync(DIST_DIR)) {
  app.get('*', (req, res) => {
    // Don't intercept API or file-serving routes
    if (req.path.startsWith('/api') || req.path.startsWith('/downloads') || req.path.startsWith('/ws')) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

// Start Express Server and Auto-Open Browser
let PORT = parseInt(process.env.PORT) || 3001;

function startServer(port) {
  const server = app.listen(port, async () => {
    console.log(`[YT-DLP Backend] Server running on http://localhost:${port}`);
    try {
      const open = (await import('open')).default;
      console.log(`[System] Opening browser at http://localhost:${port}...`);
      await open(`http://localhost:${port}`);
    } catch (err) {
      console.error('[System] Could not open browser:', err);
    }
    
    // Initialize WebSocket Server once the HTTP server is bound
    const wss = new WebSocketServer({ server, path: '/ws' });
    wss.on('connection', (ws) => {
  console.log('[WS] Client connected');

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      const { type, downloadId, payload } = data;

      if (type === 'start_download') {
        const { url, cliArgs, downloadPath } = payload;
        const targetDir = downloadPath ? path.resolve(downloadPath) : DOWNLOADS_DIR;
        if (!fs.existsSync(targetDir)) {
          fs.mkdirSync(targetDir, { recursive: true });
        }
        
        // Ensure --newline and --progress-template are always appended
        const progressTemplate = '--newline --progress-template "download:[PROGRESS]%(progress._percent_str)s|%(progress._speed_str)s|%(progress._eta_str)s|%(progress._total_bytes_str)s|%(progress.filename)s"';
        const finalArgsString = cliArgs ? `${cliArgs} ${progressTemplate}` : defaultArgs.join(' ');
        const fullCommandLine = `yt-dlp ${finalArgsString} "${url}"`;

        ws.send(JSON.stringify({
          type: 'log',
          downloadId,
          text: `[SYSTEM] Starting execution:\n> ${fullCommandLine}\nTarget Directory: ${targetDir}\n\n`,
          stream: 'stdout'
        }));

        // Spawn process inside targetDir
        const proc = spawn('yt-dlp', [...finalArgsString.split(' ').filter(Boolean), url], {
          shell: true,
          cwd: targetDir
        });

        activeDownloads.set(downloadId, proc);

        proc.stdout.on('data', (chunk) => {
          const text = chunk.toString();

          // Stream raw log
          ws.send(JSON.stringify({
            type: 'log',
            downloadId,
            text,
            stream: 'stdout'
          }));

          // 1. Parse custom [PROGRESS] template marker
          let percent = null;
          let speed = '';
          let eta = '';
          let totalBytes = '';
          let filename = '';

          if (text.includes('[PROGRESS]')) {
            const lines = text.split('\n');
            for (const line of lines) {
              if (line.includes('[PROGRESS]')) {
                const parts = line.split('[PROGRESS]')[1].split('|');
                if (parts.length >= 4) {
                  const percentStr = parts[0].trim().replace('%', '');
                  percent = parseFloat(percentStr) || 0;
                  speed = parts[1].trim();
                  eta = parts[2].trim();
                  totalBytes = parts[3].trim();
                  filename = parts[4] ? path.basename(parts[4].trim()) : '';
                }
              }
            }
          } else {
            // 2. Fallback Regex for standard yt-dlp output e.g. [download]  35.7% of    2.76GiB at    6.41MiB/s ETA 04:43
            const match = text.match(/\[download\]\s+(\d+\.\d+)%\s+of\s+~?([^\s]+)\s+at\s+([^\s]+)\s+ETA\s+([^\s]+)/);
            if (match) {
              percent = parseFloat(match[1]) || 0;
              totalBytes = match[2];
              speed = match[3];
              eta = match[4];
            }
          }

          if (percent !== null) {
            ws.send(JSON.stringify({
              type: 'progress',
              downloadId,
              percent,
              speed,
              eta,
              totalBytes,
              filename
            }));
          }
        });

        proc.stderr.on('data', (chunk) => {
          const text = chunk.toString();
          ws.send(JSON.stringify({
            type: 'log',
            downloadId,
            text,
            stream: 'stderr'
          }));
        });

        proc.on('close', (code) => {
          activeDownloads.delete(downloadId);
          if (code === 0) {
            ws.send(JSON.stringify({
              type: 'complete',
              downloadId,
              text: '[SYSTEM] Download finished successfully!'
            }));
          } else {
            ws.send(JSON.stringify({
              type: 'error',
              downloadId,
              error: `Process terminated with exit code ${code}`
            }));
          }
        });

        proc.on('error', (err) => {
          activeDownloads.delete(downloadId);
          ws.send(JSON.stringify({
            type: 'error',
            downloadId,
            error: err.message
          }));
        });

      } else if (type === 'cancel_download') {
        const proc = activeDownloads.get(downloadId);
        if (proc) {
          activeDownloads.delete(downloadId);

          // Force kill process tree on Windows or Unix
          if (process.platform === 'win32') {
            exec(`taskkill /pid ${proc.pid} /T /F`, (err) => {
              if (err) console.error('Taskkill error:', err);
            });
          } else {
            try {
              proc.kill('SIGKILL');
            } catch (e) {
              console.error('Kill error:', e);
            }
          }

          ws.send(JSON.stringify({
            type: 'log',
            downloadId,
            text: '\n[SYSTEM] Download process terminated & cancelled by user.',
            stream: 'stderr'
          }));
          ws.send(JSON.stringify({
            type: 'cancelled',
            downloadId
          }));
        }
      }
    } catch (e) {
      console.error('[WS] Error processing message:', e);
    }
  });

  ws.on('close', () => {
    console.log('[WS] Client disconnected');
  });
}); // End wss.on('connection')

  }); // End app.listen

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`[YT-DLP Backend] Port ${port} is busy, trying ${port + 1}...`);
      startServer(port + 1);
    } else {
      console.error('[YT-DLP Backend] Server error:', err);
    }
  });

  return server;
}

const server = startServer(PORT);
