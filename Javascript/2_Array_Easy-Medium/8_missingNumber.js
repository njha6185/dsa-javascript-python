// Given an array nums containing n distinct numbers in the range [0, n], return the only number in the range that is missing from the array.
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