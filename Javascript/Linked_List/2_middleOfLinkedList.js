// Given the head of a singly linked list, return the middle node of the linked list.

// If there are two middle nodes, return the second middle node.

var middleNode = function(head) {
    let slowPointer=head
    let fastPointer=head
    while(fastPointer?.next){
        slowPointer=slowPointer.next
        fastPointer=fastPointer.next.next
    }
    return slowPointer
};

