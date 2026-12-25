// Given an integer array nums, return all the triplets [nums[i], nums[j], nums[k]] such that i != j, i != k, and j != k, and nums[i] + nums[j] + nums[k] == 0.

// Notice that the solution set must not contain duplicate triplets.

 

// Example 1:

// Input: nums = [-1,0,1,2,-1,-4]
// Output: [[-1,-1,2],[-1,0,1]]
// Explanation: 
// nums[0] + nums[1] + nums[2] = (-1) + 0 + 1 = 0.
// nums[1] + nums[2] + nums[4] = 0 + 1 + (-1) = 0.
// nums[0] + nums[3] + nums[4] = (-1) + 2 + (-1) = 0.
// The distinct triplets are [-1,0,1] and [-1,-1,2].
// Notice that the order of the output and the order of the triplets does not matter.
// Example 2:

// Input: nums = [0,1,1]
// Output: []
// Explanation: The only possible triplet does not sum up to 0.
// Example 3:

// Input: nums = [0,0,0]
// Output: [[0,0,0]]
// Explanation: The only possible triplet sums up to 0.
 

// Constraints:

// 3 <= nums.length <= 3000
// -105 <= nums[i] <= 105

// Complexity: Time O(n^2) | Space O(1) extra | sort, then a two-pointer pass for each i; result list not counted

/**
 * @param {number[]} nums
 * @return {number[][]}
 */
var threeSum = function(nums) {
    let arr=nums.sort((a,b)=>a-b)
    let ans=[]
    for(let i=0; i<nums.length; i++){
        if(arr[i]!==arr[i-1]){
            twoSum(arr,i,ans)
        }
    }
    return ans
};

function twoSum(arr,x,ans){
    let i=x+1
    let j=arr.length-1
    while(i<j){
        let sum=arr[i]+arr[j]+arr[x]
        if(sum>0) j--
        else if(sum<0) i++
        else{
            ans.push([arr[i],arr[j],arr[x]])
            i++
            j--
            while(i<j && arr[i]===arr[i-1]) ++i
        }
    }
}