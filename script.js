import { pipeline, env } from "https://cdn.jsdelivr.net/npm/@huggingface/transformers";
env.allowLocalModels = false;

const input = document.getElementById("input");
const generateButton = document.getElementById("generate");
const status = document.getElementById("status");
const output = document.getElementById("output");

status.textContent = "Loading model...";
console.log("Loading model...");

const synthesizer = await pipeline("text-to-speech", "Xenova/speecht5_tts", { dtype: 'fp32' });

generateButton.classList.remove("unclickable");
status.textContent = "Model is ready!";

generateButton.addEventListener("click", generateSpeech);

async function generateSpeech() {
    status.textContent = "Generating speech";
    output.classList.add("hidden");
    console.log(input.value);
    const speaker_embeddings = 'https://huggingface.co/datasets/Xenova/transformers.js-docs/resolve/main/speaker_embeddings.bin';
    const result = await synthesizer(input.value, { speaker_embeddings });
    status.textContent = "Audio synthesized";
    const wavBlob = float32ToWav(result.audio, result.sampling_rate);
    const url = URL.createObjectURL(wavBlob);
    output.src = url;
    status.textContent = "Audio ready to play.";
    output.classList.remove("hidden");
}

function float32ToWav(float32Array, sampleRate) {
    const numChannels = 1; // mono
    const bitDepth = 16;
    const bytesPerSample = bitDepth / 8;
    const blockAlign = numChannels * bytesPerSample;
    const dataLength = float32Array.length * bytesPerSample;

    const arrayBuffer = new ArrayBuffer(44 + dataLength);
    const view = new DataView(arrayBuffer);

    const writeString = (offset, string) => {
        for (let i = 0; i < string.length; i++) {
            view.setUint8(offset + i, string.charCodeAt(i));
        }
    };

    // RIFF chunk descriptor
    writeString(0, 'RIFF');
    view.setUint32(4, 36 + dataLength, true);
    writeString(8, 'WAVE');

    // fmt sub-chunk
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM format
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bitDepth, true);

    // data sub-chunk
    writeString(36, 'data');
    view.setUint32(40, dataLength, true);

    // Write PCM samples
    let offset = 44;
    for (let i = 0; i < float32Array.length; i++) {
        const s = Math.max(-1, Math.min(1, float32Array[i]));
        view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
        offset += 2;
    }

    return new Blob([arrayBuffer], { type: 'audio/wav' });
}