# Pre-generated Hokkien clips

Live Hokkien voice needs the MERaLiON-OmniVoice-Hokkien-TTS model, which requires a CUDA GPU (see `.kiro/steering/tech.md`). To add clips without a GPU here:

1. Open the model's Colab/HF Space: https://huggingface.co/MERaLiON/MERaLiON-OmniVoice-Hokkien-TTS
2. Feed it the `scriptChinese` text produced for the Hokkien channel.
3. Download the 24kHz WAV, convert to mp3, and drop it here as `<broadcast-id>.mp3`.
4. `src/lib/broadcast/tts.ts` maps Hokkien playback to clips in this folder when present, and falls back to reading the characters with a Chinese browser voice otherwise.

Status: the Cantonese path is fully live (browser zh-HK). Hokkien text generation is live; Hokkien *audio* is the documented stretch (clips added here, else character read-out fallback).
