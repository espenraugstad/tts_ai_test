# Text-to-speech AI

This is a small test using Transformers.js to create a text-to-speech (tts) tool that runs in the browser.

The model that is used is the [Xenova/speecht5_tts](https://huggingface.co/Xenova/speecht5_tts) from HuggingFace.

## How to use

Because the script is in a separate file, the index file must on a server. A quick way to spin up a server with python is to run

```code
python3 -m http.server
```

in a terminal.