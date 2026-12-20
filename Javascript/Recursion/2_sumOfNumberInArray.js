function sumOfNumberInArray(arr, n){
    // console.log(arr[n], n)
    if(n===0) return arr[0]
    return arr[n]+sumOfNumberInArray(arr, n-1)
}



let arr=[4,7,5,3,2,0,1]
// console.log(sumOfNumberInArray(arr, arr.length-1))

function sumOfAllOddNumber(n){
    // console.log(n)
    let k = arr[n]%2===0?0:arr[n]
    if (n===0) return k
    return k+sumOfAllOddNumber(n-1)
}

console.log(sumOfAllOddNumber(arr.length-1))