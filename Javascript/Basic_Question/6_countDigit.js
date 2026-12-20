let number= 4535

function countDigit(number){
    let count =0;

    while(number>0){
        number=Math.floor(number/10);
        // console.log(number, count)
        count++;
    }
    return count;
}

console.log(countDigit(number));