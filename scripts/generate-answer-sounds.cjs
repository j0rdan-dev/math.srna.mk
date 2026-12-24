// Original, nonmusical UI effects. This script uses no recordings or dependencies.
// Regenerate the quiz assets with: node scripts/generate-answer-sounds.cjs
const fs = require("node:fs");
const path = require("node:path");

const sampleRate = 44100;
const outputDirectory = path.join(__dirname, "..", "kvizovi", "shared");
const effects = [
    {
        filename: "answer-correct.wav", seed: 12345, duration: 0.26, peak: 0.2,
        startFrequency: 1250, endFrequency: 720, sweepTime: 0.025,
        decay: 0.045, body: 0.85, noiseCutoff: 2500
    },
    {
        filename: "answer-incorrect.wav", seed: 67890, duration: 0.19, peak: 0.14,
        startFrequency: 260, endFrequency: 170, sweepTime: 0.018,
        decay: 0.033, body: 0.55, noiseCutoff: 900
    }
];

function createEffect(effect) {
    const samples = new Float64Array(Math.round(sampleRate * effect.duration));
    const window = new Float64Array(samples.length);
    const padding = Math.round(sampleRate * 0.003);
    const attack = sampleRate * 0.005;
    const release = sampleRate * 0.04;
    const smoothing = 1 - Math.exp(-2 * Math.PI * effect.noiseCutoff / sampleRate);
    let randomState = effect.seed;
    let phase = 0;
    let noise = 0;
    let sum = 0;
    let windowSum = 0;

    for (let i = padding; i < samples.length - padding; i++) {
        const time = (i - padding) / sampleRate;
        // A single sliding transient gives each pop its body, without a melody.
        const frequency = effect.endFrequency
            + (effect.startFrequency - effect.endFrequency) * Math.exp(-time / effect.sweepTime);
        phase += 2 * Math.PI * frequency / sampleRate;
        randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0;
        noise += smoothing * (randomState / 0x100000000 * 2 - 1 - noise);
        const attackProgress = Math.min(1, (i - padding) / attack);
        const fadeIn = 0.5 - 0.5 * Math.cos(Math.PI * attackProgress);
        const fadeOut = Math.min(1, (samples.length - padding - 1 - i) / release);
        window[i] = fadeIn * fadeOut * Math.exp(-time / effect.decay);
        samples[i] = (effect.body * Math.sin(phase) + (1 - effect.body) * noise) * window[i];
        sum += samples[i];
        windowSum += window[i];
    }

    // Remove DC through the envelope so the silent edges stay exactly silent.
    let peak = 0;
    for (let i = 0; i < samples.length; i++) {
        samples[i] -= sum / windowSum * window[i];
        peak = Math.max(peak, Math.abs(samples[i]));
    }
    return samples.map(sample => sample * effect.peak / peak);
}

function writeWav(filename, samples) {
    const wav = Buffer.alloc(44 + samples.length * 2);
    wav.write("RIFF", 0);
    wav.writeUInt32LE(wav.length - 8, 4);
    wav.write("WAVE", 8);
    wav.write("fmt ", 12);
    wav.writeUInt32LE(16, 16);
    wav.writeUInt16LE(1, 20); // PCM
    wav.writeUInt16LE(1, 22); // mono
    wav.writeUInt32LE(sampleRate, 24);
    wav.writeUInt32LE(sampleRate * 2, 28);
    wav.writeUInt16LE(2, 32);
    wav.writeUInt16LE(16, 34);
    wav.write("data", 36);
    wav.writeUInt32LE(samples.length * 2, 40);
    samples.forEach((sample, i) => wav.writeInt16LE(Math.round(sample * 32767), 44 + i * 2));
    fs.writeFileSync(path.join(outputDirectory, filename), wav);
}

for (const effect of effects) {
    const samples = createEffect(effect);
    writeWav(effect.filename, samples);
    console.log(`${effect.filename}: ${effect.duration}s, peak ${effect.peak}, ${samples.length} samples`);
}
