import {readFile, mkdir, writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';

// GitHub secrets can accidentally contain copied line breaks or spaces.
// API keys are single tokens, so normalize whitespace before building headers.
const apiKey = (process.env.FISH_API_KEY || '').replace(/\s+/g, '');
// Public Fish Audio voice model selected by the user: “Esqueleto voz”.
// Keep this exact reference on every chunk and every future episode.
const voiceId = (process.env.FISH_REFERENCE_ID || 'a335d470fff248e8890dce6550a2874b').trim();
if (!apiKey) throw new Error('Falta el secreto FISH_API_KEY en GitHub.');
if (!voiceId) throw new Error('No se configuró la voz fija de Fish Audio.');
console.log('Voz fija seleccionada: Esqueleto voz.');
const fullText = (await readFile('output/narracion.txt', 'utf8')).trim();
if (!fullText) throw new Error('La narración está vacía.');

// Fish Audio's manual generator may cap each request at 500 characters.
// Keep every API request within that limit, preferring paragraph/sentence boundaries.
function splitNarration(text, max = 500) {
  const paragraphs = text.split(/\n+/).map(x => x.trim()).filter(Boolean);
  const chunks = [];
  let current = '';
  const push = () => { if (current.trim()) chunks.push(current.trim()); current = ''; };
  const addPiece = (piece) => {
    const candidate = current ? current + ' ' + piece : piece;
    if (Array.from(candidate).length <= max) current = candidate;
    else {
      push();
      if (Array.from(piece).length <= max) current = piece;
      else {
        const words = piece.split(/\s+/);
        for (const word of words) {
          const next = current ? current + ' ' + word : word;
          if (Array.from(next).length <= max) current = next;
          else { push(); current = word; }
        }
      }
    }
  };
  for (const paragraph of paragraphs) {
    const sentences = paragraph.match(/[^.!?…]+[.!?…]+[”"')\]]*|[^.!?…]+$/gu) || [paragraph];
    for (const sentence of sentences.map(s => s.trim()).filter(Boolean)) addPiece(sentence);
    push();
  }
  push();
  return chunks;
}

const chunks = splitNarration(fullText, 500);
console.log(`Narración dividida automáticamente en ${chunks.length} fragmentos (máximo 500 caracteres).`);
await mkdir('public/audio/fish-parts', {recursive: true});

for (let i = 0; i < chunks.length; i++) {
  const body = {
    text: chunks[i],
    reference_id: voiceId,
    format: 'mp3',
    mp3_bitrate: 128,
    language: 'es',
    condition_on_previous_chunks: true,
    temperature: 0.65,
    top_p: 0.7,
    prosody: {speed: 1.0, volume: 0}
  };
  let response;
  for (let attempt = 1; attempt <= 4; attempt++) {
    response = await fetch('https://api.fish.audio/v1/tts', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'model': 's2.1-pro-free'
      },
      body: JSON.stringify(body)
    });
    if (response.ok) break;
    const errorText = await response.text();
    if ((response.status === 429 || response.status >= 500) && attempt < 4) {
      console.warn(`Fish Audio HTTP ${response.status}; reintentando fragmento ${i + 1}/${chunks.length}...`);
      await new Promise(resolve => setTimeout(resolve, attempt * 2500));
      continue;
    }
    throw new Error(`Fish Audio rechazó el fragmento ${i + 1}/${chunks.length} (HTTP ${response.status}): ${errorText}`);
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length < 1000) throw new Error(`Fish Audio devolvió un audio vacío o incompleto en el fragmento ${i + 1}.`);
  const name = `part-${String(i + 1).padStart(3, '0')}.mp3`;
  await writeFile(`public/audio/fish-parts/${name}`, bytes);
  console.log(`Fragmento ${i + 1}/${chunks.length} generado (${bytes.length} bytes).`);
  await new Promise(resolve => setTimeout(resolve, 350));
}

// Normalize each part to identical PCM WAV settings, then concatenate without
// speeding up, slowing down, or trimming the narration.
const wavFiles = [];
for (let i = 0; i < chunks.length; i++) {
  const mp3 = `public/audio/fish-parts/part-${String(i + 1).padStart(3, '0')}.mp3`;
  const wav = `public/audio/fish-parts/part-${String(i + 1).padStart(3, '0')}.wav`;
  const result = spawnSync('ffmpeg', ['-y', '-i', mp3, '-ar', '44100', '-ac', '1', '-c:a', 'pcm_s16le', wav], {stdio: 'inherit'});
  if (result.status !== 0) throw new Error(`No se pudo normalizar el fragmento ${i + 1}.`);
  wavFiles.push(wav);
}
// FFmpeg resolves concat-list entries relative to the list file's directory.
// Store only each WAV filename to avoid duplicating public/audio/fish-parts.
const concatList = wavFiles.map(file => `file '${file.split('/').pop()}'`).join('\n') + '\n';
await writeFile('public/audio/fish-parts/concat.txt', concatList);
const joined = spawnSync('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', 'public/audio/fish-parts/concat.txt', '-c:a', 'libmp3lame', '-b:a', '128k', 'public/audio/narracion.mp3'], {stdio: 'inherit'});
if (joined.status !== 0) throw new Error('No se pudieron unir los fragmentos de audio.');
console.log('Audio completo unido correctamente: public/audio/narracion.mp3');
