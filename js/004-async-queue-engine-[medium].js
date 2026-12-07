/*
Async Function Queue — Meta & Uber (Medium)
Problem Statement
Implement a class named AsyncQueue that manages the execution of asynchronous callback functions with a maximum concurrency of 2 and supports both FIFO and LIFO queue processing.
1. Constructor Requirements
- The constructor accepts an optional string argument that determines the order in which queued callbacks are processed.
- The only supported non-empty value is "LIFO".
- If no argument is provided, the default processing order is "FIFO".
2. Process Method Requirements
The process method accepts a single asynchronous function (callback).

Execution rules:
1. If no async functions are currently executing, execute the received callback immediately.
2. If exactly one async function is executing, execute the received callback immediately.
3. If two async functions are already executing, add the received callback to the queue.
4. Whenever an executing function completes, execute the next callback from the queue according to the configured processing order.
3. Queue Management Rules
- Maximum concurrent executions: 2.
- Maximum queue capacity: 6 callbacks.
- If the queue already contains 6 callbacks, discard any additional callbacks.
- When using FIFO, execute the earliest queued callback first.
- When using LIFO, execute the most recently queued callback first.
- If no constructor argument is provided, FIFO must be used regardless of queue size.
*/

// My solution
class AsyncQueue {
  constructor(order = "FIFO") {
     if(order === "FIFO" || order === "LIFO") this.order = order;
     this.scheduleQueue = [];
     this.currentProcessingCount = 0;
     this.maxConcurrentExecution = 2;
     this.maxScheduleQueueCapacity = 6;
  }

  process(callback) {
    // drop the new callback from the execution 
    if(this.scheduleQueue.length >= this.maxScheduleQueueCapacity || typeof callback !== "function") return;
    switch (this.order) {
        case "FIFO" : {
            this.scheduleQueue.push(callback);
            break;
        }
        case "LIFO" : {
            this.scheduleQueue.unshift(callback)
            break;
        }
    }
    
    this.#executor();
  }

  #executor() {
    while(this.currentProcessingCount < this.maxConcurrentExecution && this.scheduleQueue.length > 0) {
            const cb = this.scheduleQueue.shift();
            this.currentProcessingCount++;
            Promise.resolve()
            .then(() => cb())
            .finally(() => {
                this.currentProcessingCount--;
                this.#executor();
            })
            .catch(error => {
                console.error("Task failed:", error);
            });
        } 
    }
}



//----------------------------------- TEST CASES -----------------------------------------------------------

/*
  AsyncQueue - Complete Test Suite

  Assumptions:
  - Maximum concurrency: 2
  - Maximum waiting queue: 6
  - Default: FIFO
  - Optional: LIFO
  - Excess callbacks are dropped
*/

// Helper
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const createTask = (id, delay = 500) => async () => {
  console.log(`Start ${id}`);
  await sleep(delay);
  console.log(`End ${id}`);
};

async function runTest(name, test) {
  console.log(`\n========== ${name} ==========`);
  await test();
  await sleep(1000);
}

// TEST 1: Basic concurrency
async function test1() {
  const queue = new AsyncQueue();

  queue.process(createTask(1, 1000));
  queue.process(createTask(2, 1000));
  queue.process(createTask(3, 1000));
  queue.process(createTask(4, 1000));

  /*
    Expected:
    Start 1
    Start 2
    End 1
    Start 3
    End 2
    Start 4
    End 3
    End 4
  */
}

// TEST 2: FIFO ordering
async function test2() {
  const queue = new AsyncQueue();

  for (let i = 1; i <= 8; i++) {
    queue.process(createTask(i));
  }

  /*
    Expected start order:
    1, 2, 3, 4, 5, 6, 7, 8
  */
}

// TEST 3: LIFO ordering
async function test3() {
  const queue = new AsyncQueue("LIFO");

  for (let i = 1; i <= 8; i++) {
    queue.process(createTask(i));
  }

  /*
    Expected start order:
    1, 2, 8, 7, 6, 5, 4, 3
  */
}

// TEST 4: Queue capacity - overflow
async function test4() {
  const queue = new AsyncQueue();

  for (let i = 1; i <= 10; i++) {
    queue.process(createTask(i, 1000));
  }

  /*
    Expected:
    Tasks 1-8 execute.
    Tasks 9 and 10 are dropped.
  */
}

