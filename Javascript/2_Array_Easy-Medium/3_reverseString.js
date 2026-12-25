// Write a function that reverses a string. The input string is given as an array of characters s.

// You must do this by modifying the input array in-place with O(1) extra memory.

// Example 1:

// Input: s = ["h","e","l","l","o"]
// Output: ["o","l","l","e","h"]

// Example 2:

// Input: s = ["H","a","n","n","a","h"]
// Output: ["h","a","n","n","a","H"]

// Complexity: Time O(n) | Space O(1) | two pointers swap toward the middle, n/2 swaps; n = array length

const s = ["h", "e", "l", "l", "o"];

var reverseString = function(s) {
    let start=0;
    let end = s.length-1;
    while(start<end){
        let temp=s[start]
        s[start++]=s[end]
        s[end--]=temp
    }
};

reverseString(s);
console.log(s);
