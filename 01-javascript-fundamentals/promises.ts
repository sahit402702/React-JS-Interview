/**
 * ============================================
 * PROMISES & ASYNC/AWAIT — Deep Dive
 * ============================================
 *
 * Promises represent eventual completion (or failure) of
 * an asynchronous operation and its resulting value.
 *
 * States: pending → fulfilled | rejected
 * Once settled, a promise cannot change state.
 */

// ─────────────────────────────────────────────
// 1. PROMISE BASICS
// ─────────────────────────────────────────────

function fetchUser(id: number): Promise<{ id: number; name: string }> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (id > 0) {
        resolve({ id, name: `User ${id}` });
      } else {
        reject(new Error("Invalid user ID"));
      }
    }, 100);
  });
}

// Chaining
fetchUser(1)
  .then((user) => {
    console.log("User:", user);
    return fetchUser(2);
  })
  .then((user2) => {
    console.log("User 2:", user2);
  })
  .catch((err) => {
    console.error("Error:", err.message);
  })
  .finally(() => {
    console.log("Done fetching users");
  });

// ─────────────────────────────────────────────
// 2. PROMISE COMBINATORS
// ─────────────────────────────────────────────

/**
 * ┌────────────────────┬──────────────────────────────────────────┐
 * │ Method             │ Behavior                                 │
 * ├────────────────────┼──────────────────────────────────────────┤
 * │ Promise.all        │ Resolves when ALL resolve, rejects on    │
 * │                    │ FIRST rejection                          │
 * ├────────────────────┼──────────────────────────────────────────┤
 * │ Promise.allSettled │ Waits for ALL to settle (resolve/reject) │
 * │                    │ Never rejects                            │
 * ├────────────────────┼──────────────────────────────────────────┤
 * │ Promise.race       │ Settles with FIRST settled promise       │
 * ├────────────────────┼──────────────────────────────────────────┤
 * │ Promise.any        │ Resolves with FIRST fulfilled, rejects   │
 * │                    │ only if ALL reject                       │
 * └────────────────────┴──────────────────────────────────────────┘
 */

async function promiseCombinatorsDemo() {
  const fast = new Promise((resolve) => setTimeout(() => resolve("fast"), 100));
  const slow = new Promise((resolve) => setTimeout(() => resolve("slow"), 500));
  const fail = new Promise((_, reject) =>
    setTimeout(() => reject(new Error("fail")), 200)
  );

  // Promise.all — all must succeed
  try {
    const results = await Promise.all([fast, slow]);
    console.log("all:", results); // ["fast", "slow"]
  } catch (e) {
    console.error("all failed");
  }

  // Promise.allSettled — get status of all
  const settled = await Promise.allSettled([fast, slow, fail]);
  console.log("allSettled:", settled);
  // [
  //   { status: 'fulfilled', value: 'fast' },
  //   { status: 'fulfilled', value: 'slow' },
  //   { status: 'rejected', reason: Error('fail') }
  // ]

  // Promise.race — first to settle wins
  const raceResult = await Promise.race([fast, slow]);
  console.log("race:", raceResult); // "fast"

  // Promise.any — first to succeed wins
  const anyResult = await Promise.any([fail, fast, slow]);
  console.log("any:", anyResult); // "fast"
}

// ─────────────────────────────────────────────
// 3. ASYNC / AWAIT
// ─────────────────────────────────────────────

async function getUserWithPosts(userId: number) {
  try {
    const user = await fetchUser(userId);
    console.log("Got user:", user);

    // Parallel fetch (when requests are independent)
    const [posts, comments] = await Promise.all([
      fetchPosts(userId),
      fetchComments(userId),
    ]);

    return { user, posts, comments };
  } catch (error) {
    console.error("Failed:", error);
    throw error; // Re-throw for caller to handle
  }
}

function fetchPosts(userId: number): Promise<string[]> {
  return Promise.resolve([`Post by user ${userId}`]);
}

function fetchComments(userId: number): Promise<string[]> {
  return Promise.resolve([`Comment by user ${userId}`]);
}

// ─────────────────────────────────────────────
// 4. ERROR HANDLING PATTERNS
// ─────────────────────────────────────────────

