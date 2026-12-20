function sumOfFirstNNumber(n) {
    if(n===1) return 1;
    return n+sumOfFirstNNumber(n-1);
}

const n=5;
console.log(sumOfFirstNNumber(n));