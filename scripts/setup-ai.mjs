#!/usr/bin/env node
// Checks that Ollama is installed and running, then downloads the model KREABOX uses.
// Usage: npm run setup-ai            (default model: qwen3.5:9b)
//        KREABOX_MODEL=qwen3.5:4b npm run setup-ai
import { spawnSync, spawn } from 'node:child_process';

const MODEL = process.env.KREABOX_MODEL || 'qwen3.5:9b';
const URL = (process.env.KREABOX_OLLAMA_URL || 'http://127.0.0.1:11434').replace(/\/+$/, '');

function fail(message) {
  console.error('\n' + message + '\n');
  process.exit(1);
}

async function serverUp() {
  try {
    const r = await fetch(URL + '/api/tags', { signal: AbortSignal.timeout(1500) });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}

const version = spawnSync('ollama', ['--version'], { encoding: 'utf8', shell: process.platform === 'win32' });
if (version.status !== 0) {
  fail(
    'Ollama is not installed (or not in your PATH).\n' +
    'Install it from https://ollama.com/download, then run: npm run setup-ai'
  );
}
console.log('Found ' + version.stdout.trim());

let tags = await serverUp();
if (!tags) {
  console.log('Starting the Ollama server...');
  spawn('ollama', ['serve'], { detached: true, stdio: 'ignore', shell: process.platform === 'win32' }).unref();
  for (let i = 0; i < 40 && !tags; i++) {
    await new Promise(r => setTimeout(r, 500));
    tags = await serverUp();
  }
  if (!tags) fail('Could not reach Ollama at ' + URL + '. Start it manually with: ollama serve');
}

if (tags.models?.some(m => m.name === MODEL)) {
  console.log(MODEL + ' is already installed.');
} else {
  console.log('Downloading ' + MODEL + ' (several GB, this can take a while)...');
  const pull = spawnSync('ollama', ['pull', MODEL], { stdio: 'inherit', shell: process.platform === 'win32' });
  if (pull.status !== 0) fail('Download failed. Try again with: ollama pull ' + MODEL);
}

console.log('\nAll set. Launch the game with the AI:  npm run start:ai');
if (MODEL !== 'qwen3.5:9b') {
  console.log('Remember to launch it with the same model, e.g.  KREABOX_MODEL=' + MODEL + ' npm run start:ai');
}
