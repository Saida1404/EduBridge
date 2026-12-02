const test = require("node:test");
const assert = require("node:assert/strict");
const core = require("../amaliyot_platforma_updated/edubridge-core.js");

test("email is normalized", () => assert.equal(core.normalizeEmail("  STUDENT@EXAMPLE.COM "), "student@example.com"));
test("valid email accepted", () => assert.equal(core.isValidEmail("saida@example.uz"), true));
test("malformed email rejected", () => assert.equal(core.isValidEmail("not-an-email"), false));
test("password minimum length enforced", () => {
  assert.equal(core.isValidPassword("123456"), true);
  assert.equal(core.isValidPassword("12345"), false);
});
test("only students can apply", () => {
  assert.equal(core.canApplyToTask({role:"student",email:"s@x.uz"},{id:1},[]), true);
  assert.equal(core.canApplyToTask({role:"company",email:"c@x.uz"},{id:1},[]), false);
});
test("duplicate application is blocked case-insensitively", () => {
  assert.equal(core.canApplyToTask({role:"student",email:"S@X.UZ"},{id:1},[{taskId:1,student:"s@x.uz"}]), false);
});
test("company cannot delete another company's task", () => {
  assert.equal(core.canDeleteTask({role:"company",email:"a@x.uz"},{owner:"b@x.uz"}), false);
  assert.equal(core.canDeleteTask({role:"company",email:"a@x.uz"},{owner:"a@x.uz"}), true);
});
test("administrator can delete a task", () => {
  assert.equal(core.canDeleteTask({role:"admin",email:"admin@x.uz"},{owner:"b@x.uz"}), true);
});
test("skill matching returns percentage and removes duplicates", () => {
  assert.equal(core.skillMatchScore(["HTML","CSS","html"],["html","css","js"]), 67);
});
test("task validation checks title, description and category", () => {
  assert.equal(core.isValidTaskInput({title:"Web loyiha",description:"Kichik veb loyiha ishlab chiqish",category:"IT"}), true);
  assert.equal(core.isValidTaskInput({title:"A",description:"qisqa",category:""}), false);
});
test("registration role allow-list rejects unknown roles", () => {
  assert.equal(core.isAllowedRole("student"), true);
  assert.equal(core.isAllowedRole("admin"), false);
});
