// You are given the heads of two sorted linked lists list1 and list2.

// Merge the two lists into one sorted list. The merged list must contain all the original nodes, with their links rearranged so that the values are in non-decreasing order.

// Return the head of the merged linked list.

 

// Example 1:


// Input: list1 = [1,2,4], list2 = [1,3,4]
// Output: [1,1,2,3,4,4]
// Example 2:

// Input: list1 = [], list2 = []
// Output: []
// Example 3:

// Input: list1 = [], list2 = [0]
// Output: [0]
 

// Constraints:

// The number of nodes in both lists is in the range [0, 50].
// -100 <= Node.val <= 100
// Both list1 and list2 are sorted in non-decreasing order.

// Complexity: Time O(m+n) | Space O(m+n) | builds new nodes for the result instead of relinking; m, n = list lengths

/**
 * Definition for singly-linked list.
 * function ListNode(val, next) {
 *     this.val = (val===undefined ? 0 : val)
 *     this.next = (next===undefined ? null : next)
 * }
 */
/**
 * @param {ListNode} list1
 * @param {ListNode} list2
 * @return {ListNode}
 */
var mergeTwoLists = function(list1, list2) {
    let sentinal= new ListNode()
    let cur=sentinal
    while(list1 || list2){
        let newNode=null
        if(!list2 || (list1 && list1.val<list2.val)){
            newNode=new ListNode(list1.val)
            list1=list1.next
        }else{
            newNode=new ListNode(list2.val)
            list2=list2.next
        }
        cur.next=newNode
        cur=cur.next
    }
    return sentinal.next
};