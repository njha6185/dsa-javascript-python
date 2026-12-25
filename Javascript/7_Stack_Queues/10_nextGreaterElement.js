// Given a circular integer array nums (i.e., the next element of nums[nums.length - 1] is nums[0]), return the next greater number for every element in nums.

// The next greater number of a number x is the first greater number to its traversing-order next in the array, which means you could search circularly to find its next greater number. If it doesn't exist, return -1 for this number.

 

// Example 1:

// Input: nums = [1,2,1]
// Output: [2,-1,2]
// Explanation: The first 1's next greater number is 2; 
// The number 2 can't find next greater number. 
// The second 1's next greater number needs to search circularly, which is also 2.
// Example 2:

// Input: nums = [1,2,3,4,3]
// Output: [2,3,4,-1,4]
 

// Constraints:

// 1 <= nums.length <= 104
// -109 <= nums[i] <= 109

// Complexity: Time O(n) | Space O(n) | loops 2n times with i % n and a monotonic stack; n = array length

/**
 * @param {number[]} nums
 * @return {number[]}
 */
var nextGreaterElements = function(nums) {
    let newN=[...nums,...nums] //[1,2,1,1,2,1]
    let s=[] //
    let res=Array(newN.length-1).fill(-1) // -1,2,2,-1,-1
    for(let i=newN.length-1; i>=0; i--){
        while(s.length){
            let top=s[s.length-1]
            if(top>newN[i]){
                res[i]=top
                break
            }else{
                s.pop()
            }
        }
        s.push(newN[i])
    }

    return res.slice(0,nums.length)
};


var nextGreaterElements = function(nums) {
    let newN=[...nums] //[1,2,1,1,2,1]
    let n=nums.length
    let s=[] //
    let res=Array(n).fill(-1) // -1,2,2,-1,-1
    for(let i=(2*newN.length)-1; i>=0; i--){
        while(s.length){
            let top=s[s.length-1]
            if(top>newN[i%n]){
                res[i%n]=top
                break
            }else{
                s.pop()
            }
        }
        s.push(newN[i%n])
    }

    return res
};