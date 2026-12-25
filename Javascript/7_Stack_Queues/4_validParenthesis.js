// Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.

// An input string is valid if:

// Open brackets must be closed by the same type of brackets.
// Open brackets must be closed in the correct order.
// Every close bracket has a corresponding open bracket of the same type.
 

// Example 1:

// Input: s = "()"

// Output: true

// Example 2:

// Input: s = "()[]{}"

// Output: true

// Example 3:

// Input: s = "(]"

// Output: false

// Example 4:

// Input: s = "([])"

// Output: true

// Example 5:

// Input: s = "([)]"

// Output: false

 

// Constraints:

// 1 <= s.length <= 104
// s consists of parentheses only '()[]{}'.

// Complexity: Time O(n) | Space O(n) | one pass with a stack; n = string length

/**
 * @param {string} s
 * @return {boolean}
 */
var isValid = function(s) {
    let data=[]
    let m={
        "(":")", "{":"}", "[":"]"
    }
    for(let i of s){
        if(m[i]){
            data.push(m[i])
        }else{
            let p=data.pop()
            if(p!==i) return false
        }
    }
    return data.length===0 && true
};