// TEST 5: Exactly 6 callbacks waiting
async function test5() {
  const queue = new AsyncQueue();

  for (let i = 1; i <= 8; i++) {
    queue.process(createTask(i, 500));
  }

  /*
    Expected:
    All 8 tasks execute.
    2 running + 6 waiting.
  */
}

// TEST 6: LIFO with overflow
async function test6() {
  const queue = new AsyncQueue("LIFO");

  for (let i = 1; i <= 12; i++) {
    queue.process(createTask(i, 500));
  }

  /*
    Expected start order:
    1, 2, 8, 7, 6, 5, 4, 3

    Dropped:
    9, 10, 11, 12
  */
}

// TEST 7: Different completion times
async function test7() {
  const queue = new AsyncQueue();

  queue.process(createTask(1, 3000));
  queue.process(createTask(2, 1000));
  queue.process(createTask(3, 1000));
  queue.process(createTask(4, 1000));

  /*
    Expected:
    Start 1
    Start 2
    End 2
    Start 3
    End 3
    Start 4
    End 1
    End 4
  */
}

// TEST 8: Rejected promise
async function test8() {
  const queue = new AsyncQueue();

  queue.process(async () => {
    console.log("Task 1 started");
    throw new Error("Task 1 failed");
  });

  queue.process(async () => {
    console.log("Task 2 started");
    await sleep(500);
    console.log("Task 2 completed");
  });

  queue.process(async () => {
    console.log("Task 3 started");
    console.log("Task 3 completed");
  });

  /*
    Expected:
    Task 1 started
    Task 2 started
    Task 3 started
    Task 3 completed
    Task 2 completed

    Rejection must not block the queue.
  */
}

// TEST 9: Synchronous exception
async function test9() {
  const queue = new AsyncQueue();

  queue.process(() => {
    console.log("Task 1");
    throw new Error("Sync failure");
  });

  queue.process(async () => console.log("Task 2"));
  queue.process(async () => console.log("Task 3"));

  /*
    Expected:
    Task 1
    Task 2
    Task 3

    Queue must continue after synchronous failure.
  */
}

// TEST 10: Empty queue followed by new callback
async function test10() {
  const queue = new AsyncQueue();

  queue.process(async () => {
    console.log("Task A");
  });

  await sleep(1000);

  queue.process(async () => {
    console.log("Task B");
  });

  /*
    Expected:
    Task A
    Task B

    Task B executes immediately.
  */
}

// TEST 11: Single callback
async function test11() {
  const queue = new AsyncQueue();

  queue.process(async () => {
    console.log("Only task executed");
  });

  /*
    Expected:
    Only task executed
  */
}

// TEST 12: Invalid callback
async function test12() {
  const queue = new AsyncQueue();

  queue.process(null);
  queue.process(undefined);
  queue.process("invalid");
  queue.process(123);

  queue.process(async () => {
    console.log("Valid task executed");
  });

  /*
    Expected:
    Valid task executed

    Invalid callbacks are ignored.
  */
}

// TEST 13: FIFO with more than 3 waiting callbacks
async function test13() {
  const queue = new AsyncQueue();

  for (let i = 1; i <= 8; i++) {
    queue.process(createTask(i, 500));
  }

  /*
    Expected start order:
    1, 2, 3, 4, 5, 6, 7, 8

    Default must remain FIFO.
  */
}

// TEST 14: Reuse after queue becomes empty
async function test14() {
  const queue = new AsyncQueue();

  queue.process(async () => {
    await sleep(300);
    console.log("First batch");
  });

  await sleep(1000);

  queue.process(async () => {
    console.log("Second batch");
  });

  /*
    Expected:
    First batch
    Second batch
  */
}

// RUN ALL TESTS SEQUENTIALLY
async function runAllTests() {
  const tests = [
    test1,
    test2,
    test3,
    test4,
    test5,
    test6,
    test7,
    test8,
    test9,
    test10,
    test11,
    test12,
    test13,
    test14
  ];

  for (let i = 0; i < tests.length; i++) {
    await runTest(`TEST ${i + 1}`, tests[i]);
  }

  console.log("\n========== ALL TESTS FINISHED ==========");
}

runAllTests();
