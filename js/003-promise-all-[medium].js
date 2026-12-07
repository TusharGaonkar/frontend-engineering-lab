/*
A page might need user details, recent posts, and tags from three endpoints before rendering. Starting those requests without waiting for one another avoids unnecessary sequential delays, but the caller still needs a way to know when all the data is ready.
Promise.all() combines multiple values or promises into one promise, preserving input order in its fulfilled results.
Implement your own version of Promise.all, called promiseAll, except that the function takes an array instead of a generic iterable.
*/

Promise.myAll = function (iterable) {
    if(!Array.isArray(iterable)) {
        throw new TypeError("Arguments must be an array");
    }

    if(iterable.length === 0) {
        return Promise.resolve([]);
    }

    let completedTasks = 0;
    const results = [];


    return new Promise((resolve , reject) => {
        iterable.forEach((item , idx) => {
            // handle promise/non-promise value using Promise.resolve()
            Promise.resolve(item).then(result => {
                results[idx] = result;
                if(++completedTasks === iterable.length) resolve(results);
            }).catch(reject)
        })
    })
}



//--------------------------------- Test cases ------------------------------------------------
// Passed :)

// 1. Mixed values and promises
Promise.myAll([
    10,
    Promise.resolve(20),
    30
]).then(console.log);
// [10, 20, 30]


// 2. Preserve original order despite different resolution times
Promise.myAll([
    new Promise(resolve => setTimeout(() => resolve("A"), 3000)),
    new Promise(resolve => setTimeout(() => resolve("B"), 1000)),
    Promise.resolve("C")
]).then(console.log);
// ["A", "B", "C"]


// 3. Reject if any promise rejects
Promise.myAll([
    Promise.resolve(10),
    Promise.reject("Something went wrong"),
    Promise.resolve(30)
]).catch(console.error);
// "Something went wrong"


// 4. Empty array
Promise.myAll([]).then(console.log);
// []