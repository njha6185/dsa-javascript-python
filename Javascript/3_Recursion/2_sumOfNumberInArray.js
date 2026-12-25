// Part 1: Given a non-empty array of integers arr and an index n (start with n = arr.length - 1), return the sum of arr[0..n] using recursion.
// Part 2: Using the same idea, return the sum of all odd numbers in the array using recursion.

 

// Example 1 (sum of all numbers):

// Input: arr = [4,7,5,3,2,0,1], n = 6
// Output: 22
// Example 2 (sum of all numbers):

// Input: arr = [10], n = 0
// Output: 10
// Example 3 (sum of odd numbers):

// Input: arr = [4,7,5,3,2,0,1]
// Output: 16
// Explanation: 7 + 5 + 3 + 1 = 16
 

// Constraints:

// 1 <= arr.length <= 1000
// 0 <= n < arr.length

// Complexity: Time O(n) | Space O(n) | one call per index, call-stack depth n; n = array length


function sumOfNumberInArray(arr, n){
    // console.log(arr[n], n)
    if(n===0) return arr[0]
    return arr[n]+sumOfNumberInArray(arr, n-1)
}



let arr=[4,7,5,3,2,0,1]
// console.log(sumOfNumberInArray(arr, arr.length-1))

function sumOfAllOddNumber(n){
    // console.log(n)
    let k = arr[n]%2===0?0:arr[n]
    if (n===0) return k
    return k+sumOfAllOddNumber(n-1)
}

console.log(sumOfAllOddNumber(arr.length-1))