# Offline Live Screen Broadcast & Focus Control System

A fully offline, low-latency, cross-platform system designed for professors to share their live screen with students in a classroom environment without internet access.

## 🚀 Key Features

-   **Zero Internet Required**: Works entirely over LAN/Ad-hoc networks.
-   **Low Latency Streaming**: Optimized WebRTC for <200ms delay.
-   **Cross-Platform**: Runs identically on macOS, Windows, and Linux.
-   **Professor Control**:
    -   Start/Pause/Stop Broadcast.
    -   Monitor Student connection status.
-   **Student Mode**:
    -   Kiosk mode enforcement (Focus lock).
    -   Auto-reconnect capability.

## 🛠 Technology Stack

-   **Runtime**: [Electron](https://www.electronjs.org/) (Dual-process architecture)
-   **Frontend**: React + TypeScript + Tailwind CSS
-   **Backend**: Embedded Node.js (Express + Socket.IO)
-   **Database**: SQLite (via `better-sqlite3`) for local session data
-   **Streaming**: WebRTC (P2P/Mesh)

## 📦 Prerequisites

-   **Node.js**: v18 or higher
-   **npm**: v9 or higher
-   **Git**

## ⚡️ Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/sameerthedeveloper/project_classroom.git
cd project_classroom
```

### 2. Install Dependencies
```bash
npm install
```
*Note: This includes native dependencies like `better-sqlite3`. If you encounter errors, ensure you have build tools installed (Python + Visual Studio Build Tools on Windows, Xcode on macOS).*

### 3. Run in Development Mode
```bash
npm run dev
```
-   Starts the Electron Main process.
-   Launches the embedded Express/Socket.IO server (Port 3000).
-   Opens the Electron window with Hot Module Replacement (HMR).

### 4. Build for Production
To create an executable for your current OS:
```bash
npm run build
```
The output will be in the `dist` or `release` folder (depending on builder config).

## 🏗 Architecture Overview

The system runs as a single Electron application with two potential modes (logic to be implemented in UI):

1.  **Professor Mode**:
    -   Host machine.
    -   Spawns the local signaling server (`server/index.ts`).
    -   Captures screen using `navigator.mediaDevices.getDisplayMedia`.
    -   Broadcasts to connected peers.

2.  **Student Mode**:
    -   Client machine.
    -   Connects to the Professor's IP via Socket.IO.
    -   Receives WebRTC stream.
    -   Enforced Kiosk mode prevents OS navigation.

## 📂 Project Structure

```
├── electron/        # Electron Main & Preload scripts
├── server/          # Embedded Node.js Server (Socket.IO + SQLite)
├── src/             # React Frontend (UI)
└── dist/            # Production builds
```

## 🔒 Offline Requirement
This system is designed to function strictly without external internet. All dependencies are bundled.
