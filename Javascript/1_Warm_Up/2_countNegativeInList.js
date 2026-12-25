// Given an array of integers arr, return the number of negative numbers in it.

 

// Example 1:

// Input: arr = [4,-2,0,-10,8]
// Output: 2
// Example 2:

// Input: arr = [1,2,3]
// Output: 0
 

// Constraints:

// 0 <= arr.length <= 10^4
// 0 is not a negative number.

// Complexity: Time O(n) | Space O(1) | one pass over the array counting negatives; n = array length


const arr = [4,2,0,-10,8,-30,5,6,-7,9,1,3, -10, 11, 12, 13, 14, 15];

function countNegative(arr){
    let count = 0;
    for(let  i in arr){
        if(arr[i]< 0){
            count++;
        }
    }
    return count;
}

const result = countNegative(arr);
console.log(result);