import test from "node:test";
import assert from "node:assert/strict";
import { completeEdi, ediFields } from "../src/utils/edi.js";
import { pendingCertificates } from "../src/utils/progress.js";

const declined = {
  gender: "Prefer not to say",
  sexualOrientation: "Prefer not to say",
  ethnicOrigin: "Prefer not to say",
  disability: "Prefer not to say",
};

test("all questions can be declined without supplying a postcode", () => {
  assert.equal(completeEdi(declined), true);
  assert.equal(completeEdi(undefined), false);
  for (const [key, , options] of ediFields) {
    for (const value of options) assert.ok(completeEdi({ ...declined, [key]: value }));
    for (const value of [undefined, "", "invalid"]) {
      assert.equal(completeEdi({ ...declined, [key]: value }), false);
    }
  }
});

test("only eligible, unissued themes need an EDI check, regardless of rating", () => {
  const guides = { a: {}, b: {}, c: {} };
  assert.deepEqual(pendingCertificates({
    incomplete: { guides: { a: {}, b: {} } },
    unrated: { guides },
    rated: { guides, rating: 4 },
    existing: { guides, certificate: { issuedAt: 123 } },
  }), ["unrated", "rated"]);
});
