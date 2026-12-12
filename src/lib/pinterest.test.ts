import assert from "node:assert/strict";
import test from "node:test";
import { isPinterestCreatedPin } from "./pinterest";

test("Pinterest feed includes only owned Pins that are not saves of another Pin", () => {
  assert.equal(isPinterestCreatedPin({ is_owner: true, parent_pin_id: null }), true);
  assert.equal(isPinterestCreatedPin({ is_owner: true }), true);
  assert.equal(isPinterestCreatedPin({ is_owner: false, parent_pin_id: null }), false);
  assert.equal(isPinterestCreatedPin({ is_owner: true, parent_pin_id: "123" }), false);
  assert.equal(isPinterestCreatedPin({ parent_pin_id: null }), false);
});
