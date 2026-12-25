// Given an array of integers arr, return a new array with the elements sorted in ascending order using merge sort.

// Split the array into two halves, sort each half recursively, then merge the two sorted halves into one sorted array.

 

// Example 1:

// Input: arr = [8,4,5,6,9,1,3,16]
// Output: [1,3,4,5,6,8,9,16]
// Example 2:

// Input: arr = []
// Output: []
 

// Constraints:

// 0 <= arr.length <= 10^5

// Complexity: Time O(n log n) | Space O(n) | log n levels of splitting, O(n) merge work per level; slices and merged arrays use O(n); n = array length


const arr=[8,4,5,6,9,1,3,16]

function merge2SortedArray(arr1,arr2){
    let res=[]
    let n1=0;
    let n2=0;
    for(let i=0; i<arr1.length+arr2.length; i++){
        if(n2>=arr2.length || (n1<arr1.length && arr1[n1]<arr2[n2])){
            res.push(arr1[n1++])
        }else{
            res.push(arr2[n2++])
        }
    }
    return res
}

function mergeSort(arr){
    if (arr.length<=1) return arr
    let mid=Math.floor(arr.length/2)
    let leftSortedArray=mergeSort(arr.slice(0, mid))
    let rightSortedArray=mergeSort(arr.slice(mid, arr.length))
    return merge2SortedArray(leftSortedArray, rightSortedArray)
}

console.log(mergeSort(arr))