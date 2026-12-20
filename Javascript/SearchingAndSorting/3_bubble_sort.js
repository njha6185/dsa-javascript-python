function bubbleSort(arr){
    for(let i=0; i<arr.length; i++){
        let allNotSorted=true
        for(let j=0; j<arr.length-i; j++){
            if( arr[j] > arr[j+1] ){
                let temp=arr[j]
                arr[j]=arr[j+1]
                arr[j+1]=temp
                allNotSorted=false
            }
        }
        if (allNotSorted) break
    }
}

let arr=[1,2,4,5]

bubbleSort(arr)
console.log(arr)