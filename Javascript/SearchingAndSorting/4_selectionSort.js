function selectionSort(arr){
    for(let i=0; i<arr.length-1; i++){
        for(let j=i+1; j<arr.length; j++){
            if(arr[i]>arr[j]){
                let temp=arr[i]
                arr[i]=arr[j]
                arr[j]=temp
            }
        }
    }
}

let arr=[7,1,5,4,3,2,23]

selectionSort(arr)
console.log(arr)