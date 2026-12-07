// Medium - Uber, Meta
/*
Requirements:
Implement a Pub-Sub / Event Emitter pattern with the following methods:

1. subscribe(name, callback)
   - Subscribe to an event with the given name.
   - Invoke the callback whenever the event is published.
   - Return an object containing remove() to unsubscribe.

2. subscribeOnce(name, callback)
   - Subscribe to an event that should invoke the callback only once.
   - Automatically unsubscribe after the first invocation.

3. subscribeOnceAsync(name)
   - Subscribe to an event and return a Promise.
   - Resolve the Promise with the event data when the event is published.
   - The subscription should be removed after the first invocation.

4. publish(name, data)
   - Publish an event with the given name.
   - Pass data to all registered callbacks for that event.
   - One-time subscriptions must not be invoked more than once.

5. publishAll(name)
   - Publish all registered events.
   - Pass the event data to their respective callbacks.
   - One-time subscriptions must not be invoked more than once.
*/


class PubSub {
  constructor() {
    this.subscribeOnceMap = new Map();
    this.subscribeOnceAsyncMap = new Map();
    this.subscribeMap = new Map();
  }

  subscribe(name, callback) {
     if(!name || typeof callback !== "function") return;

     if(!this.subscribeMap.has(name))
        this.subscribeMap.set(name , [callback]); 
     else this.subscribeMap.set(
        name,
        [...this.subscribeMap.get(name) , callback])

     return {
       remove : () => {
          this.subscribeMap.set(name , 
         [...this.subscribeMap.get(name).filter(cb => cb !== callback)])
       }
     }
  }

  subscribeOnce(name, callback) {
   if(!name || typeof callback !== "function") return;

    if(!this.subscribeOnceMap.has(name)) {
        this.subscribeOnceMap.set(name , [callback])
    }

    else this.subscribeOnceMap.set(
        name,
        [...this.subscribeOnceMap.get(name) , callback]
    )
  }

  subscribeOnceAsync(name) {
     if(!name) return;

     let resolveCb = undefined;
     const promise = new Promise((resolve , _reject) => {
         resolveCb = resolve;
     })

     this.subscribeOnceAsyncMap.set(name , resolveCb);

     return promise;
  }

  publish(name, data) {
    // publish the events
    if(!name) return;

    if(this.subscribeOnceMap.has(name)) {
        const callbacks = this.subscribeOnceMap.get(name);

        // envoked only once
        this.subscribeOnceMap.set(name , []);

        callbacks.forEach(cb => {
             try {
                cb(data);
             } catch(error) {
                 console.log("publising failed in one of the event handler");
             }
        })
    }

    if(this.subscribeMap.has(name)) {
        this.subscribeMap.get(name).forEach(cb => {
             try {
                cb(data);
             } catch(error) {
                 console.log("publising failed in one of the event handler");
             }
        })
    }

    if(this.subscribeOnceAsyncMap.has(name)) {
      const resolveCb = this.subscribeOnceAsyncMap.get(name);
      this.subscribeOnceAsyncMap.set(name , undefined);
      resolveCb?.(data);
    }
  }

  publishAll(data) {
   for(const [key , value] of this.subscribeMap.entries()) {
       value.forEach(cb => {
            try {
               cb(data);
            } catch(error) {
               console.log("publishing failed in one of the event handler")
            }
       })
   }

   for(const [key , value] of this.subscribeOnceMap.entries()) {
      this.subscribeOnceMap.set(key , []);

      value.forEach(cb => {
         try {
            cb(data);
         } catch(error) {
            console.log("publishing failed in one of the event handler");
         }
      })
   }

   for(const [key , resolveCb] of this.subscribeOnceAsyncMap.entries()) {
       try {
          resolveCb?.(data);
       } catch(error) {
          console.log("publishing failed in one of the event handler");
       }

       this.subscribeOnceAsyncMap.set(key , undefined);
   }
  }
}


//---------------------------- TEST -------------------------------------------------------------

const pubsub = new PubSub();
// 1. Basic subscribe and publish
let result1 = null;

pubsub.subscribe("message", (data) => {
  result1 = data;
});

pubsub.publish("message", "Hello");

console.assert(result1 === "Hello", "Test 1 failed");


// 2. Multiple subscribers to the same event
let count = 0;

pubsub.subscribe("notification", () => count++);
pubsub.subscribe("notification", () => count++);

pubsub.publish("notification", { id: 1 });

console.assert(count === 2, "Test 2 failed");


// 3. Unsubscribe
let count2 = 0;

const subscription = pubsub.subscribe("update", () => count2++);

pubsub.publish("update", "first");
subscription.remove();
pubsub.publish("update", "second");

console.assert(count2 === 1, "Test 3 failed");


// 4. Subscribe once
let count3 = 0;

pubsub.subscribeOnce("login", () => count3++);

pubsub.publish("login", "first");
pubsub.publish("login", "second");

console.assert(count3 === 1, "Test 4 failed");


// 5. Subscribe once async
async function testAsync() {
  const promise = pubsub.subscribeOnceAsync("data");

  pubsub.publish("data", { value: 42 });

  const result = await promise;

  console.assert(result.value === 42, "Test 5 failed");
}

testAsync();


// 6. Publish all
let count4 = 0;
let count5 = 0;

pubsub.subscribe("event1", () => count4++);
pubsub.subscribe("event2", () => count5++);

pubsub.publishAll();

console.assert(count4 === 1, "Test 6a failed");
console.assert(count5 === 1, "Test 6b failed");