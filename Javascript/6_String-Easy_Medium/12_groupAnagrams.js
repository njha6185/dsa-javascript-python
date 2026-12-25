// Given an array of strings strs, group the anagrams together. You can return the answer in any order.

 

// Example 1:

// Input: strs = ["eat","tea","tan","ate","nat","bat"]

// Output: [["bat"],["nat","tan"],["ate","eat","tea"]]

// Explanation:

// There is no string in strs that can be rearranged to form "bat".
// The strings "nat" and "tan" are anagrams as they can be rearranged to form each other.
// The strings "ate", "eat", and "tea" are anagrams as they can be rearranged to form each other.
// Example 2:

// Input: strs = [""]

// Output: [[""]]

// Example 3:

// Input: strs = ["a"]

// Output: [["a"]]

 

// Constraints:

// 1 <= strs.length <= 104
// 0 <= strs[i].length <= 100
// strs[i] consists of lowercase English letters.

// Complexity: Time O(k·L log L) | Space O(k·L) | sorts each of k words (length up to L) to make its key; the map stores all words

/**
 * @param {string[]} strs
 * @return {string[][]}
 */
var groupAnagrams = function(strs) {
    let m=new Map()
    for(let i of strs){
        let k=i.split("").sort().join("")
        if(!m.has(k)){
            m.set(k,[i])
        }else{
            m.get(k).push(i)
        }
    }
    return [...m.values()]
};

var groupAnagrams = function(strs) {
    let m=new Map()
    for(let i of strs){
        
        let feq=Array(26).fill(0)
        for(let j of i){
            let index=j.charCodeAt()-"a".charCodeAt()
            feq[index]+=1
        }
        let key=""
        for(let k=0; k<26; k++){
            key=key+"#"+feq[k]
        }

        if(!m.has(key)){
            m.set(key,[i])
        }else{
            m.get(key).push(i)
        }
    }
    return [...m.values()]
};