// Pattern 1: Try/Catch with async/await
async function safeOperation() {
  try {
    const result = await riskyOperation();
    return { data: result, error: null };
  } catch (error) {
    return { data: null, error: error as Error };
  }
}

// Pattern 2: Go-style error handling
async function goStyle<T>(
  promise: Promise<T>
): Promise<[T, null] | [null, Error]> {
  try {
    const data = await promise;
    return [data, null];
  } catch (error) {
    return [null, error as Error];
  }
}

// Usage:
async function goStyleDemo() {
  const [user, error] = await goStyle(fetchUser(1));
  if (error) {
    console.error("Failed:", error.message);
    return;
  }
  console.log("User:", user);
}

function riskyOperation(): Promise<string> {
  return Promise.resolve("success");
}

// ─────────────────────────────────────────────
// 5. IMPLEMENT Promise.all FROM SCRATCH
// ─────────────────────────────────────────────

function myPromiseAll<T>(promises: Promise<T>[]): Promise<T[]> {
  return new Promise((resolve, reject) => {
    if (promises.length === 0) {
      resolve([]);
      return;
    }

    const results: T[] = new Array(promises.length);
    let resolvedCount = 0;

    promises.forEach((promise, index) => {
      Promise.resolve(promise)
        .then((value) => {
          results[index] = value; // Maintain order!
          resolvedCount++;

          if (resolvedCount === promises.length) {
            resolve(results);
          }
        })
        .catch(reject); // First rejection rejects the whole thing
    });
  });
}

// ─────────────────────────────────────────────
// 6. IMPLEMENT Promise.allSettled FROM SCRATCH
// ─────────────────────────────────────────────

type SettledResult<T> =
  | { status: "fulfilled"; value: T }
  | { status: "rejected"; reason: any };

function myPromiseAllSettled<T>(
  promises: Promise<T>[]
): Promise<SettledResult<T>[]> {
  return new Promise((resolve) => {
    if (promises.length === 0) {
      resolve([]);
      return;
    }

    const results: SettledResult<T>[] = new Array(promises.length);
    let settledCount = 0;

    promises.forEach((promise, index) => {
      Promise.resolve(promise)
        .then((value) => {
          results[index] = { status: "fulfilled", value };
        })
        .catch((reason) => {
          results[index] = { status: "rejected", reason };
        })
        .finally(() => {
          settledCount++;
          if (settledCount === promises.length) {
            resolve(results);
          }
        });
    });
  });
}

// ─────────────────────────────────────────────
// 7. RETRY WITH EXPONENTIAL BACKOFF
// ─────────────────────────────────────────────

async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === maxRetries) {
        throw error;
      }

      const delay = baseDelay * Math.pow(2, attempt);
      const jitter = Math.random() * delay * 0.1;
      console.log(
        `Attempt ${attempt + 1} failed, retrying in ${delay + jitter}ms...`
      );
      await new Promise((resolve) => setTimeout(resolve, delay + jitter));
    }
  }

  throw new Error("Unreachable");
}

// Usage:
// const data = await retryWithBackoff(() => fetch('/api/data'), 3, 1000);

// ─────────────────────────────────────────────
// 8. PROMISE POOL (Concurrency Limit)
// ─────────────────────────────────────────────

async function promisePool<T>(
  tasks: (() => Promise<T>)[],
  concurrency: number
): Promise<T[]> {
  const results: T[] = [];
  let index = 0;

  async function runNext(): Promise<void> {
    while (index < tasks.length) {
      const currentIndex = index++;
      results[currentIndex] = await tasks[currentIndex]();
    }
  }

  // Start `concurrency` number of workers
  const workers = Array.from({ length: Math.min(concurrency, tasks.length) }, () =>
    runNext()
  );

  await Promise.all(workers);
  return results;
}

// Usage: Run at most 3 requests at a time
// const tasks = urls.map(url => () => fetch(url).then(r => r.json()));
// const results = await promisePool(tasks, 3);

export {
  fetchUser,
  promiseCombinatorsDemo,
  getUserWithPosts,
  goStyle,
  myPromiseAll,
  myPromiseAllSettled,
  retryWithBackoff,
  promisePool,
};
