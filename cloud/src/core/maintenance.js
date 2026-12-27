// Post-commit maintenance must never turn an already-committed business
// mutation into a reported failure. Run every independent task even if earlier
// ones fail, and return the exact failed names so callers can expose a degraded
// maintenance status instead of silently losing the error.
export async function runPostCommit(tasks) {
  const failed = [];
  for (const task of tasks) {
    try {
      const result = await task.run();
      if (result === false) {
        failed.push(task.name);
        console.warn(task.warning || `[maintenance] ${task.name} incomplete after commit`);
      }
    } catch (error) {
      failed.push(task.name);
      console.warn(task.warning || `[maintenance] ${task.name} failed after commit`, error);
    }
  }
  return failed;
}
