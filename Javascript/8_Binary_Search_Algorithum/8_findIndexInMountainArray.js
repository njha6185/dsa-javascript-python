// You are given an integer mountain array arr of length n where the values increase to a peak element and then decrease.

// Return the index of the peak element.

// Your task is to solve it in O(log(n)) time complexity.

 

// Example 1:

// Input: arr = [0,1,0]

// Output: 1

// Example 2:

// Input: arr = [0,2,1,0]

// Output: 1

// Example 3:

// Input: arr = [0,10,5,2]

// Output: 1

 

// Constraints:

// 3 <= arr.length <= 105
// 0 <= arr[i] <= 106
// arr is guaranteed to be a mountain array.

// Complexity: Time O(log n) | Space O(1) | binary search on arr[m] > arr[m-1]; n = array length
/**
 * @param {number[]} arr
 * @return {number}
 */
var peakIndexInMountainArray = function(arr) {
    let l=0
    let r=arr.length-1
    while(l<r){
        let m=l+Math.ceil((r-l)/2)
        if(arr[m]>arr[m-1]) l=m
        else r=m-1
    }
    return l
};