// Given a binary array nums, return the maximum number of consecutive 1's in the array.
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