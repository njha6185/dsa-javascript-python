
// Balanced strings are those that have an equal quantity of 'L' and 'R' characters.

// Given a balanced string s, split it into some number of substrings such that:

// Each substring is balanced.
// Return the maximum number of balanced strings you can obtain.

 

// Example 1:

// Input: s = "RLRRLLRLRL"
// Output: 4
// Explanation: s can be split into "RL", "RRLL", "RL", "RL", each substring contains same number of 'L' and 'R'.
// Example 2:

// Input: s = "RLRRRLLRLL"
// Output: 2
// Explanation: s can be split into "RL", "RRRLLRLL", each substring contains same number of 'L' and 'R'.
// Note that s cannot be split into "RL", "RR", "RL", "LR", "LL", because the 2nd and 5th substrings are not balanced.
// Example 3:

// Input: s = "LLLLRRRR"
// Output: 1
// Explanation: s can be split into "LLLLRRRR".
 

// Constraints:

// 2 <= s.length <= 1000
// s[i] is either 'L' or 'R'.
// s is a balanced string.

// Complexity: Time O(n) | Space O(1) | one pass with a running balance counter; n = string length


var balancedStringSplit = function(s) {
    let bCount=0
    let balance=0
    // let fMap= new Map()
    // for(let i of s){
    //     fMap.set(i, (fMap.get(i)||0)+1 )
    //     if(fMap.get('R') === fMap.get('L')){
    //         bCount++
    //         fMap.clear();
    //     }
    // }
    for(let i of s){
        i==='R'?balance++:balance--
        if(balance===0) bCount++
    }
    return bCount
};