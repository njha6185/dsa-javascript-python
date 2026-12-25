// Write a function to find the longest common prefix string amongst an array of strings.

// If there is no common prefix, return an empty string "".

 

// Example 1:

// Input: strs = ["flower","flow","flight"]
// Output: "fl"
// Example 2:

// Input: strs = ["dog","racecar","car"]
// Output: ""
// Explanation: There is no common prefix among the input strings.
 

// Constraints:

// 1 <= strs.length <= 200
// 0 <= strs[i].length <= 200
// // strs[i] consists of only lowercase English letters if it is non-empty.

// Complexity: Time O(k·p) | Space O(p) | compares column by column; k = number of strings, p = prefix length

/**
 * @param {string[]} strs
 * @return {string}
 */
var longestCommonPrefix = function (strs) {
    let res = ""
    let j=0
    let d=strs[0]
    while (true) {
        for (let i of strs) {
            if(d[j]!=(i[j]||"")) return d.slice(0,j)
        }
        j++
    }
};