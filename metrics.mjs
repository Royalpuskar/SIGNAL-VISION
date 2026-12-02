/**
 * Deterministic measurements for a finite window of normalized audio samples.
 * Values are descriptive diagnostics, not a quality or safety classification.
 */
export function measureSignal(samples) {
  if (samples == null || !Number.isInteger(samples.length) || samples.length === 0) {
    throw new TypeError("samples must be a non-empty array-like value");
  }

  let sumSquares = 0;
  let peak = 0;
  let clipped = 0;
  let zeroCrossings = 0;
  let previous = Number(samples[0]);

  if (!Number.isFinite(previous)) throw new TypeError("samples must be finite numbers");
  sumSquares += previous * previous;
  peak = Math.abs(previous);
  if (peak >= 0.999) clipped++;

  for (let i = 1; i < samples.length; i++) {
    const value = Number(samples[i]);
    if (!Number.isFinite(value)) throw new TypeError("samples must be finite numbers");
    sumSquares += value * value;
    const magnitude = Math.abs(value);
    if (magnitude > peak) peak = magnitude;
    if (magnitude >= 0.999) clipped++;
    if ((previous < 0 && value >= 0) || (previous >= 0 && value < 0)) zeroCrossings++;
    previous = value;
  }

  const rms = Math.sqrt(sumSquares / samples.length);
  const toDbfs = value => value === 0 ? null : 20 * Math.log10(value);
  return {
    sampleCount: samples.length,
    rms,
    peak,
    rmsDbfs: toDbfs(rms),
    peakDbfs: toDbfs(peak),
    clippingPercent: clipped / samples.length * 100,
    zeroCrossings
  };
}
