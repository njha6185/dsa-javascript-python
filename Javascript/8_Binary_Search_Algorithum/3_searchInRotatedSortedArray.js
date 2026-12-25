// There is an integer array nums sorted in ascending order (with distinct values).

// Prior to being passed to your function, nums is possibly left rotated at an unknown index k (1 <= k < nums.length) such that the resulting array is [nums[k], nums[k+1], ..., nums[n-1], nums[0], nums[1], ..., nums[k-1]] (0-indexed). For example, [0,1,2,4,5,6,7] might be left rotated by 3 indices and become [4,5,6,7,0,1,2].

// Given the array nums after the possible rotation and an integer target, return the index of target if it is in nums, or -1 if it is not in nums.

// You must write an algorithm with O(log n) runtime complexity.

 

// Example 1:

// Input: nums = [4,5,6,7,0,1,2], target = 0
// Output: 4
// Example 2:

// Input: nums = [4,5,6,7,0,1,2], target = 3
// Output: -1
// Example 3:

// Input: nums = [1], target = 0
// Output: -1
 

// Constraints:

// 1 <= nums.length <= 5000
// -104 <= nums[i] <= 104
// All values of nums are unique.
// nums is an ascending array that is possibly rotated.
// -104 <= target <= 104

// Complexity: Time O(log n) | Space O(1) | picks the sorted half each step; n = array length


/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number}
 */
var search = function (nums, target) {
    let l = 0
    let r = nums.length - 1
    while (l <= r) {
        let m = Math.floor((l + r) / 2)
        if(target===nums[m]) return m
        //is left sorted
        if (nums[m] >= nums[l]) {
            // check if number lies in sorted side or not (if target is greater or equal than left and smaller or equal than mid then it is sorted side)
            if (target >= nums[l] && target <= nums[m]) {
                r = m - 1
            } else {
                l = m + 1
            }
        } else { // right sorted nums[m]<nums[r]
            // check if number lies in sorted side or not (if target is less or equal than right and greater or equal than mid then it is sorted side)
            if (target >= nums[m] && target <= nums[r]) {
                l = m + 1
            } else {
                r = m - 1
            }
        }
    }
    return -1
};