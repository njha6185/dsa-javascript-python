// Given two strings s and t, return true if t is an anagram of s, and false otherwise.

 

// Example 1:

// Input: s = "anagram", t = "nagaram"

// Output: true

// Example 2:

// Input: s = "rat", t = "car"

// Output: false

 

// Constraints:

// 1 <= s.length, t.length <= 5 * 104
// s and t consist of lowercase English letters.

// Complexity: Time O(n) | Space O(1) | letter-count maps, at most 26 letters each; n = string length
 


/**
 * @param {string} s
 * @param {string} t
 * @return {boolean}
 */
var isAnagram = function(s, t) {
    if(s.length!=t.length) return false
    let sMap=new Map()
    let tMap=new Map()
    let a=0
    for(let i=0; i<s.length; i++){
        sMap.set(s[i],(sMap.get(s[i])||0)+1)
        tMap.set(t[i],(tMap.get(t[i])||0)+1)
    }
    for(let [k,v] of sMap){
        if(tMap.get(k)!==v) return false
    }
    return true
};