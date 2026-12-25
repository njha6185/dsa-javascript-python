// You are given a string s and an integer k. You can choose any character of the string and change it to any other uppercase English character. You can perform this operation at most k times.

// Return the length of the longest substring containing the same letter you can get after performing the above operations.

 

// Example 1:

// Input: s = "ABAB", k = 2
// Output: 4
// Explanation: Replace the two 'A's with two 'B's or vice versa.
// Example 2:

// Input: s = "AABABBA", k = 1
// Output: 4
// Explanation: Replace the one 'A' in the middle with 'B' and form "AABBBBA".
// The substring "BBBB" has the longest repeating letters, which is 4.
// There may exists other ways to achieve this answer too.
 

// Constraints:

// 1 <= s.length <= 10^5
// s consists of only uppercase English letters.
// 0 <= k <= s.length

// Complexity: Time O(n·σ) | Space O(σ) | max and sum over the counts map each step; σ = distinct letters (≤ 26), so about O(n)

/**
 * @param {string} s
 * @param {number} k
 * @return {number}
 */
var characterReplacement = function (s, k) {
    let i = 0
    let map = new Map()
    let maxSubstring = 0
    for (let j = 0; j < s.length; j++) {
        //add element to map with frequency
        map.set(s[j], (map.get(s[j]) || 0) + 1)
        //check if window is valid or not
        let maxFreq = Math.max(...map.values())
        let totalFreq = Math.sumPrecise(map.values())
        if (totalFreq - maxFreq > k) {
            // In case on invalid window either reduce it one by one or in one go via while loop
            // while (totalFreq - maxFreq > k) {
            map.set(s[i], (map.get(s[i]) || 0) - 1)
            ++i
            // maxFreq = Math.max(map.values())
            // totalFreq = Math.sumPrecise(map.values())
            // }
        }
        maxSubstring = Math.max(maxSubstring, j - i + 1)
    }
    return maxSubstring
};