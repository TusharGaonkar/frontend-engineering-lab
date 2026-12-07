/*
## Promise Scheduler - Hard - Rippling, Meta (concurrency test)

Implement a Promise Scheduler that manages an array of asynchronous tasks.

### Requirements
  - Execute tasks sequentially using`run()`.
- Support pausing execution using`pause()`, allowing the current task to finish before stopping.
- Resume execution from the next unexecuted task when `run()` is called again.
- Provide execution status through`getState()`.
- Execute all remaining unexecuted tasks concurrently using`runAllUnexecutedFunctions()`.
- Prevent duplicate task execution and handle invalid task inputs.

### Method Return Values

  | Method | Expected return |
| ---| ---|
| `constructor(tasks)` | Scheduler instance |
| `run()` | `Promise<void>` |
| `pause()` | `Promise<void>` |
| `getState()` | `{ currentIndex, total, isPaused }` |
| `runAllUnexecutedFunctions()` | `Promise<void>` |

### Input Validation
  - `tasks` must be an array.
- Every element must be a function.
*/

// ----------------------------------- My Solution ------------------------------------------------------
class PromiseScheduler {
  constructor(tasks) {
    if(!Array.isArray(tasks)) throw new Error();
    if (tasks.some(task => typeof task !== "function")) {
      throw new TypeError("Every task must be a function");
    }

    this.tasks = [...tasks];
    this.currentIndex = 0;
    this.total = this.tasks.length;
    this.isPaused = true;
    this.isRunning = false;
    this.currentTaskPromise = null;
  }

  async run() {
    if (this.isRunning) return;

    this.isPaused = false;
    this.isRunning = true;

    try {
      for (let idx = this.currentIndex; idx < this.total; idx++) {
        this.currentTaskPromise = this.tasks[idx]?.();

        await this.currentTaskPromise;

        this.currentIndex++;
        this.currentTaskPromise = null;

        if (this.isPaused) return;
      }
    } finally {
      this.isRunning = false;
      this.isPaused = true;
    }
  }

  async pause() {
    this.isPaused = true;

    if (this.currentTaskPromise) {
      await this.currentTaskPromise;
    }
  }

  getState() {
    return {
      currentIndex: this.currentIndex,
      total: this.total,
      isPaused: this.isPaused
    }
  }


  async runAllUnexecutedFunctions() {
    if (this.isRunning) return;

    // for(let idx = this.currentIndex ; idx <= this.total ; idx++) {
    //    Promise.resolve().then(async () => {
    //        await this.tasks[idx]?.();
    //    })
    // }
    this.isRunning = true;
    this.isPaused = false;

    try {
      await Promise.all(this.tasks.slice(this.currentIndex).map((task) => task()));
      this.currentIndex = this.total;
    }
    finally {
      this.isPaused = true;
      this.isRunning = false;
    }
  }
}


// ---------------------------------Test cases-----------------------------------------------------------
const results = [];

const scheduler = new PromiseScheduler([
  () => results.push("task1"),
  () => new Promise(resolve => {
    results.push("task2-start");

    setTimeout(() => {
      results.push("task2-end");
      resolve();
    }, 1000);
  }),
  () => results.push("task3")
]);

const execution = scheduler.run();

setTimeout(() => scheduler.pause(), 300);

await execution;

console.log(results);

// ["task1", "task2-start", "task2-end"]