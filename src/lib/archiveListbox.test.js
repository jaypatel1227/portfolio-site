import { it } from "node:test";
import assert from "node:assert/strict";
import { nextOptionIndex } from "./archiveListbox.ts";

void it("moves focus with the arrow keys, Home and End without passing the bounds", () => {
  assert.equal(nextOptionIndex("ArrowDown", 0, 4), 1);
  assert.equal(nextOptionIndex("ArrowDown", 3, 4), 3);
  assert.equal(nextOptionIndex("ArrowUp", 0, 4), 0);
  assert.equal(nextOptionIndex("ArrowUp", 2, 4), 1);
  assert.equal(nextOptionIndex("Home", 2, 4), 0);
  assert.equal(nextOptionIndex("End", 0, 4), 3);
  assert.equal(nextOptionIndex("ArrowDown", 0, 0), undefined);
  assert.equal(nextOptionIndex("Enter", 0, 4), undefined);
});
