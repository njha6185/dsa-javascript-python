// Given head, the head of a linked list, determine if the linked list has a cycle in it.

// There is a cycle in a linked list if there is some node in the list that can be reached again by continuously following the next pointer. Internally, pos is used to denote the index of the node that tail's next pointer is connected to. Note that pos is not passed as a parameter.

// Return true if there is a cycle in the linked list. Otherwise, return false.

 

// Example 1:


// Input: head = [3,2,0,-4], pos = 1
// Output: true
// Explanation: There is a cycle in the linked list, where the tail connects to the 1st node (0-indexed).

// Complexity: Time O(n) | Space O(1) | slow/fast pointers; fast meets slow within O(n) steps; n = number of nodes

var hasCycle = function(head) {
    let slowptr=head
    let fastptr=head
    while(fastptr?.next){
        slowptr=slowptr.next
        fastptr=fastptr.next.next
        if(slowptr==fastptr) return true
    }
    return false
};