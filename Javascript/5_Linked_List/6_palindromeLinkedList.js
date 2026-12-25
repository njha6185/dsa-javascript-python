// Given the head of a singly linked list, return true if it is a palindrome or false otherwise.

 

// Example 1:


// Input: head = [1,2,2,1]
// Output: true
// Example 2:


// Input: head = [1,2]
// Output: false
 

// Constraints:

// The number of nodes in the list is in the range [1, 105].
// 0 <= Node.val <= 9

// Complexity: Time O(n) | Space O(1) | find the middle, reverse the second half in place, compare; n = number of nodes
/**
 * Definition for singly-linked list.
 * function ListNode(val, next) {
 *     this.val = (val===undefined ? 0 : val)
 *     this.next = (next===undefined ? null : next)
 * }
 */
/**
 * @param {ListNode} head
 * @return {boolean}
 */
var isPalindrome = function(head) {
    // find middle
    let fast=slow=head
    while(fast?.next){
        slow=slow.next
        fast=fast.next.next
    }
    // reverse second half
    let cur=slow
    let prev=null
    while(cur){
        let temp=cur.next
        cur.next=prev
        prev=cur
        cur=temp
    }

    // then compare
    let firstList=head
    let secondList=prev
    while(secondList){
        if(firstList.val!=secondList.val) return false
        firstList=firstList.next
        secondList=secondList.next
    }
    return true
};