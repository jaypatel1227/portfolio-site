import { it } from "node:test";
import assert from "node:assert/strict";
import { advance, buildBudget } from "./work.ts";

void it("budgets a bounded slice even if rendering starves native idle callbacks", () => {
  const idle = (didTimeout, ms) => ({ didTimeout, timeRemaining: () => ms });
  assert.equal(buildBudget(idle(false, 2)), 2);
  assert.equal(buildBudget(idle(false, 50)), 5);
  assert.equal(buildBudget(idle(true, 0)), 5);
  assert.equal(buildBudget(), 5);
});

void it("does not start or resume a work step after its deadline", () => {
  let steps = 0;
  function* build() { steps++; yield; steps++; return "built"; }
  const work = build();
  assert.equal(advance(work, performance.now()).done, false);
  assert.equal(steps, 0);
  assert.deepEqual(advance(work, Infinity), { done: true, value: "built" });
  assert.equal(steps, 2);
});
