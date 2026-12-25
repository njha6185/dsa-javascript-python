// Given a binary array nums, return the maximum number of consecutive 1's in the array.

// Example 1:

// Input: nums = [1,1,0,1,1,1]
// Output: 3

// Example 2:

// Input: nums = [1,0,1,1,0,1]
// Output: 2

// Complexity: Time O(n) | Space O(1) | one pass with a running count; n = nums length
const nums = [1, 1, 0, 1, 1, 1];
var findMaxConsecutiveOnes = function(nums) {
    let maxNum=0;
    let count=0
    for(let i=0; i<nums.length; i++){
        if(nums[i]===0){
            count=0
        }else{
            count++
        }
        maxNum=Math.max(maxNum,count)
    }
    return maxNum
};

console.log(findMaxConsecutiveOnes(nums));  