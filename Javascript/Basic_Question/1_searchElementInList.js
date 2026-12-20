let arr = [4,2,0,10,8,30,5,6,7,9,1,3, -10, 11, 12, 13, 14, 15];

function searchElement(arr, target){
    for (let i=0; i< arr.length; i++){
        if(arr[i]===target){
            return {element: arr[i], index: i};
        }
    }
    return {element: null, index: -1};
}

const result = searchElement(arr, -10);
console.log(result);