// Given an array nums containing n distinct numbers in the range [0, n], return the only number in the range that is missing from the array.

// Example 1:

// Input: nums = [3,0,1]
// Output: 2

// Example 2:

// Input: nums = [0,1]
// Output: 2

// Example 3:

// Input: nums = [9,6,4,2,3,5,7,0,1]
// Output: 8

// Complexity: Time O(n) | Space O(1) | sums the array and subtracts from n(n+1)/2; n = nums length
const nums = [3, 0, 1];
var missingNumber = function(nums) {
    let n =nums.length
    let sum=0
    let total=n*(n+1)/2
    for(let i=0; i<n; i++){
        sum+=nums[i]
    }   
    return total-sum
};


console.log(missingNumber(nums));