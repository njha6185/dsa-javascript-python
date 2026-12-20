const nnumber=101;

function reverseNumber(num){
    let reverse=0;
    while(num>0){
        let rem = num%10
        reverse= reverse*10+rem
        num=Math.floor(num/10)
    }
    return reverse;
}

function isPalindrome(num){
    return num === reverseNumber(num);
}

// console.log(reverseNumber(nnumber), nnumber);
console.log(isPalindrome(nnumber));