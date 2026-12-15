/*
Requirements:
Implement a simplified cold Observable class.

1. constructor(subscribeFn)
   - Accepts a function that receives a subscriber object.
   - Must NOT execute until subscribe() is called.
   - Each subscription executes subscribeFn independently.

2. subscribe(observer)
   - Accepts either:
     a) A function, treated as the next handler.
     b) An object with optional next, error, and complete methods.
   - Starts the observable execution.
   - Returns a subscription object with unsubscribe().

3. subscriber.next(value)
   - Delivers values to the observer's next handler.

4. subscriber.error(err)
   - Calls the observer's error handler and closes the subscription.

5. subscriber.complete()
   - Calls the observer's complete handler and closes the subscription.

6. unsubscribe()
   - Closes the subscription and prevents further notifications.

7. Once closed (error, complete, or unsubscribe):
   - Ignore all subsequent next, error, and complete notifications.
*/

function normalizeSubscriber (subscriber) {
    if(typeof subscriber !== "function") {  
        return subscriber ?? {}
    }
    return {
        next (value) {
            subscriber(value);
        }
    }
}

 class Observable {
  constructor(subscribeFn) {
    this._subscribeFn = subscribeFn;
  }


  subscribe(observer) {
     // cold-meaning the state should reside in the method and not in the central place (member of the class)
     let isClosed = false;

     const normalizedObject = normalizeSubscriber(observer);
     
     const observerWithStates = {
        next (value) {
            if(isClosed) return;
            normalizedObject?.next?.(value);
        },
        
        error () {
            if(isClosed) return;
            normalizedObject?.error?.();

            isClosed = true;
            // further .next() , .complete() , error() aren't executed
        },

        complete () {
             if(isClosed) return;
             normalizedObject?.complete?.();
             isClosed = true;
        }
     }

     // pass this observerWithStates to the subscribe fn
      this._subscribeFn(observerWithStates)

     return {
        unsubscribe () {
            isClosed = true;
        }
     }
  }
}

//------------------------------------------- TEST -------------------------------------------------------------

// Test 1: Basic next with function observer
const obs1 = new Observable((subscriber) => {
  subscriber.next(1);
  subscriber.next(2);
  subscriber.next(3);
});

obs1.subscribe((value) => console.log(value));
// Expected: 1, 2, 3


// Test 2: Object observer with all handlers
const obs2 = new Observable((subscriber) => {
  subscriber.next("Hello");
  subscriber.complete();
});

obs2.subscribe({
  next: (value) => console.log(value),
  error: (err) => console.log("Error:", err),
  complete: () => console.log("Completed"),
});
// Expected: Hello, Completed


// Test 3: Notifications after complete should be ignored
const obs3 = new Observable((subscriber) => {
  subscriber.next(1);
  subscriber.complete();
  subscriber.next(2);
  subscriber.error("Error");
  subscriber.complete();
});

obs3.subscribe({
  next: console.log,
  error: console.error,
  complete: () => console.log("Completed"),
});
// Expected: 1, Completed


// Test 4: Notifications after error should be ignored
const obs4 = new Observable((subscriber) => {
  subscriber.next(1);
  subscriber.error("Something went wrong");
  subscriber.next(2);
  subscriber.complete();
});

obs4.subscribe({
  next: console.log,
  error: (err) => console.log(err),
  complete: () => console.log("Completed"),
});
// Expected: 1, Something went wrong


// Test 5: Unsubscribe stops future notifications
let subscriberRef;

const obs5 = new Observable((subscriber) => {
  subscriberRef = subscriber;
  subscriber.next(1);
});

const sub5 = obs5.subscribe(console.log);

sub5.unsubscribe();
subscriberRef.next(2);
// Expected: 1


// Test 6: Each subscription executes independently
let executions = 0;

const obs6 = new Observable((subscriber) => {
  executions++;
  subscriber.next(executions);
});

obs6.subscribe(console.log);
obs6.subscribe(console.log);
// Expected: 1, 2


// Test 7: Missing optional handlers
const obs7 = new Observable((subscriber) => {
  subscriber.next(1);
  subscriber.error("Failure");
});

obs7.subscribe({
  next: console.log,
});
// Expected: 1 (no crash)


// Test 8: Unsubscribe before asynchronous emission
const obs8 = new Observable((subscriber) => {
  const id = setTimeout(() => {
    subscriber.next("Late value");
  }, 100);

  return () => clearTimeout(id);
});

const sub8 = obs8.subscribe(console.log);
sub8.unsubscribe();
// Expected: No output