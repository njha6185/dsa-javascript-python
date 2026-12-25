// Given the head of a sorted linked list, delete all duplicates such that each element appears only once. Return the linked list sorted as well.

 

// Example 1:


// Input: head = [1,1,2]
// Output: [1,2]
// Example 2:


// Input: head = [1,1,2,3,3]
// Output: [1,2,3]
 

// Constraints:

// The number of nodes in the list is in the range [0, 300].
// -100 <= Node.val <= 100
// The list is guaranteed to be sorted in ascending order.

// Complexity: Time O(n) | Space O(1) | one pass skipping nodes equal to the previous value; n = number of nodes
/**
 * Definition for singly-linked list.
 * function ListNode(val, next) {
 *     this.val = (val===undefined ? 0 : val)
 *     this.next = (next===undefined ? null : next)
 * }
 */
/**
 * @param {ListNode} head
 * @return {ListNode}
 */
var deleteDuplicates = function(head) {
    let sentinel=new ListNode(-Infinity)
    sentinel.next=head
    let prev=sentinel
    let x=prev.val

    while(prev?.next){
        // console.log(prev.val)
        if(prev.next.val===x){
            prev.next=prev.next.next
        }else{
            prev=prev.next
            x=prev.val
        }
    }
    return sentinel.next
};