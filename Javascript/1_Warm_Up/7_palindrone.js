// Given a non-negative integer num, return true if num is a palindrome, and false otherwise.
// A number is a palindrome when it reads the same forward and backward. Solve it by reversing the digits mathematically (without converting to a string).

 

// Example 1:

// Input: num = 101
// Output: true
// Example 2:

// Input: num = 123
// Output: false
// Example 3:

// Input: num = 1221
// Output: true
 

// Constraints:

// 0 <= num <= 2^31 - 1

// Complexity: Time O(d) | Space O(1) | reverses the number one digit per loop; d = digits in num = O(log num)


const nnumber=101;

function reverseNumber(num){
    let reverse=0;
    while(num>0){
        let rem = num%10
        reverse= reverse*10+rem
        num=Math.floor(num/10)
    }
    return reverse;
}

function isPalindrome(num){
    return num === reverseNumber(num);
}

// console.log(reverseNumber(nnumber), nnumber);
console.log(isPalindrome(nnumber));