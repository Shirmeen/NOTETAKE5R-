import { json } from '@sveltejs/kit';
import { exec } from 'child_process';
import { promisify } from 'util';
import { writeFile, unlink } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';

const execAsync = promisify(exec);

export async function POST({ request }) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return json({ error: 'No file provided' }, { status: 400 });
    }

    // Create temporary file paths
    const tempDir = tmpdir();
    const safeFileName = `input_${Date.now()}.m4a`;
    const inputPath = join(tempDir, safeFileName);
    const fileNameWithoutExt = safeFileName.replace(/\.[^/.]+$/, '');
    const outputPath = join(tempDir, `${fileNameWithoutExt}.txt`);
    
    try {
      // Write uploaded file to temp location
      const arrayBuffer = await file.arrayBuffer();
      await writeFile(inputPath, Buffer.from(arrayBuffer));
      
      // Verify file exists
      const fs = await import('fs');
      if (!fs.existsSync(inputPath)) {
        throw new Error(`Failed to write file: ${inputPath}`);
      }
      console.log(`File written successfully: ${inputPath}`);
      
      // Add ffmpeg to PATH for this process
      const ffmpegPath = process.env.LOCALAPPDATA + '\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-8.0-full_build\\bin';
      const originalPath = process.env.PATH;
      process.env.PATH = ffmpegPath + ';' + originalPath;
      
      // Set Unicode environment variables for proper character encoding
      process.env.PYTHONIOENCODING = 'utf-8';
      process.env.PYTHONLEGACYWINDOWSSTDIO = '1';
      
      // Run Whisper transcription with tiny model (fastest)
      // Use forward slashes for better compatibility and suppress verbose output to avoid Unicode issues
      const normalizedInputPath = inputPath.replace(/\\/g, '/');
      const normalizedOutputDir = tempDir.replace(/\\/g, '/');
      const command = `python -m whisper "${normalizedInputPath}" --model tiny --output_dir "${normalizedOutputDir}" --output_format txt --verbose False`;
      console.log('Running command:', command);
      
      // Set a timeout for the transcription (2 minutes for tiny model)
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Transcription timeout after 2 minutes')), 2 * 60 * 1000);
      });
      
      const result = await Promise.race([
        execAsync(command),
        timeoutPromise
      ]);
      
      console.log('Transcription completed:', result.stdout);
      if (result.stderr) {
        console.log('Transcription stderr:', result.stderr);
      }
      
      // Check if output file exists
      if (!fs.existsSync(outputPath)) {
        throw new Error(`Transcription output file not found: ${outputPath}`);
      }
      
      // Read the transcription result
      const transcription = await fs.promises.readFile(outputPath, 'utf-8');
      
      // Clean up temporary files
      await Promise.all([
        unlink(inputPath).catch(() => {}),
        unlink(outputPath).catch(() => {})
      ]);
      
      return json({ text: transcription.trim() });
      
    } catch (error) {
      // Clean up on error
      await Promise.all([
        unlink(inputPath).catch(() => {}),
        unlink(outputPath).catch(() => {})
      ]);
      
      console.error('Whisper transcription error:', error);
      return json({ 
        error: `Transcription failed: ${error instanceof Error ? error.message : 'Unknown error'}` 
      }, { status: 500 });
    }
    
  } catch (error) {
    console.error('Server error:', error);
    return json({ 
      error: `Server error: ${error instanceof Error ? error.message : 'Unknown error'}` 
    }, { status: 500 });
  }
}
