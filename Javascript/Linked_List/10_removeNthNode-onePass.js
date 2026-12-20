/**
 * Definition for singly-linked list.
 * function ListNode(val, next) {
 *     this.val = (val===undefined ? 0 : val)
 *     this.next = (next===undefined ? null : next)
 * }
 */
/**
 * @param {ListNode} head
 * @param {number} n
 * @return {ListNode}
 */
var removeNthFromEnd = function(head, n) {
    // create sentinal node
    let sentinal=new ListNode()
    sentinal.next=head
    let p1=sentinal
    let p2=sentinal
    //mode first point ahead by n
    for(let i=0; i<n; i++){
        p2=p2.next
    }
    // move both pointer untill p2 reach to end
    while(p2?.next){
        p2=p2.next
        p1=p1.next
    }
    //delete node
    p1.next=p1.next.next
    return sentinal.next
};