// Given an array of integers arr, sort it in ascending order in-place using selection sort.

// For each position i, compare it with every later element and swap whenever a smaller element is found, so the smallest remaining element ends up at position i.

 

// Example 1:

// Input: arr = [7,1,5,4,3,2,23]
// Output: arr = [1,2,3,4,5,7,23]
// Example 2:

// Input: arr = [5,1,4,2,8]
// Output: arr = [1,2,4,5,8]
 

// Constraints:

// 0 <= arr.length <= 10^4

// Complexity: Time O(n^2) | Space O(1) | nested loops in place, no early exit (O(n^2) even when sorted); n = array length


function selectionSort(arr){
    for(let i=0; i<arr.length-1; i++){
        for(let j=i+1; j<arr.length; j++){
            if(arr[i]>arr[j]){
                let temp=arr[i]
                arr[i]=arr[j]
                arr[j]=temp
            }
        }
    }
}

let arr=[7,1,5,4,3,2,23]

selectionSort(arr)
console.log(arr)