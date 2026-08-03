# Velox Studio

Velox Studio is a modern web interface and local server for the `yt-dlp` command-line media downloader. It combines a React 19 single-page application with an Express backend server and WebSocket communication layer to provide real-time download tracking, format selection, media inspection, and system status monitoring.

---

## System Architecture

The application is structured into two main components:

1. **Frontend Interface (React 19 + TypeScript + Vite)**
   - Built with React 19, Tailwind CSS v4, Lucide React, and Framer Motion.
   - Provides media inspection controls, quality and format selection, live progress bars, speed and ETA tracking, and an embedded terminal log viewer.

2. **Backend Server (Express + WebSockets)**
   - Built on Node.js using ES Modules (`server/server.js`).
   - Serves the static compiled frontend from the `dist/` directory.
   - Manages child process spawning for `yt-dlp` and `ffmpeg`.
   - Broadcasts real-time progress updates, stdout and stderr streams, and completion or error states via WebSockets on `/ws`.
   - Opens the default web browser automatically upon startup.

---

## Prerequisites

Before launching Velox Studio, ensure the following software is installed on your system and accessible from your system environment `PATH`:

### 1. Node.js
- **Required Version**: Node.js 18.x or higher.
- **Verification**: Run `node -v` in your command line.

### 2. yt-dlp
- **Required**: `yt-dlp` binary must be installed and added to system `PATH`.
- **Verification**: Run `yt-dlp --version` in terminal or command prompt.
- **Installation Options**:
  - **Windows**: Run `winget install yt-dlp` or download the executable from the official GitHub release page.
  - **macOS**: Run `brew install yt-dlp`.
  - **Linux**: Run `sudo wget https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -O /usr/local/bin/yt-dlp && sudo chmod a+rx /usr/local/bin/yt-dlp`.

### 3. FFmpeg (Recommended)
- **Role**: Required for merging separate video and audio streams, remuxing formats (MP4, MKV, MP3), and embedding thumbnails or metadata.
- **Verification**: Run `ffmpeg -version` in terminal.
- **Installation Options**:
  - **Windows**: Run `winget install Gyan.FFmpeg` or download builds from gyan.dev.
  - **macOS**: Run `brew install ffmpeg`.
  - **Linux**: Run `sudo apt install ffmpeg`.

---

## Quick Start (One-Click Launch)

On Windows systems, launch the application using the included batch script:

```cmd
Start.bat
```

### What `Start.bat` Executes:
1. Checks for the existence of `node_modules`. If missing, automatically executes `npm install`.
2. Starts the Node.js backend server (`node server/server.js`).
3. Serves the pre-compiled static web application from `dist/` on `http://localhost:3001`.
4. Automatically opens `http://localhost:3001` in your default web browser.

*Note: Keep the terminal window open while using the application. Closing the console window stops the backend server.*

---

## Manual Setup and Development Workflow

### Installation

Clone the repository and install project dependencies:

```bash
git clone https://github.com/Sinhasharp/Velox-Studio.git
cd Velox-Studio
npm install
```

### Development Mode

Run the Express backend server and Vite development server concurrently:

```bash
npm run dev
```

- **Frontend Dev Server**: `http://localhost:3000` (with Hot Module Replacement)
- **Backend API & WebSocket Server**: `http://localhost:3001`

### Building for Production

Compile the TypeScript frontend to static assets:

```bash
npm run build
```

Outputs compiled static assets to the `dist/` directory, which is served directly by `server/server.js`.

---

## Application Features

### Media Inspection
- Inspect video or playlist URLs to retrieve available metadata prior to starting a download.
- Extract title, channel name, video duration, thumbnail preview, available format IDs, video resolutions, frame rates, audio codecs, and file size estimates.

### Custom Command Options
- Select specific video formats, target quality levels (e.g., 1080p, 4K, audio-only MP3/FLAC), and container formats.
- Pass custom command-line flags directly to `yt-dlp` for advanced downloading configurations.

### Real-Time Live Tracking
- Live WebSocket progress tracking with completion percentage.
- Real-time download speed calculation and ETA countdown.
- Embedded terminal viewer displaying live stdout and stderr streams from the running `yt-dlp` process.

