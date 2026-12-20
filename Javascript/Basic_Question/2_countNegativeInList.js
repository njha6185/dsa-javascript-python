const arr = [4,2,0,-10,8,-30,5,6,-7,9,1,3, -10, 11, 12, 13, 14, 15];

function countNegative(arr){
    let count = 0;
    for(let  i in arr){
        if(arr[i]< 0){
            count++;
        }
    }
    return count;
}

const result = countNegative(arr);
console.log(result);