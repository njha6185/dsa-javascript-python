// Given an array of integers arr and an integer target, return the index of target using linear search (check each element one by one). If target is not present, return -1.

 

// Example 1:

// Input: arr = [4,9,1,0,2], target = 1
// Output: 2
// Example 2:

// Input: arr = [4,9,1,0,2], target = 10
// Output: -1
 

// Constraints:

// 0 <= arr.length <= 10^4

// Complexity: Time O(n) | Space O(1) | checks each element once; n = array length


function linerSearch(arr,target){
    for(let i=0; i<arr.length; i++){
        if(arr[i]===target) return i
    }
    return -1
}

const arr=[4,9,1,0,2]
console.log(linerSearch(arr,10))