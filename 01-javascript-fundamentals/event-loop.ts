/**
 * ============================================
 * EVENT LOOP — Deep Dive
 * ============================================
 *
 * The Event Loop is the mechanism that allows JavaScript to
 * perform non-blocking operations despite being single-threaded.
 *
 * EXECUTION ORDER:
 * 1. Call Stack (synchronous code)
 * 2. Microtask Queue (Promises, queueMicrotask, MutationObserver)
 * 3. Macrotask Queue (setTimeout, setInterval, I/O, UI rendering)
 *
 * After each macrotask, ALL pending microtasks are drained.
 */

// ─────────────────────────────────────────────
// 1. BASIC EVENT LOOP ORDER
// ─────────────────────────────────────────────

function eventLoopBasic() {
  console.log("1. Synchronous — first");

  setTimeout(() => {
    console.log("5. Macrotask (setTimeout) — last");
  }, 0);

  Promise.resolve().then(() => {
    console.log("3. Microtask (Promise.then) — third");
  });

  queueMicrotask(() => {
    console.log("4. Microtask (queueMicrotask) — fourth");
  });

  console.log("2. Synchronous — second");
}

// Output order: 1, 2, 3, 4, 5

// ─────────────────────────────────────────────
// 2. NESTED MICROTASKS & MACROTASKS
// ─────────────────────────────────────────────

function nestedExample() {
  console.log("Start");

  setTimeout(() => {
    console.log("Timeout 1");
    Promise.resolve().then(() => {
      console.log("Promise inside Timeout 1");
    });
  }, 0);

  setTimeout(() => {
    console.log("Timeout 2");
  }, 0);

  Promise.resolve()
    .then(() => {
      console.log("Promise 1");
    })
    .then(() => {
      console.log("Promise 2");
    });

  console.log("End");
}

/**
 * Output:
 * Start
 * End
 * Promise 1
 * Promise 2
 * Timeout 1
 * Promise inside Timeout 1   ← microtask runs before next macrotask
 * Timeout 2
 */

// ─────────────────────────────────────────────
// 3. TRICKY INTERVIEW QUESTION
// ─────────────────────────────────────────────

function trickyQuestion() {
  console.log("script start");

  setTimeout(function () {
    console.log("setTimeout");
  }, 0);

  Promise.resolve()
    .then(function () {
      console.log("promise1");
    })
    .then(function () {
      console.log("promise2");
    });

  console.log("script end");
}

/**
 * Output:
 * script start
 * script end
 * promise1
 * promise2
 * setTimeout
 */

// ─────────────────────────────────────────────
// 4. ASYNC/AWAIT & EVENT LOOP
// ─────────────────────────────────────────────

async function asyncEventLoop() {
  console.log("1");

  const result = await Promise.resolve("2");
  // Everything after `await` is a microtask
  console.log(result);

  console.log("3");
}

function asyncQuestion() {
  console.log("A");
  asyncEventLoop();
  console.log("B");
}

/**
 * Output:
 * A
 * 1
 * B        ← `await` yields control back
 * 2        ← microtask resumes
 * 3
 */

// ─────────────────────────────────────────────
// 5. REAL-WORLD: requestAnimationFrame
// ─────────────────────────────────────────────

/**
 * Rendering pipeline (browser):
 *
 *  ┌──────────┐   ┌───────────┐   ┌─────────────┐   ┌────────┐
 *  │ Macrotask │──▶│ Microtasks│──▶│     rAF      │──▶│ Render │
 *  │  (task)   │   │ (drain)   │   │ (animations) │   │ (paint)│
 *  └──────────┘   └───────────┘   └─────────────┘   └────────┘
 *       │                                                  │
 *       └──────────────── next frame ◀─────────────────────┘
 *
 * rAF callbacks run before the browser paints.
 * This is why rAF is preferred for animations over setTimeout.
 */

// ─────────────────────────────────────────────
// 6. PRACTICAL: BATCH DOM UPDATES
// ─────────────────────────────────────────────

/**
 * Using microtasks to batch updates (similar to React's batching):
 */
function createBatcher<T>() {
  let queue: T[] = [];
  let scheduled = false;

  return {
    add(item: T) {
      queue.push(item);

      if (!scheduled) {
        scheduled = true;
        // Process all items in next microtask
        queueMicrotask(() => {
          const batch = [...queue];
          queue = [];
          scheduled = false;
          console.log("Processing batch:", batch);
        });
      }
    },
  };
}

const batcher = createBatcher<string>();
batcher.add("update-1");
batcher.add("update-2");
batcher.add("update-3");
// All three are processed in a single microtask batch!

// ─────────────────────────────────────────────
// 7. COMPREHENSIVE QUIZ
// ─────────────────────────────────────────────

function ultimateQuiz() {
  console.log("1");

  setTimeout(() => {
    console.log("2");
    Promise.resolve().then(() => console.log("3"));
  }, 0);

  new Promise<void>((resolve) => {
    console.log("4"); // Promise constructor is synchronous!
    resolve();
  }).then(() => {
    console.log("5");
    setTimeout(() => console.log("6"), 0);
  });

  setTimeout(() => console.log("7"), 0);

  console.log("8");
}

/**
 * Output: 1, 4, 8, 5, 2, 3, 7, 6
 *
 * Explanation:
 * Sync: 1, 4 (Promise constructor is sync), 8
 * Microtask: 5
 * Macrotask 1: 2, then microtask 3
 * Macrotask 2: 7
 * Macrotask 3: 6 (scheduled from microtask, so goes to end)
 */

export {
  eventLoopBasic,
  nestedExample,
  trickyQuestion,
  asyncQuestion,
  createBatcher,
  ultimateQuiz,
};
