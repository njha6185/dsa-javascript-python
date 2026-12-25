// Given an array of integers list, return the second largest number in it.
// If the list has fewer than 2 elements, return a message saying the list is too short.

 

// Example 1:

// Input: list = [2,3,4,5,6,7,8,9,10]
// Output: 9
// Example 2:

// Input: list = [1,5,3,4]
// Output: 4
 

// Constraints:

// 2 <= list.length <= 10^4

// Complexity: Time O(n) | Space O(1) | one pass with two trackers; n = list length


const list = [2, 3, 4, 5, 6, 7, 8, 9, 10];

function secondLargestNumber(list){
    if (list.length < 2){
        return "List must contain at least 1 elements";
    }
    let largest =list[0];
    let secondLargest = list[0];

    for (let i in list){
        if(list[i] > largest){
            secondLargest = largest;
            largest = list[i];
        }
    }
    return secondLargest;   
}

console.log(secondLargestNumber(list));