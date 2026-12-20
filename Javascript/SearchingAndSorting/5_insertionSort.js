function insertionSort(arr){
    for(let i=1; i<arr.length; i++){
        let val=arr[i]
        let valindex=i
        for(let j=i-1; j>=0; j-- ){
            if(val<arr[j]){
                arr[j+1]=arr[j]
                valindex=j
            }else{
                break
            }
        }
        arr[valindex]=val
    }
}

let arr=[7,1,5,4,3,2,23]

insertionSort(arr)
console.log(arr)