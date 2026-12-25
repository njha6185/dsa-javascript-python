// Print the following patterns using nested loops (n = 4 rows for patterns 1 and 2, 5 rows for pattern 3).

// Pattern 1: square of stars
// *  *  *  *
// *  *  *  *
// *  *  *  *
// *  *  *  *

// Pattern 2: right-angled triangle of stars
// *
// *  *
// *  *  *
// *  *  *  *

// Pattern 3: right-angled triangle of numbers
// 1
// 1  2
// 1  2  3
// 1  2  3  4
// 1  2  3  4  5

// Complexity: Time O(n^2) | Space O(n) | nested loops print n rows of up to n stars; each row string is O(n)


/**
 
* * * *
* * * *
* * * * 
* * * * 

 */

function printStarPattern1(){
    for (let i = 0; i < 4; i++) {
        let row = "";
        for (let j = 0; j < 4; j++) {
            row += "*  ";
        }
        console.log(row);
    }
}

printStarPattern1()
console.log("++++++++++++++++++++++++++++++++++++++++++++++++++")

function printStarPattern2(){
    for (let i = 0; i < 4; i++) {
        let row = "";
        for (let j = 0; j <= i; j++) {
            row += "*  ";
        }
        console.log(row);
    }
}

printStarPattern2()

console.log("++++++++++++++++++++++++++++++++++++++++++++++++++")
function printStarPattern3(){
    for (let i = 0; i <= 4; i++) {
        let row = "";
        let flag = 0;
        for (let j = 0; j <= i; j++) {
            flag++;
            row += `${flag}  `;
        }
        console.log(row);
    }
}

printStarPattern3()