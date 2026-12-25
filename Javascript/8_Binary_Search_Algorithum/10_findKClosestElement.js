// Given a sorted integer array arr, two integers k and x, return the k closest integers to x in the array. The result should also be sorted in ascending order.

// An integer a is closer to x than an integer b if:

// |a - x| < |b - x|, or
// |a - x| == |b - x| and a < b
 

// Example 1:

// Input: arr = [1,2,3,4,5], k = 4, x = 3

// Output: [1,2,3,4]

// Example 2:

// Input: arr = [1,1,2,3,4,5], k = 4, x = -1

// Output: [1,1,2,3]

 

// Constraints:

// 1 <= k <= arr.length
// 1 <= arr.length <= 104
// arr is sorted in ascending order.
// -104 <= arr[i], x <= 104

// Complexity: Time O(log n + k) | Space O(k) | binary search for the window start, then slice k elements (the result)

/**
 * @param {number[]} arr
 * @param {number} k
 * @param {number} x
 * @return {number[]}
 */
var findClosestElements = function (arr, k, x) {
    let l = 0
    let r = arr.length - 1
    while (l < r) {
        let m = l + Math.floor((r - l) / 2)
        if (arr[m] === arr[m + k]) {
            if (arr[m] < x) l = m + 1   // both values below x, so move right
            else r = m                  // both at or above x, so stay left
        } else if (Math.abs(arr[m + k] - x) < Math.abs(arr[m] - x)) l = m + 1
        else r = m
    }
    return arr.slice(l, l + k)
};