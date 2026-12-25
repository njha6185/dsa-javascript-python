// Given an array of integers arr, sort it in ascending order in-place using bubble sort.

// Repeatedly compare adjacent elements and swap them if they are in the wrong order. Stop early if a full pass makes no swaps.

 

// Example 1:

// Input: arr = [7,1,5,4,3,2,23]
// Output: arr = [1,2,3,4,5,7,23]
// Example 2:

// Input: arr = [5,1,4,2,8]
// Output: arr = [1,2,4,5,8]
 

// Constraints:

// 0 <= arr.length <= 10^4

// Complexity: Time O(n^2) | Space O(1) | nested passes in place; early exit gives O(n) on sorted input; n = array length


function bubbleSort(arr){
    for(let i=0; i<arr.length; i++){
        let allNotSorted=true
        for(let j=0; j<arr.length-i; j++){
            if( arr[j] > arr[j+1] ){
                let temp=arr[j]
                arr[j]=arr[j+1]
                arr[j+1]=temp
                allNotSorted=false
            }
        }
        if (allNotSorted) break
    }
}

let arr=[1,2,4,5]

bubbleSort(arr)
console.log(arr)