// Given two strings s1 and s2, return true if s2 contains a permutation of s1, or false otherwise.

// In other words, return true if one of s1's permutations is the substring of s2.

 

// Example 1:

// Input: s1 = "ab", s2 = "eidbaooo"
// Output: true
// Explanation: s2 contains one permutation of s1 ("ba").
// Example 2:

// Input: s1 = "ab", s2 = "eidboaoo"
// Output: false
 

// Constraints:

// 1 <= s1.length, s2.length <= 104
// s1 and s2 consist of lowercase English letters.

// Complexity: Time O(n + 26·m) | Space O(1) | fixed window over s2 with a 26-letter compare per step; n = s1.length, m = s2.length

/**
 * @param {string} s1
 * @param {string} s2
 * @return {boolean}
 */
var checkInclusion = function (s1, s2) {
    let hash1 = Array(26).fill(0)
    let hash2W = Array(26).fill(0)
    let wLength = s1.length
    for (let k = 0; k < wLength; k++) {
        ++hash1[s1.charCodeAt(k) - 97]
        ++hash2W[s2.charCodeAt(k) - 97]
    }

    let i = 0
    let j = wLength - 1
    while (j < s2.length) {
        if (isHashEqual(hash1, hash2W)) return true
        else {
            --hash2W[s2.charCodeAt(i) - 97]
            ++i
            ++j
            ++hash2W[s2.charCodeAt(j) - 97]
        }
    }
    return false
};

function isHashEqual(hash1, hash2) {
    for (let i = 0; i < 26; i++) {
        if (hash1[i] != hash2[i]) return false
    }
    return true
}