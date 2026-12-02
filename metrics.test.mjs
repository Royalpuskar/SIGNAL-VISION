import test from "node:test";
import assert from "node:assert/strict";
import { measureSignal } from "./metrics.mjs";

test("silence has zero level and no crossings", () => {
  const m = measureSignal(new Float32Array(4));
  assert.equal(m.rms, 0);
  assert.equal(m.peak, 0);
  assert.equal(m.rmsDbfs, null);
  assert.equal(m.peakDbfs, null);
  assert.equal(m.clippingPercent, 0);
  assert.equal(m.zeroCrossings, 0);
});

test("constant amplitude has expected RMS and peak", () => {
  const m = measureSignal([0.5, 0.5, 0.5, 0.5]);
  assert.equal(m.rms, 0.5);
  assert.equal(m.peak, 0.5);
  assert.ok(Math.abs(m.rmsDbfs - (-6.020599913)) < 1e-8);
  assert.equal(m.zeroCrossings, 0);
});

test("balanced bipolar samples cross zero at each sign transition", () => {
  const m = measureSignal([1, -1, 1, -1]);
  assert.equal(m.zeroCrossings, 3);
});

test("zero is treated as nonnegative for crossing count", () => {
  assert.equal(measureSignal([-1, 0, 1, 0, -1]).zeroCrossings, 2);
});

test("clipping estimate includes samples at or beyond the threshold", () => {
  const m = measureSignal([0, 0.998, 0.999, -1, 1.2]);
  assert.equal(m.clippingPercent, 60);
  assert.ok(m.peakDbfs > 0);
});

test("rejects empty and non-finite windows", () => {
  assert.throws(() => measureSignal([]), TypeError);
  assert.throws(() => measureSignal([0, Number.NaN]), TypeError);
  assert.throws(() => measureSignal([Infinity]), TypeError);
});
