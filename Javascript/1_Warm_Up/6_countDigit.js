// Given a positive integer number, return how many digits it has.

 

// Example 1:

// Input: number = 4535
// Output: 4
// Example 2:

// Input: number = 7
// Output: 1
 

// Constraints:

// 1 <= number <= 2^31 - 1

// Complexity: Time O(d) | Space O(1) | divides by 10 until 0; d = digits in the number = O(log number)


let number= 4535

function countDigit(number){
    let count =0;

    while(number>0){
        number=Math.floor(number/10);
        // console.log(number, count)
        count++;
    }
    return count;
}

console.log(countDigit(number));