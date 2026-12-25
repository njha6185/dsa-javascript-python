// Given an array of integers arr, sort it in ascending order in-place using insertion sort.

// Take each element and insert it into its correct position in the already-sorted part on its left, shifting larger elements one step right.

 

// Example 1:

// Input: arr = [7,1,5,4,3,2,23]
// Output: arr = [1,2,3,4,5,7,23]
// Example 2:

// Input: arr = [5,1,4,2,8]
// Output: arr = [1,2,4,5,8]
 

// Constraints:

// 0 <= arr.length <= 10^4

// Complexity: Time O(n^2) | Space O(1) | shifts larger elements right in place; O(n) on sorted input; n = array length


function insertionSort(arr){
    for(let i=1; i<arr.length; i++){
        let val=arr[i]
        let valindex=i
        for(let j=i-1; j>=0; j-- ){
            if(val<arr[j]){
                arr[j+1]=arr[j]
                valindex=j
            }else{
                break
            }
        }
        arr[valindex]=val
    }
}

let arr=[7,1,5,4,3,2,23]

insertionSort(arr)
console.log(arr)