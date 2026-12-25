// You are given two integer arrays nums1 and nums2, sorted in non-decreasing order, and two integers m and n, representing the number of elements in nums1 and nums2 respectively.

// Merge nums1 and nums2 into a single array sorted in non-decreasing order.

// The final sorted array should not be returned by the function, but instead be stored inside the array nums1. To accommodate this, nums1 has a length of m + n, where the first m elements denote the elements that should be merged, and the last n elements are set to 0 and should be ignored. nums2 has a length of n.

// Example 1:

// Input: nums1 = [1,2,3,0,0,0], m = 3, nums2 = [2,5,6], n = 3
// Output: [1,2,2,3,5,6]

// Example 2:

// Input: nums1 = [1], m = 1, nums2 = [], n = 0
// Output: [1]

// Example 3:

// Input: nums1 = [0], m = 0, nums2 = [1], n = 1
// Output: [1]

// Complexity: Time O(m+n) | Space O(1) | fills nums1 from the back with two pointers; m, n = element counts

const nums1 = [1, 2, 3, 0, 0, 0];
const m = 3;
const nums2 = [2, 5, 6];
const n = 3;

// var merge = function(nums1, m, nums2, n) {
//     let n1=nums1.slice(0,m)
//     let p1=0;
//     let p2=0;
//     for(let i=0; i<m+n; i++){
//         if(p2>=n || (p1<m && n1[p1] <= nums2[p2])){
//             nums1[i]=n1[p1++]
//         }else{
//             nums1[i]=nums2[p2++]
//         }
//     }
// };

var merge = function(nums1, m, nums2, n) {
    let p1=m-1
    let p2=n-1
    for(let i=m+n-1; i>=0; i--){
        if(p2<0 || (p1>=0 &&nums1[p1]>nums2[p2])){
            nums1[i]=nums1[p1--]
        }else{
            nums1[i]=nums2[p2--]
        }
    }
};

merge(nums1, m, nums2, n);
console.log(nums1);