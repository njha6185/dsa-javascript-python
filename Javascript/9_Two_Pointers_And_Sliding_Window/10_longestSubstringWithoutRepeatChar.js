// Given a string s, find the length of the longest substring without duplicate characters.

 

// Example 1:

// Input: s = "abcabcbb"
// Output: 3
// Explanation: The answer is "abc", with the length of 3. Note that "bca" and "cab" are also correct answers.
// Example 2:

// Input: s = "bbbbb"
// Output: 1
// Explanation: The answer is "b", with the length of 1.
// Example 3:

// Input: s = "pwwkew"
// Output: 3
// Explanation: The answer is "wke", with the length of 3.
// Notice that the answer must be a substring, "pwke" is a subsequence and not a substring.
 

// Constraints:

// 0 <= s.length <= 105
// s consists of English letters, digits, symbols and spaces.

// Complexity: Time O(n) | Space O(min(n, σ)) | sliding window with a Map of each char's last index; σ = character set size

/**
 * @param {string} s
 * @return {number}
 */
var lengthOfLongestSubstring = function(s) {
    let map=new Map()
    let maxLen=0
    let i=0
    for(let j=0; j<s.length; j++){
        if(map.has(s[j]) && map.get(s[j])>=i){
            i=map.get(s[j])+1
        }
            map.set(s[j],j) 
            maxLen = Math.max( maxLen,j-i+1)
    }
    return maxLen;
};