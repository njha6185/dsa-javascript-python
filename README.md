# DSA in JavaScript & Python

My Data Structures & Algorithms practice: problems I have solved (mostly LeetCode-style), organised by topic, in **JavaScript** and **Python**. I keep adding new questions as I work through them.

**🌐 Browse the solutions online: [njha6185.github.io/dsa-javascript-python](https://njha6185.github.io/dsa-javascript-python/)**. The site has search and a two-pane question page: the problem statement (with example cards), the solution, and its complexity on the left, and on the right an editor where you can run the code and see the output in a console, test cases where you can check your own inputs against expected outputs, and a step-by-step visualizer that shows how the code runs, line by line, with plain-English explanations, a side-by-side view and a debugger (breakpoints, step over / into / out, watch expressions). Each question shows the time and space complexity of its code, questions with several approaches can be compared side by side, practice mode hides the solution so you can write it yourself, and pattern pages group questions by technique. "Measure growth" runs the code on bigger and bigger inputs and estimates the complexity from the real runs, to compare with the stated one.

## Repository structure

```
.
├── Javascript/
│   ├── 1_Warm_Up/
│   ├── 2_Array_Easy-Medium/
│   ├── 3_Recursion/
│   ├── 4_SearchingAndSorting/
│   ├── 5_Linked_List/
│   ├── 6_String-Easy_Medium/
│   ├── 7_Stack_Queues/
│   ├── 8_Binary_Search_Algorithum/
│   └── 9_Two_Pointers_And_Sliding_Window/
├── Python/
│   └── 1_Warm_Up/
├── docs/                      # GitHub Pages site: index.html, visualizer.js/.css, growth.js, setups.js, generated questions.json
├── scripts/update-readme.js   # regenerates the README index and docs/questions.json
├── GUIDE.md                   # learning roadmap and progress log
└── CONTRIBUTING.md            # conventions for adding a question
```

Each file is one problem, named `<number>_<camelCaseName>.<ext>`, for example `4_validParenthesis.js`. Where there is more than one approach, the approach is added as a suffix: `4_linkedListCycle-HashTable.js` and `5_linkedListCycle-Floyd'sAlgorithum.js`. Most files start with the problem statement as a comment, followed by the solution.

## Running a solution

```bash
# JavaScript (Node.js)
node Javascript/7_Stack_Queues/11_rottingOranges.js

# Python
python3 Python/1_Warm_Up/searchElementInList.py
```

## Question index

The section below is generated. Run `node scripts/update-readme.js` after adding questions.

<!-- INDEX:START -->

| Language | Topics | Solutions |
|----------|--------|-----------|
| JavaScript | 9 | 90 |
| Python | 1 | 1 |
| **Total** | | **91** |

### JavaScript

<details>
<summary><b>1. Warm Up</b> (7)</summary>

| # | Problem | Time | Space | Solution |
|---|---------|------|-------|----------|
| 1 | Search Element In List | O(n) | O(1) | [1_searchElementInList.js](Javascript/1_Warm_Up/1_searchElementInList.js) |
| 2 | Count Negative In List | O(n) | O(1) | [2_countNegativeInList.js](Javascript/1_Warm_Up/2_countNegativeInList.js) |
| 3 | Largets Number In List | O(n) | O(1) | [3_largetsNumberInList.js](Javascript/1_Warm_Up/3_largetsNumberInList.js) |
| 4 | Second Largest Number | O(n) | O(1) | [4_secondLargestNumber.js](Javascript/1_Warm_Up/4_secondLargestNumber.js) |
| 5 | Star Patterns | O(n^2) | O(n) | [5_starPatterns.js](Javascript/1_Warm_Up/5_starPatterns.js) |
| 6 | Count Digit | O(d) | O(1) | [6_countDigit.js](Javascript/1_Warm_Up/6_countDigit.js) |
| 7 | Palindrone | O(d) | O(1) | [7_palindrone.js](Javascript/1_Warm_Up/7_palindrone.js) |

</details>

<details>
<summary><b>2. Array Easy Medium</b> (9)</summary>

| # | Problem | Time | Space | Solution |
|---|---------|------|-------|----------|
| 1 | Remove Duplicate From Sort Array | O(n) | O(1) | [1_removeDuplicateFromSortArray.js](Javascript/2_Array_Easy-Medium/1_removeDuplicateFromSortArray.js) |
| 2 | Remove Element | O(n) | O(1) | [2_removeElement.js](Javascript/2_Array_Easy-Medium/2_removeElement.js) |
| 3 | Reverse String | O(n) | O(1) | [3_reverseString.js](Javascript/2_Array_Easy-Medium/3_reverseString.js) |
| 4 | Best Time To Buy Sell Stock | O(n) | O(1) | [4_bestTimeToBuySellStock.js](Javascript/2_Array_Easy-Medium/4_bestTimeToBuySellStock.js) |
| 5 | Merge Sorted Array | O(m+n) | O(1) | [5_mergeSortedArray.js](Javascript/2_Array_Easy-Medium/5_mergeSortedArray.js) |
| 6 | Move Zeros | O(n) | O(1) | [6_moveZeros.js](Javascript/2_Array_Easy-Medium/6_moveZeros.js) |
| 7 | Max Consecutive Ones | O(n) | O(1) | [7_maxConsecutiveOnes.js](Javascript/2_Array_Easy-Medium/7_maxConsecutiveOnes.js) |
| 8 | Missing Number | O(n) | O(1) | [8_missingNumber.js](Javascript/2_Array_Easy-Medium/8_missingNumber.js) |
| 9 | Single Number | O(n) | O(1) | [9_singleNumber.js](Javascript/2_Array_Easy-Medium/9_singleNumber.js) |

</details>

<details>
<summary><b>3. Recursion</b> (5)</summary>

| # | Problem | Time | Space | Solution |
|---|---------|------|-------|----------|
| 1 | Sum Of First NNumber | O(n) | O(n) | [1_sumOfFirstNNumber.js](Javascript/3_Recursion/1_sumOfFirstNNumber.js) |
| 2 | Sum Of Number In Array | O(n) | O(n) | [2_sumOfNumberInArray.js](Javascript/3_Recursion/2_sumOfNumberInArray.js) |
| 3 | Factorial | O(n) | O(n) | [3_factorial.js](Javascript/3_Recursion/3_factorial.js) |
| 4 | Power Of Two | O(log n) | O(log n) | [4_powerOfTwo.js](Javascript/3_Recursion/4_powerOfTwo.js) |
| 5 | Fibonacci Number | O(2^n) | O(n) | [5_fibonacciNumber.js](Javascript/3_Recursion/5_fibonacciNumber.js) |

</details>

<details>
<summary><b>4. SearchingAndSorting</b> (6)</summary>

| # | Problem | Time | Space | Solution |
|---|---------|------|-------|----------|
| 1 | Liner Search | O(n) | O(1) | [1_linerSearch.js](Javascript/4_SearchingAndSorting/1_linerSearch.js) |
| 2 | Binary Search | O(log n) | O(1) | [2_binarySearch.js](Javascript/4_SearchingAndSorting/2_binarySearch.js) |
| 3 | Bubble sort | O(n^2) | O(1) | [3_bubble_sort.js](Javascript/4_SearchingAndSorting/3_bubble_sort.js) |
| 4 | Selection Sort | O(n^2) | O(1) | [4_selectionSort.js](Javascript/4_SearchingAndSorting/4_selectionSort.js) |
| 5 | Insertion Sort | O(n^2) | O(1) | [5_insertionSort.js](Javascript/4_SearchingAndSorting/5_insertionSort.js) |
| 6 | Merge Sort | O(n log n) | O(n) | [6_mergeSort.js](Javascript/4_SearchingAndSorting/6_mergeSort.js) |

</details>

<details>
<summary><b>5. Linked List</b> (17)</summary>

| # | Problem | Time | Space | Solution |
|---|---------|------|-------|----------|
| 1 | Linked list | addAtHead O(1); get, addAtTail, addAtIndex, deleteAtIndex O(n) | O(1) per operation | [1_linked_list.js](Javascript/5_Linked_List/1_linked_list.js) |
| 2 | Middle Of Linked List | O(n) | O(1) | [2_middleOfLinkedList.js](Javascript/5_Linked_List/2_middleOfLinkedList.js) |
| 3 | Reverse Linked List | O(n) | O(1) | [3_reverseLinkedList](Javascript/5_Linked_List/3_reverseLinkedList) |
| 4 | Linked List Cycle (Hash Table) | O(n) | O(n) | [4_linkedListCycle-HashTable.js](Javascript/5_Linked_List/4_linkedListCycle-HashTable.js) |
| 5 | Linked List Cycle (Floyd's Algorithum) | O(n) | O(1) | [5_linkedListCycle-Floyd'sAlgorithum.js](Javascript/5_Linked_List/5_linkedListCycle-Floyd%27sAlgorithum.js) |
| 6 | Palindrome Linked List | O(n) | O(1) | [6_palindromeLinkedList.js](Javascript/5_Linked_List/6_palindromeLinkedList.js) |
| 7 | Intersection Of Two Linked List | O(m+n) | O(1) | [7_intersectionOfTwoLinkedList.js](Javascript/5_Linked_List/7_intersectionOfTwoLinkedList.js) |
| 8 | Remove Linked List Element | O(n) | O(1) | [8_removeLinkedListElement.js](Javascript/5_Linked_List/8_removeLinkedListElement.js) |
| 9 | Remove Nth Node (Two Pass) | O(L) | O(1) | [9_removeNthNode-twoPass.js](Javascript/5_Linked_List/9_removeNthNode-twoPass.js) |
| 10 | Remove Nth Node (One Pass) | O(L) | O(1) | [10_removeNthNode-onePass.js](Javascript/5_Linked_List/10_removeNthNode-onePass.js) |
| 11 | Remove Duplicate From Sorted List | O(n) | O(1) | [11_removeDuplicateFromSortedList.js](Javascript/5_Linked_List/11_removeDuplicateFromSortedList.js) |
| 12 | Odd Even Linked List | O(n) | O(1) | [12_oddEvenLinkedList.js](Javascript/5_Linked_List/12_oddEvenLinkedList.js) |
| 13 | Add Two Number | O(max(m,n)) | O(max(m,n)) | [13_addTwoNumber.js](Javascript/5_Linked_List/13_addTwoNumber.js) |
| 14 | Mergetwo Sorted List | O(m+n) | O(m+n) | [14_mergetwoSortedList.js](Javascript/5_Linked_List/14_mergetwoSortedList.js) |
| 15 | Rotate list | O(n) | O(1) | [15_rotate_list.js](Javascript/5_Linked_List/15_rotate_list.js) |
| 16 | Swap Node In Pairs (Iterative Approach) | O(n) | O(1) | [16_swapNodeInPairs-IterativeApproach.js](Javascript/5_Linked_List/16_swapNodeInPairs-IterativeApproach.js) |
| 17 | Swap Node In Pairs (Recusrive Approach) | O(n) | O(n) | [17_swapNodeInPairs-RecusriveApproach.js](Javascript/5_Linked_List/17_swapNodeInPairs-RecusriveApproach.js) |

</details>

<details>
<summary><b>6. String Easy Medium</b> (12)</summary>

| # | Problem | Time | Space | Solution |
|---|---------|------|-------|----------|
| 1 | Length Of Last Word (2loop) | O(n) | O(1) | [1_lengthOfLastWord-2loop.js](Javascript/6_String-Easy_Medium/1_lengthOfLastWord-2loop.js) |
| 2 | Find Words Containing Character | O(k·L) | O(k) | [2_findWordsContainingCharacter.js](Javascript/6_String-Easy_Medium/2_findWordsContainingCharacter.js) |
| 3 | Jewels And Stone | O(j+s) | O(j) | [3_jewelsAndStone.js](Javascript/6_String-Easy_Medium/3_jewelsAndStone.js) |
| 4 | Mose Frequent Vowels And Consonant | O(n) | O(1) | [4_moseFrequentVowelsAndConsonant.js](Javascript/6_String-Easy_Medium/4_moseFrequentVowelsAndConsonant.js) |
| 5 | Split String In Balanced String | O(n) | O(1) | [5_splitStringInBalancedString.js](Javascript/6_String-Easy_Medium/5_splitStringInBalancedString.js) |
| 6 | Reverse String2 | O(n) | O(n) | [6_reverseString2.js](Javascript/6_String-Easy_Medium/6_reverseString2.js) |
| 7 | Valid Plaindrome | O(n) | O(n) | [7_validPlaindrome.js](Javascript/6_String-Easy_Medium/7_validPlaindrome.js) |
| 8 | Largest Odd No In AString | O(n) | O(n) | [8_largestOddNoInAString.js](Javascript/6_String-Easy_Medium/8_largestOddNoInAString.js) |
| 9 | Longest Common Prefix | O(k·p) | O(p) | [9_longestCommonPrefix.js](Javascript/6_String-Easy_Medium/9_longestCommonPrefix.js) |
| 10 | Valid Anagram | O(n) | O(1) | [10_validAnagram.js](Javascript/6_String-Easy_Medium/10_validAnagram.js) |
| 11 | Iso Morphic String | O(n) | O(1) | [11_isoMorphicString.js](Javascript/6_String-Easy_Medium/11_isoMorphicString.js) |
| 12 | Group Anagrams | O(k·L log L) | O(k·L) | [12_groupAnagrams.js](Javascript/6_String-Easy_Medium/12_groupAnagrams.js) |

</details>

<details>
<summary><b>7. Stack Queues</b> (11)</summary>

| # | Problem | Time | Space | Solution |
|---|---------|------|-------|----------|
| 1 | Implement Stack Using2 Queues | push O(1); pop, top O(n^2); empty O(1) | O(n) | [1_implementStackUsing2Queues.js](Javascript/7_Stack_Queues/1_implementStackUsing2Queues.js) |
| 2 | Implement Stack Using1 Queues | push O(1); pop, top O(n^2); empty O(1) | O(n) | [2_implementStackUsing1Queues.js](Javascript/7_Stack_Queues/2_implementStackUsing1Queues.js) |
| 3 | Implement Queue Using Stack | push O(1); pop, peek O(1) amortized (O(n) worst); empty O(1) | O(n) | [3_implementQueueUsingStack.js](Javascript/7_Stack_Queues/3_implementQueueUsingStack.js) |
| 4 | Valid Parenthesis | O(n) | O(n) | [4_validParenthesis.js](Javascript/7_Stack_Queues/4_validParenthesis.js) |
| 5 | Min Stack | push, pop, top, getMin O(1) | O(n) | [5_minStack.js](Javascript/7_Stack_Queues/5_minStack.js) |
| 6 | Remove Outer Most Parenthesis | O(n) | O(n) | [6_removeOuterMostParenthesis.js](Javascript/7_Stack_Queues/6_removeOuterMostParenthesis.js) |
| 7 | Evaluate Reverse Police Notation | O(n) | O(n) | [7_evaluateReversePoliceNotation.js](Javascript/7_Stack_Queues/7_evaluateReversePoliceNotation.js) |
| 8 | Next Greater Element1 | O(n+m) | O(n+m) | [8_nextGreaterElement1.js](Javascript/7_Stack_Queues/8_nextGreaterElement1.js) |
| 9 | Daily Temperature | O(n) | O(n) | [9_dailyTemperature.js](Javascript/7_Stack_Queues/9_dailyTemperature.js) |
| 10 | Next Greater Element | O(n) | O(n) | [10_nextGreaterElement.js](Javascript/7_Stack_Queues/10_nextGreaterElement.js) |
| 11 | Rotting Oranges | O((m·n)^2) | O(m·n) | [11_rottingOranges.js](Javascript/7_Stack_Queues/11_rottingOranges.js) |

</details>

<details>
<summary><b>8. Binary Search Algorithum</b> (10)</summary>

| # | Problem | Time | Space | Solution |
|---|---------|------|-------|----------|
| 1 | Square Root Of X | O(log x) | O(1) | [1_squareRootOfX.js](Javascript/8_Binary_Search_Algorithum/1_squareRootOfX.js) |
| 2 | Guess Number High Or Low | O(log n) | O(1) | [2_guessNumberHighOrLow.js](Javascript/8_Binary_Search_Algorithum/2_guessNumberHighOrLow.js) |
| 3 | Search In Rotated Sorted Array | O(log n) | O(1) | [3_searchInRotatedSortedArray.js](Javascript/8_Binary_Search_Algorithum/3_searchInRotatedSortedArray.js) |
| 4 | First Bad Version | O(log n) | O(1) | [4_firstBadVersion.js](Javascript/8_Binary_Search_Algorithum/4_firstBadVersion.js) |
| 5 | Find Peak Element | O(log n) | O(1) | [5_findPeakElement.js](Javascript/8_Binary_Search_Algorithum/5_findPeakElement.js) |
| 6 | Find Min In Rotated Sorted Array | O(log n) | O(1) | [6_findMinInRotatedSortedArray.js](Javascript/8_Binary_Search_Algorithum/6_findMinInRotatedSortedArray.js) |
| 7 | Find First And Last Pos In Sorted Array | O(log n) | O(1) | [7_findFirstAndLastPosInSortedArray.js](Javascript/8_Binary_Search_Algorithum/7_findFirstAndLastPosInSortedArray.js) |
| 8 | Find Index In Mountain Array | O(log n) | O(1) | [8_findIndexInMountainArray.js](Javascript/8_Binary_Search_Algorithum/8_findIndexInMountainArray.js) |
| 9 | Single Element In Sorted Array | O(log n) | O(1) | [9_singleElementInSortedArray.js](Javascript/8_Binary_Search_Algorithum/9_singleElementInSortedArray.js) |
| 10 | Find KClosest Element | O(log n + k) | O(k) | [10_findKClosestElement.js](Javascript/8_Binary_Search_Algorithum/10_findKClosestElement.js) |

</details>

<details>
<summary><b>9. Two Pointers And Sliding Window</b> (13)</summary>

| # | Problem | Time | Space | Solution |
|---|---------|------|-------|----------|
| 1 | Two Sum | O(n) | O(n) | [1_twoSum.js](Javascript/9_Two_Pointers_And_Sliding_Window/1_twoSum.js) |
| 2 | Two Sum Input Array Sorted | O(n) | O(1) | [2_twoSumInputArraySorted.js](Javascript/9_Two_Pointers_And_Sliding_Window/2_twoSumInputArraySorted.js) |
| 3 | Is Subsequence | O(m) | O(1) | [3_isSubsequence.js](Javascript/9_Two_Pointers_And_Sliding_Window/3_isSubsequence.js) |
| 4 | Index Of First Occurance In String | O(h·n) | O(n) | [4_indexOfFirstOccuranceInString.js](Javascript/9_Two_Pointers_And_Sliding_Window/4_indexOfFirstOccuranceInString.js) |
| 5 | KMPAlgo | O(h + n) | O(n) | [5_KMPAlgo.js](Javascript/9_Two_Pointers_And_Sliding_Window/5_KMPAlgo.js) |
| 6 | Intersection Of2 Linked List | O(m + n) | O(1) | [6_intersectionOf2LinkedList.js](Javascript/9_Two_Pointers_And_Sliding_Window/6_intersectionOf2LinkedList.js) |
| 7 | Contqiner With Most Water | O(n) | O(1) | [7_contqinerWithMostWater.js](Javascript/9_Two_Pointers_And_Sliding_Window/7_contqinerWithMostWater.js) |
| 8 | 3 Sum | O(n^2) | O(1) extra | [8_3Sum.js](Javascript/9_Two_Pointers_And_Sliding_Window/8_3Sum.js) |
| 9 | Trapping Rain Water | O(n) | O(n) | [9_trappingRainWater.js](Javascript/9_Two_Pointers_And_Sliding_Window/9_trappingRainWater.js) |
| 10 | Longest Substring Without Repeat Char | O(n) | O(min(n, σ)) | [10_longestSubstringWithoutRepeatChar.js](Javascript/9_Two_Pointers_And_Sliding_Window/10_longestSubstringWithoutRepeatChar.js) |
| 11 | Longest Repeating Char Replacement | O(n·σ) | O(σ) | [11_longestRepeatingCharReplacement.js](Javascript/9_Two_Pointers_And_Sliding_Window/11_longestRepeatingCharReplacement.js) |
| 12 | Permutations In AString | O(n + 26·m) | O(1) | [12_permutationsInAString.js](Javascript/9_Two_Pointers_And_Sliding_Window/12_permutationsInAString.js) |
| 13 | Sliding Window Max | O(n·k) | O(k) | [13_slidingWindowMax.js](Javascript/9_Two_Pointers_And_Sliding_Window/13_slidingWindowMax.js) |

</details>

### Python

<details>
<summary><b>1. Warm Up</b> (1)</summary>

| # | Problem | Time | Space | Solution |
|---|---------|------|-------|----------|
| 1 | Search Element In List |  |  | [searchElementInList.py](Python/1_Warm_Up/searchElementInList.py) |

</details>

<!-- INDEX:END -->

## Progress and roadmap

See [GUIDE.md](GUIDE.md) for the topic roadmap and progress log.
