# SIGNAL-VISION

**Signal measurement workbench · local Web Audio and FFT inspection**

SIGNAL-VISION generates a test tone or analyzes a user-selected local audio file. It displays the waveform and FFT magnitude spectrum, applies a configurable biquad filter, and measures the filtered output window.

## Research question

How do frequency, filter cutoff and gain affect a short window of audio samples? The page provides direct measurements so a user can compare changes in RMS level, peak level, near-full-scale sample share and zero-crossing count alongside the waveform and spectrum.

## Measurements

Every 100 ms during playback, the app reads the latest 2,048 floating-point output samples from the Web Audio analyser, after the selected filter and gain:

- **RMS level (dBFS):** square root of the mean squared sample amplitude, converted with (20\log_{10}(x)). Silence is shown as negative infinity.
- **Peak level (dBFS):** largest absolute sample amplitude in the window, using the same conversion. Values above 0 dBFS are retained if the Web Audio graph produces samples above full scale.
- **Near-full-scale share:** percentage of samples whose absolute value is at least 0.999 (approximately −0.01 dBFS). This is a threshold indicator, not proof of audible clipping.
- **Zero crossings:** number of adjacent sign transitions in the window. Zero is treated as nonnegative.

The measurement function is independent of the browser interface and has deterministic tests for silence, constant amplitude, sign transitions, threshold behavior, and invalid inputs.

## Run locally

The page uses an ES module and the Web Audio API, so serve it from localhost rather than opening the file directly:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000` in a modern browser. Press **Start tone** to create a sine wave, or choose **Load audio file** to analyze a local file. Adjust the frequency, gain, filter and cutoff. Audio is played locally through the browser.

## Tests

Node.js 20 or later; no installed packages:

```sh
node --test
```

GitHub Actions runs the same test file on Node.js 20 and 22.

## Architecture

- `index.html` contains the dedicated lab interface, canvas renderers and Web Audio graph.
- `metrics.mjs` computes window measurements without browser APIs.
- `metrics.test.mjs` exercises the measurement contract.

Signal path: oscillator or local media element → biquad filter → gain → analyser → local audio output. The analyser window and displayed frequency spectrum are descriptive views of the graph output. Local audio is not uploaded or recorded by this project.

## Scope and limitations

SIGNAL-VISION is an educational signal-processing tool, not a medical, acoustic-compliance, device-calibration or security-analysis system. The 2,048-sample window is short and depends on the browser's sample rate; zero-crossing count is not a pitch estimator. The threshold statistic does not model inter-sample peaks, codec behavior, playback hardware, human perception or downstream clipping. Browser and device implementations of Web Audio can differ. The page has no external API calls, analytics, package dependencies or persistence; hosting still receives ordinary page requests.

## Copyright

© 2026 Puskar (Royalpuskar). No license grant is implied; retain this notice and any third-party notices.
