// Given an array of integers nums sorted in non-decreasing order, find the starting and ending position of a given target value.

// If target is not found in the array, return [-1, -1].

// You must write an algorithm with O(log n) runtime complexity.

 

// Example 1:

// Input: nums = [5,7,7,8,8,10], target = 8
// Output: [3,4]
// Example 2:

// Input: nums = [5,7,7,8,8,10], target = 6
// Output: [-1,-1]
// Example 3:

// Input: nums = [], target = 0
// Output: [-1,-1]
 

// Constraints:

// 0 <= nums.length <= 105
// -109 <= nums[i] <= 109
// nums is a non-decreasing array.
// -109 <= target <= 109

// Complexity: Time O(log n) | Space O(1) | two binary searches, one for the first and one for the last position

/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
var searchRange = function(nums, target) {
    //first find start point by using B.S.
    let l=0
    let r=nums.length-1
    let ans=[-1,-1]
    while(l<r){
        let m=l+Math.floor((r-l)/2)
        if(target>nums[m]) l=m+1
        else r=m
    }
    if (nums[l]===target) ans[0]=l

    //Then find end point by using another B.S.
    l=0
    r=nums.length-1
    while(l<r){
        let m=l+Math.ceil((r-l)/2)
        if(target<nums[m]) r=m-1
        else l=m
    }
    if (nums[l]===target) ans[1]=l
    return ans
};


// Approach 2
/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
var searchRange = function(nums, target) {
    //first find start point by using B.S.
    let l=0
    let r=nums.length-1
    let ans=[-1,-1]
    while(l<=r){
        let m=l+Math.floor((r-l)/2)
        if(target>nums[m]) l=m+1
        else if(target<nums[m]) r=m-1
        else {
            ans[0]=m
            r=m-1
        }
    }
    // if (nums[l]===target) ans[0]=l

    //Then find end point by using another B.S.
    l=0
    r=nums.length-1
    while(l<=r){
        let m=l+Math.floor((r-l)/2)
        if(target<nums[m]) r=m-1
        else if(target>nums[m]) l=m+1
        else{
            ans[1]=m
            l=m+1
        }
    }
    // if (nums[l]===target) ans[1]=l
    return ans
};
