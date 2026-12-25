// Given two strings needle and haystack, return the index of the first occurrence of needle in haystack, or -1 if needle is not part of haystack.

 

// Example 1:

// Input: haystack = "sadbutsad", needle = "sad"
// Output: 0
// Explanation: "sad" occurs at index 0 and 6.
// The first occurrence is at index 0, so we return 0.
// Example 2:

// Input: haystack = "leetcode", needle = "leeto"
// Output: -1
// Explanation: "leeto" did not occur in "leetcode", so we return -1.
 

// Constraints:

// 1 <= haystack.length, needle.length <= 104
// haystack and needle consist of only lowercase English characters.

// Complexity: Time O(h + n) | Space O(n) | LPS array O(n), then one scan of the haystack O(h)

/**
 * @param {string} haystack
 * @param {string} needle
 * @return {number}
 */
var strStr = function(haystack, needle) {
    let h=haystack.length
    let n =needle.length
    //find lps array for needle
    let i=0
    let j=1
    let lps=[0]
    while(j<n){
        if(needle[i]===needle[j]){
            lps[j]=i+1
            ++i
            ++j
        }
        else{
            if(i===0){
                lps[j]=0
                ++j
            }else{
                i=lps[i-1]
            }
        }
    }
    // console.log(lps)

    // search string using lps, slinding window, i haystack, j needle
    i=j=0
    while(i<h){
        if(haystack[i]===needle[j]){
            ++j
            ++i
        }else{
            if(j===0) i++
            else j=lps[j-1]
        }
        if(j>=n) return i-n
    }
    return -1
};