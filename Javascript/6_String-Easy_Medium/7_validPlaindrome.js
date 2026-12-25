// A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward. Alphanumeric characters include letters and numbers.

// Given a string s, return true if it is a palindrome, or false otherwise.

 

// Example 1:

// Input: s = "A man, a plan, a canal: Panama"
// Output: true
// Explanation: "amanaplanacanalpanama" is a palindrome.
// Example 2:

// Input: s = "race a car"
// Output: false
// Explanation: "raceacar" is not a palindrome.
// Example 3:

// Input: s = " "
// Output: true
// Explanation: s is an empty string "" after removing non-alphanumeric characters.
// Since an empty string reads the same forward and backward, it is a palindrome.

// Complexity: Time O(n) | Space O(n) | builds a cleaned lowercase copy, then two pointers; n = string length

/**
 * @param {string} s
 * @return {boolean}
 */
var isPalindrome = function(s) {
    s=s.toLowerCase()
    let newS=""
    for(i=0; i<s.length; i++){
        if(s[i].match(/[a-z0-9]/)){
            newS+=s[i]
        }
    }
    let f=0
    let e=newS.length-1
    console.log("newS",newS.length)
    while(f<e){
        if(newS[f]!=newS[e]) return false
        f++
        e--
    }
    return true
};

 /**
 * @param {string} s
 * @return {boolean}
 */
var isPalindrome = function (s) {
    s = s.toLowerCase()
    let f = 0
    let e = s.length - 1
    while (f < e) {
        if (!s[f].match(/[a-z0-9]/)) f++
        else if (!s[e].match(/[a-z0-9]/)) e--
        else if (s[f] != s[e]) {
            return false
        }
        else {
            f++
            e--
        }
    }
    return true
};