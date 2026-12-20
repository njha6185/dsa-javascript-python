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