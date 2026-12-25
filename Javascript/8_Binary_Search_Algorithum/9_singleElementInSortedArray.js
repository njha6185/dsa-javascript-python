// You are given a sorted array consisting of only integers where every element appears exactly twice, except for one element which appears exactly once.

// Return the single element that appears only once.

// Your solution must run in O(log n) time and O(1) space.

 

// Example 1:

// Input: nums = [1,1,2,3,3,4,4,8,8]
// Output: 2
// Example 2:

// Input: nums = [3,3,7,7,10,11,11]
// Output: 10
 

// Constraints:

// 1 <= nums.length <= 105
// 0 <= nums[i] <= 105

// Complexity: Time O(log n) | Space O(1) | binary search using the index parity of pairs; n = array length

/**
 * @param {number[]} nums
 * @return {number}
 */
var singleNonDuplicate = function(nums) {
    let l=0
    let r= nums.length-1
    while(l<r){
        let m=l+Math.floor((r-l)/2)
        if(m%2===0){
            if (nums[m+1]!==nums[m]) r=m
            else l=m+1
        }
        else if(m%2!==0){
            if (nums[m+1]!==nums[m]) l=m+1
            else r=m
        }
    }
    return nums[l]
};