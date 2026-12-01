(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.CodeQuestProgress = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const XP_PER_QUESTION = 10;

  function normalizeXp(value, maxXp) {
    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed < 0) return 0;
    return Math.min(parsed, maxXp);
  }

  function normalizeEarned(value, questionCount) {
    if (!Array.isArray(value) || !Number.isSafeInteger(questionCount) || questionCount < 0) {
      return [];
    }

    return [...new Set(value.filter((index) =>
      Number.isSafeInteger(index) && index >= 0 && index < questionCount
    ))].sort((a, b) => a - b);
  }

  function loadProgress(storage, questionCount) {
    const count = Number.isSafeInteger(questionCount) && questionCount > 0 ? questionCount : 0;
    const maxXp = count * XP_PER_QUESTION;
    let storedXp = null;
    let storedEarned = null;

    try {
      storedXp = storage.getItem("cqXP");
    } catch (_) {
      // Storage can be unavailable in private or restricted browser contexts.
    }

    try {
      storedEarned = storage.getItem("cqEarned");
    } catch (_) {
      // Continue with an empty progress record when storage is unavailable.
    }

    let parsedEarned = [];
    try {
      parsedEarned = JSON.parse(storedEarned || "[]");
    } catch (_) {
      parsedEarned = [];
    }

    const earned = normalizeEarned(parsedEarned, count);
    const xp = Math.max(normalizeXp(storedXp, maxXp), earned.length * XP_PER_QUESTION);
    return { xp, earned };
  }

  function saveProgress(storage, progress, questionCount) {
    const count = Number.isSafeInteger(questionCount) && questionCount > 0 ? questionCount : 0;
    const maxXp = count * XP_PER_QUESTION;
    const earned = normalizeEarned(progress && progress.earned, count);
    const xp = Math.max(normalizeXp(progress && progress.xp, maxXp), earned.length * XP_PER_QUESTION);

    try {
      storage.setItem("cqXP", String(xp));
      storage.setItem("cqEarned", JSON.stringify(earned));
      return true;
    } catch (_) {
      return false;
    }
  }

  return { loadProgress, saveProgress, normalizeEarned, normalizeXp };
});
