class MyPromise {
    constructor(cb) {
    this.state = "pending";
    this.value = undefined;
    this.handlers = [];

    const resolve = (value) => this.#settle("fulfilled", value);
    const reject = (reason) => this.#settle("rejected", reason);

    try {
        cb(resolve, reject);
    } catch (error) {
        reject(error);
    }
  }

  #settle(state , result) {
    // can't settle a promise multiple times 
    // basically 
     
    /*
     new MyPromise ((resolve , reject) => {
        resolve("pass");    // settled
        reject ("fail"); // ignored   
     })
    */
    if(this.state !== "pending") return;
     this.state = state;
     this.value = result;

     // start executing the handler array now
     this.#processHandlers();
  } 


  #processHandlers () {
    if(this.state === "pending") return;

    // push each handler to the microtask queue
    // executeHandler -> handles how to process these individual handlers
    this.handlers.forEach((handler) => {
        queueMicrotask(() => {
            this.#executeHandler(handler);
        })

        // edge case
        /*
         cont p1 = new MyPromise((resovle , reject) => {
            "pending state"
            resolve("passed");
            
            // state changed to "fulfilled"
         }).then(console.log)
         {
         
            huge delay processing these code portion
         
         }
         const p2 = new MyPromise((resolve , reject) => {
            // fulfilled here already when we hit here let's assume
            // resetting the scheduled handler's is important after initial processing
            p1.then((result) => resolve(result));
         })
        */
        this.handlers = []
    })
  }


  #executeHandler(handler) {
        // const p2 = p1.then(value => value * 2);
        // necessary controls needed resolve, reject to execute the chain 
        // p1 -> p2 (resolved by p1(result of onFullfiled/rejected) 
        // now the p2's internal handlers start executing
        /*
         {
            onFulfilled: value => value * 2,
            onRejected: undefined,
            resolve: p2Resolve,
            reject: p2Reject
         }
        */

        const {
            onFulfilled,
            onRejected,
            resolveNext,
            rejectNext
        } = handler

        const callback = this.state === "fulfilled" ? onFulfilled : onRejected;

        if(!callback) {
            if(this.state === "fulfilled") resolveNext(this.value);
            else if (this.state === "rejected") rejectNext(this.value);
            return;
            // p1.then().then().then(console.log) // edge case
            // p1.then().catch(console.error);
        }

        try {
            const result = callback(this.value);
            resolveNext(result);
        } catch (error) {
            rejectNext(error);
        }
  }

   then(onFulfilled , onRejected) {
        return new MyPromise((resolve , reject) => {
            const handler = {
                onFulfilled,
                onRejected,
                resolveNext : resolve,
                rejectNext : reject,
            }

            this.handlers.push(handler);

            // extremely important edge case
            // "pending" -> handled by this #settle
            // image already its settled, and later we register then no method triggers the execution now
            // manually call the handler again
            this.#processHandlers();

        })
   }

   catch(onRejected) {
     // same as then, shorthand syntax
        return this.then(undefined , onRejected);
   }

   finally (callback) {
        return this.then (
            value => {
                 if(callback) callback(value);
            },
            error => {
                if(callback) callback(value);
                throw(error);
            }
        )
   }

}


//---------------------------------------------------------------------------------------------
// Test Cases
// Passed :)
const p1 = new MyPromise((resolve , reject) => {
    console.log("Started");
    setTimeout(resolve , 10000);
})

p1.then((value) => {
    console.log("Got into the promise chain");
    console.log(value);

    return value * 2;
});

p1.then(() => console.log("third"));


//Error
const p2 = new MyPromise((resolve , reject) => {
    console.log("second promise started")
    setTimeout(reject , 20000);
}) 

p2.then().catch(error => console.log("something went wrong" , error));