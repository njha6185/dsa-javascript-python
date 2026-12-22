// Given a non-empty array of integers nums, every element appears twice except for one. Find that single one.

// You must implement a solution with a linear runtime complexity and use only constant extra space.

const nums = [4, 1, 2, 1, 2];

// var singleNumber = function(nums) {
//     let map= {}
//     for (let i of nums){
//         map[i]=map[i]?map[i]+1:1
//     }
//     for(let j of nums){
//         // console.log(map,j)
//         if(map[j]===1) return j
//     }
// };

// using xor operator
// xor is a bitwise operator that returns 1 if the bits are different and 0 if they are the same.
// also a^a=0 and a^0=a and a^b=b^a 
var singleNumber = function(nums) {
    let ans=0
    for(let i=0; i<nums.length; i++){
        ans^=nums[i]
    }
    return ans
}

console.log(singleNumber(nums));
