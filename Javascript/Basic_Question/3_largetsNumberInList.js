const arr = [4,2,0,10,8,30,5,6,7,9,1,3, -10, 11, 12, 13, 14, 15];

function largestNumber(arr){
    let largest = arr [0];
    for (let i in arr){
        if(arr[i]>largest){
            largest = arr[i]
        }
    }
    return largest;
}

const result = largestNumber(arr);
console.log(result);