# Whisper Setup Guide

## Installation

1. **Install Python** (if not already installed):
   - Download from https://python.org
   - Make sure Python is in your PATH

2. **Install Whisper**:
   ```bash
   pip install git+https://github.com/openai/whisper.git
   ```
   
   Or use the npm script:
   ```bash
   npm run install:whisper
   ```

3. **Install ffmpeg** (required for audio processing):
   ```bash
   # Windows (using winget)
   winget install ffmpeg
   
   # Windows (using Chocolatey)
   choco install ffmpeg
   
   # macOS (using Homebrew)
   brew install ffmpeg
   
   # Ubuntu/Debian
   sudo apt update && sudo apt install ffmpeg
   ```
   
   **Important**: After installing ffmpeg, restart your terminal/command prompt to update the PATH environment variable.

## Usage

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Upload audio files through the dashboard
3. The transcription will be processed using local Whisper installation
4. Results will appear in the dashboard

## Supported Audio Formats

- MP3, MP4, WAV, M4A, WebM
- Most common audio formats

## Model

The system uses the `large` Whisper model for best accuracy.
