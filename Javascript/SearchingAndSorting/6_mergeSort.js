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