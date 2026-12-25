// Given a positive integer n, return the sum of the first n natural numbers (1 + 2 + ... + n) using recursion.

 

// Example 1:

// Input: n = 5
// Output: 15
// Explanation: 1 + 2 + 3 + 4 + 5 = 15
// Example 2:

// Input: n = 1
// Output: 1
 

// Constraints:

// 1 <= n <= 1000

// Complexity: Time O(n) | Space O(n) | n recursive calls, so call-stack depth n; n = the input number


function sumOfFirstNNumber(n) {
    if(n===1) return 1;
    return n+sumOfFirstNNumber(n-1);
}

const n=5;
console.log(sumOfFirstNNumber(n));