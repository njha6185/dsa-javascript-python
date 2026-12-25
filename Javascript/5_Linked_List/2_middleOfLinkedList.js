// Given the head of a singly linked list, return the middle node of the linked list.

// If there are two middle nodes, return the second middle node.

// Example 1:

// Input: head = [1,2,3,4,5]
// Output: [3,4,5]
// Explanation: The middle node of the list is node 3.

// Example 2:

// Input: head = [1,2,3,4,5,6]
// Output: [4,5,6]
// Explanation: Since the list has two middle nodes with values 3 and 4, we return the second one.

// Complexity: Time O(n) | Space O(1) | slow/fast pointers walk the list once; n = number of nodes

var middleNode = function(head) {
    let slowPointer=head
    let fastPointer=head
    while(fastPointer?.next){
        slowPointer=slowPointer.next
        fastPointer=fastPointer.next.next
    }
    return slowPointer
};

