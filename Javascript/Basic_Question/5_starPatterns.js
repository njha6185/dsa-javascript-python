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