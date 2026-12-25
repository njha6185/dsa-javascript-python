// Given an array of integers arr and an integer target, search for target in arr.
// If target is found, return an object with the element and its index. Otherwise, return { element: null, index: -1 }.

 

// Example 1:

// Input: arr = [4,2,0,10,8], target = 10
// Output: {"element":10,"index":3}
// Example 2:

// Input: arr = [4,2,0,10,8], target = 7
// Output: {"element":null,"index":-1}
 

// Constraints:

// 0 <= arr.length <= 10^4
// If target appears more than once, return the first occurrence.

// Complexity: Time O(n) | Space O(1) | single loop, returns on first match; n = array length


let arr = [4,2,0,10,8,30,5,6,7,9,1,3, -10, 11, 12, 13, 14, 15];

function searchElement(arr, target){
    for (let i=0; i< arr.length; i++){
        if(arr[i]===target){
            return {element: arr[i], index: i};
        }
    }
    return {element: null, index: -1};
}

const result = searchElement(arr, -10);
console.log(result);