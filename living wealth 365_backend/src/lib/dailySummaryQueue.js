/**
 * Serializes concurrent JSON counter read-modify-write updates per Bangkok dateKey
 * so simultaneous pageviews or personality completions never overwrite each other.
 * shortcut: single-instance Render process lock; move to Postgres jsonb_set SQL if scaled to multiple instances.
 */

const locks = new Map();

export function withDateLock(dateKey, task) {
  const prev = locks.get(dateKey) || Promise.resolve();
  const next = prev.then(task, task);
  const clear = () => {
    if (locks.get(dateKey) === cleanup) {
      locks.delete(dateKey);
    }
  };
  // Use two-arg .then so cleanup never spawns an unhandled rejection when task throws
  const cleanup = next.then(clear, clear);
  locks.set(dateKey, cleanup);
  return next;
}
