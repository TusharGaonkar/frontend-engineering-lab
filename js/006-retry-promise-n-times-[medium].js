// Easy - Medium - Google
/*
Requirements:
Implement a retry function with the following signature:

retry(fn, retries, data, successCallback, errorCallback)

1. fn
   - The function to execute.
   - It accepts data, successCallback and errorCallback.

2. retries
   - Maximum number of retry attempts if fn fails.
   - Retry only when errorCallback is triggered.

3. data
   - Data passed to fn on every attempt.

4. successCallback
   - Invoked when fn succeeds.

5. errorCallback
   - Invoked when fn fails after all retry attempts are exhausted.

   - Ensure retries are performed only when an error occurs.
*/

// thought of a recursive solution
function retry(fn, retries, data, successCallback, errorCallback) {
    if (retries < 0) {
        errorCallback();
        return;
    }

    fn(
        data,
        successCallback,
        () => {
            retry(
                fn,
                retries - 1,
                data,
                successCallback,
                errorCallback
            );
        }
    );
}

// ----------------------------------  TEST ---------------------------------------------------
// 1. Succeeds on the first attempt
let attempts1 = 0;
let success1 = false;
let error1 = false;

retry(
    (data, success, error) => {
        attempts1++;
        success(data);
    },
    3,
    "Hello",
    (result) => {
        success1 = result === "Hello";
    },
    () => {
        error1 = true;
    }
);

console.assert(attempts1 === 1);
console.assert(success1 === true);
console.assert(error1 === false);


// 2. Fails once, succeeds on second attempt
let attempts2 = 0;
let success2 = false;
let error2 = false;

retry(
    (data, success, error) => {
        attempts2++;

        if (attempts2 === 1) error("Failed");
        else success(data);
    },
    3,
    "Success",
    (result) => {
        success2 = result === "Success";
    },
    () => {
        error2 = true;
    }
);

console.assert(attempts2 === 2);
console.assert(success2 === true);
console.assert(error2 === false);


// 3. Fails twice, succeeds on third attempt
let attempts3 = 0;
let success3 = false;

retry(
    (data, success, error) => {
        attempts3++;

        if (attempts3 < 3) error("Failed");
        else success(data);
    },
    3,
    "Success",
    (result) => {
        success3 = result === "Success";
    },
    () => {
        console.assert(false, "Should not fail");
    }
);

console.assert(attempts3 === 3);
console.assert(success3 === true);


// 4. All attempts fail
let attempts4 = 0;
let finalError4 = false;

retry(
    (data, success, error) => {
        attempts4++;
        error("Failed");
    },
    3,
    "Test",
    () => {
        console.assert(false, "Should not succeed");
    },
    () => {
        finalError4 = true;
    }
);

console.assert(attempts4 === 4);
console.assert(finalError4 === true);


// 5. Zero retries: initial attempt still happens
let attempts5 = 0;
let finalError5 = false;

retry(
    (data, success, error) => {
        attempts5++;
        error("Failed");
    },
    0,
    "Test",
    () => {
        console.assert(false, "Should not succeed");
    },
    () => {
        finalError5 = true;
    }
);

console.assert(attempts5 === 1);
console.assert(finalError5 === true);


// 6. Zero retries, but initial attempt succeeds
let attempts6 = 0;
let success6 = false;

retry(
    (data, success, error) => {
        attempts6++;
        success(data);
    },
    0,
    "Hello",
    (result) => {
        success6 = result === "Hello";
    },
    () => {
        console.assert(false, "Should not fail");
    }
);

console.assert(attempts6 === 1);
console.assert(success6 === true);


// 7. Data is passed unchanged on every attempt
let receivedData = [];
let attempts7 = 0;

retry(
    (data, success, error) => {
        attempts7++;
        receivedData.push(data);

        if (attempts7 < 3) error("Failed");
        else success(data);
    },
    3,
    { id: 123 },
    () => {},
    () => {}
);

console.assert(receivedData.length === 3);
console.assert(receivedData.every(data => data.id === 123));