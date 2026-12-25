// Given a non-empty array of integers arr, return the largest number in it.

 

// Example 1:

// Input: arr = [4,2,0,10,8,30,5]
// Output: 30
// Example 2:

// Input: arr = [-5,-2,-9]
// Output: -2
 

// Constraints:

// 1 <= arr.length <= 10^4

// Complexity: Time O(n) | Space O(1) | one pass tracking the max; n = array length


const arr = [4,2,0,10,8,30,5,6,7,9,1,3, -10, 11, 12, 13, 14, 15];

function largestNumber(arr){
    let largest = arr [0];
    for (let i in arr){
        if(arr[i]>largest){
            largest = arr[i]
        }
    }
    return largest;
}

const result = largestNumber(arr);
console.log(result);