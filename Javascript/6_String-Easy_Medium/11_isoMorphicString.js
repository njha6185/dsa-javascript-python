
// Given two strings s and t, determine if they are isomorphic.

// Two strings s and t are isomorphic if the characters in s can be replaced to get t.

// All occurrences of a character must be replaced with another character while preserving the order of characters. No two characters may map to the same character, but a character may map to itself.

 

// Example 1:

// Input: s = "egg", t = "add"

// Output: true

// Explanation:

// The strings s and t can be made identical by:

// Mapping 'e' to 'a'.
// Mapping 'g' to 'd'.
// Example 2:

// Input: s = "f11", t = "b23"

// Output: false

// Explanation:

// The strings s and t can not be made identical as '1' needs to be mapped to both '2' and '3'.

// Example 3:

// Input: s = "paper", t = "title"

// Output: true

 

// Constraints:

// 1 <= s.length <= 5 * 104
// t.length == s.length
// s and t consist of any valid ascii character.

// Complexity: Time O(n) | Space O(1) | two maps character to character, bounded by the character set; n = string length

var isIsomorphic = function(s, t) {
    if(s.length!=t.length) return false
    let r=new Map()
    let s1=new Set()
    let s2=new Set()
    let k=""
    for(let i=0; i<s.length; i++){
        r.set(s[i],t[i])
        s1.add(t[i])
        s2.add(s[i])
    }
    for(let i=0; i<s.length; i++){
        k+=r.get(s[i])
    }
    return k===t && s1.size===s2.size
};


var isIsomorphic = function(s, t) {
    if(s.length!=t.length) return false
    let m1=new Map()
    let m2=new Map()
    for(let i=0; i<s.length; i++){
        if((m1.has(s[i]) && m1.get(s[i])!=t[i]) || (m2.has(t[i]) && m2.get(t[i])!=s[i]) ) return false
        m1.set(s[i],t[i])
        m2.set(t[i],s[i])
    }
    
    return true
};