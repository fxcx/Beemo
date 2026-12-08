import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DODECA_FINAL_AT,
  METATRON_DURATION,
  METATRON_STAGES,
  getStaticTime,
  getSpinAtTime,
  getTimelineStage,
  getTimelineTime,
} from "../tools/logo/metatron-timeline.ts";

test("the sequence ends at the dodecahedron and holds there when looping is disabled", () => {
  assert.equal(METATRON_STAGES.at(-1), "Dodecaedro");
  assert.equal(METATRON_STAGES.includes("Cubo de Metatrón"), false);
  assert.equal(getTimelineTime(METATRON_DURATION, false), DODECA_FINAL_AT);
});

test("the sequence loops back to the point when looping is enabled", () => {
  assert.equal(getTimelineTime(METATRON_DURATION, true), 0);
});

test("the dodecahedron holds before a smooth transition back to the point", () => {
  assert.equal(getTimelineStage(DODECA_FINAL_AT), METATRON_STAGES.length - 1);
  assert.equal(getTimelineStage(METATRON_DURATION - 0.01), 0);
});

test("the logo keeps rotating throughout the timeline", () => {
  assert.notEqual(getSpinAtTime(0).rotationY, getSpinAtTime(1).rotationY);
  assert.notEqual(getSpinAtTime(0).rotationX, getSpinAtTime(5).rotationX);
});

test("static-time resolution respects explicit staticAt values", () => {
  assert.equal(getStaticTime(2, false), 2);
  assert.equal(getStaticTime(undefined), undefined);
});
