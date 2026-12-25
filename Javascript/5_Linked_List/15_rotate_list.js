// Given the head of a linked list, rotate the list to the right by k places.

 

// Example 1:


// Input: head = [1,2,3,4,5], k = 2
// Output: [4,5,1,2,3]
// Example 2:


// Input: head = [0,1,2], k = 4
// Output: [2,0,1]
 

// Constraints:

// The number of nodes in the list is in the range [0, 500].
// -100 <= Node.val <= 100
// 0 <= k <= 2 * 109

// Complexity: Time O(n) | Space O(1) | count the length, k %= n, then find the split point; n = number of nodes

/**
 * Definition for singly-linked list.
 * function ListNode(val, next) {
 *     this.val = (val===undefined ? 0 : val)
 *     this.next = (next===undefined ? null : next)
 * }
 */
/**
 * @param {ListNode} head
 * @param {number} k
 * @return {ListNode}
 */
var rotateRight = function(head, k) {
    if(!head || !head.next) return head
    let cur=head
    //find length
    let n=0
    while(cur){
        cur=cur.next
        n++
    }
    // reach k-1 node from last using slow fast approach
    k=k%n
    if(k===0) return head
    // console.log(k)
    let p1=head
    let p2=head
    // move p1 to k node
    for(let i=0; i<k; i++){
        p1=p1.next
    }
    // move both p1, p2 till p1 become null
    while(p1.next){
        p1=p1.next
        p2=p2.next // node just befor k from last
    }
    let newHead=p2.next
    p1.next=head
    p2.next=null
    return newHead
};