// Given a non-negative integer n, return n! (n factorial) using recursion.
// n! = n * (n - 1) * ... * 1, and 0! = 1.

 

// Example 1:

// Input: n = 6
// Output: 720
// Explanation: 6 * 5 * 4 * 3 * 2 * 1 = 720
// Example 2:

// Input: n = 0
// Output: 1
 

// Constraints:

// 0 <= n <= 20

// Complexity: Time O(n) | Space O(n) | n recursive calls, call-stack depth n; n = the input number


function factorial(n){
    if(n===0) return 1
    return n*factorial(n-1)
}

console.log(factorial(6))