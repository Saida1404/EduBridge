/* EduBridge core rules — shared browser logic, covered by automated tests. */
(function (root) {
  "use strict";
  const normalizeEmail = value => String(value || "").trim().toLowerCase();
  const isValidEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizeEmail(value));
  const isValidPassword = value => typeof value === "string" && value.length >= 6;
  const canApplyToTask = (user, task, applications) =>
    Boolean(user && user.role === "student" && task && Array.isArray(applications) &&
      !applications.some(item => item.taskId === task.id && normalizeEmail(item.student) === normalizeEmail(user.email)));
  const canDeleteTask = (user, task) =>
    Boolean(user && task && (user.role === "admin" ||
      (user.role === "company" && normalizeEmail(task.owner) === normalizeEmail(user.email))));
  const normalizeSkills = value => [...new Set(
    (Array.isArray(value) ? value : String(value || "").split(","))
      .map(item => String(item).trim().toLowerCase()).filter(Boolean)
  )];
  const skillMatchScore = (candidateSkills, requiredSkills) => {
    const required = normalizeSkills(requiredSkills);
    if (!required.length) return 0;
    const candidate = new Set(normalizeSkills(candidateSkills));
    return Math.round(required.filter(skill => candidate.has(skill)).length / required.length * 100);
  };
  const isValidTaskInput = task => Boolean(task && String(task.title || "").trim().length >= 3 &&
    String(task.description || "").trim().length >= 10 && String(task.category || "").trim());
  const isAllowedRole = role => role === "student" || role === "company";
  const api = { normalizeEmail, isValidEmail, isValidPassword, canApplyToTask,
    canDeleteTask, normalizeSkills, skillMatchScore, isValidTaskInput, isAllowedRole };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.EduBridgeCore = api;
})(typeof window !== "undefined" ? window : globalThis);
