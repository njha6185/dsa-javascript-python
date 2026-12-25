// Given a non-negative integer x, return the square root of x rounded down to the nearest integer. The returned integer should be non-negative as well.

// You must not use any built-in exponent function or operator.

// For example, do not use pow(x, 0.5) in c++ or x ** 0.5 in python.
 

// Example 1:

// Input: x = 4
// Output: 2
// Explanation: The square root of 4 is 2, so we return 2.
// Example 2:

// Input: x = 8
// Output: 2
// Explanation: The square root of 8 is 2.82842..., and since we round it down to the nearest integer, 2 is returned.
 

// Constraints:

// 0 <= x <= 231 - 1

// Complexity: Time O(log x) | Space O(1) | binary search over [2, x/2]; x = the input number
/**
 * @param {number} x
 * @return {number}
 */

// Best way to find mid is start+(right-start)/2

var mySqrt = function(x) {
    if(x<2) return x
    let start=2
    let end=Math.floor(x/2)

    while(start<=end){
        let mid=Math.floor(start+(end-start)/2)
        let expectedSqr=mid*mid
        if(expectedSqr<x) start=mid+1
        else if(expectedSqr>x) end=mid-1
        else return mid
    }
    return end
};