### Process Control
- Cancel ongoing downloads with clean process tree termination (`taskkill` on Windows, `SIGKILL` on Unix).

### Downloads Directory & File Management
- Automatic creation and management of the download directory (`./downloads`).
- One-click action to open the download folder in Windows Explorer, macOS Finder, or Linux File Manager via backend API (`POST /api/open-folder`).

---

## API & WebSocket Reference

### HTTP API Endpoints

#### `GET /api/system`
Returns system diagnostic information, including tool versions and paths.

**Example Response:**
```json
{
  "success": true,
  "ytdlpVersion": "2024.12.23",
  "ffmpegAvailable": true,
  "ffmpegVersion": "ffmpeg version 7.0.2...",
  "downloadsPath": "/path/to/Velox-Studio/downloads",
  "platform": "win32"
}
```

#### `POST /api/inspect`
Fetches single-video or playlist JSON metadata using `yt-dlp --dump-single-json`.

**Request Body:**
```json
{
  "url": "https://www.youtube.com/watch?v=EXAMPLE"
}
```

#### `POST /api/open-folder`
Opens the download folder or specified path in the native file explorer.

**Request Body:**
```json
{
  "folder": "/path/to/Velox-Studio/downloads"
}
```

### WebSocket Protocol (`/ws`)

Connect to `ws://localhost:3001/ws` for real-time task management.

#### Client-to-Server Messages

**1. Start Download (`start_download`)**
```json
{
  "type": "start_download",
  "downloadId": "dl_1722700000000",
  "payload": {
    "url": "https://www.youtube.com/watch?v=EXAMPLE",
    "cliArgs": "-f bestvideo+bestaudio --merge-output-format mp4",
    "downloadPath": "/path/to/Velox-Studio/downloads"
  }
}
```

**2. Cancel Download (`cancel_download`)**
```json
{
  "type": "cancel_download",
  "downloadId": "dl_1722700000000"
}
```

#### Server-to-Client Messages

- `log`: Sends live output text (`stream`: `"stdout"` or `"stderr"`).
- `progress`: Sends parsed download statistics (`percent`, `speed`, `eta`, `totalBytes`, `filename`).
- `complete`: Emitted when the download process finishes with exit code 0.
- `error`: Emitted when the process encounters an error or exits with a non-zero code.
- `cancelled`: Emitted upon user-initiated download cancellation.

---

## Directory Structure

```
Velox-Studio/
├── Start.bat             # One-click startup batch script
├── LICENSE               # GNU General Public License v3.0
├── package.json          # Dependencies and script definitions
├── tsconfig.json         # TypeScript compiler configuration
├── vite.config.ts        # Vite build configuration
├── index.html            # Application HTML template
├── dist/                 # Production compiled frontend static files
├── downloads/            # Default directory for saved media files
├── server/
│   └── server.js         # Express HTTP and WebSocket backend server
└── src/
    ├── App.tsx           # Core React application component
    ├── main.tsx          # Application entry point
    ├── index.css         # Styling system and CSS setup
    ├── types.ts          # TypeScript interfaces and data models
    └── components/       # React UI components
```

---

## Troubleshooting

### 1. `yt-dlp` Not Found
- **Symptom**: System status check fails or URL inspection returns a 500 error.
- **Solution**: Verify that `yt-dlp` is installed and registered in system environment variables. Test by opening a command prompt and running `yt-dlp --version`.

### 2. FFmpeg Not Available
- **Symptom**: `ffmpegAvailable` returns `false`. High-definition video formats cannot be merged with separate audio streams.
- **Solution**: Install FFmpeg and ensure its `bin` folder is added to `PATH`. Restart the backend server after updating environment variables.

### 3. Port 3001 Conflict
- **Symptom**: Terminal outputs `Port 3001 is busy, trying 3002...`.
- **Solution**: The backend automatically binds to the next available port if port 3001 is in use. To clear port 3001, terminate running Node processes.

---

## License

This project is open-source software licensed under the **GNU General Public License v3.0 (GNU GPLv3)**. See the `LICENSE` file for full details.
