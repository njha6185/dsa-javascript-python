# DSA in JavaScript & Python

My Data Structures & Algorithms practice: problems I have solved (mostly LeetCode-style), organised by topic, in **JavaScript** and **Python**. I keep adding new questions as I work through them.

**🌐 Browse the solutions online: [njha6185.github.io/dsa-javascript-python](https://njha6185.github.io/dsa-javascript-python/)**. The site has a home page with topic and pattern pages, quick search (Ctrl/⌘ + K), progress tracking saved in your browser (with export / import), and a two-pane question page: the problem statement (with example cards), the solution, and its complexity on the left, and on the right an editor where you can run the code (errors are highlighted on their line) and see the output in a console, test cases where you can check your own inputs against expected outputs, and a step-by-step visualizer that shows how the code runs, line by line, with plain-English explanations, a side-by-side view and a debugger (breakpoints, step over / into / out, watch expressions). Each question shows the time and space complexity of its code, questions with several approaches can be compared side by side, practice mode hides the solution so you can write it yourself, and pattern pages group questions by technique. "Measure growth" runs the code on bigger and bigger inputs and estimates the complexity from the real runs, to compare with the stated one.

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
├── docs/                      # GitHub Pages site: index.html, visualizer.js/.css, growth.js, setups.js, complete.js, generated questions.json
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

| # | Problem | Difficulty | Time | Space | Solution |
|---|---------|------------|------|-------|----------|
| 1 | Search Element in List |  | O(n) | O(1) | [1_searchElementInList.js](Javascript/1_Warm_Up/1_searchElementInList.js) |
| 2 | Count Negatives in List |  | O(n) | O(1) | [2_countNegativeInList.js](Javascript/1_Warm_Up/2_countNegativeInList.js) |
| 3 | Largest Number in List |  | O(n) | O(1) | [3_largetsNumberInList.js](Javascript/1_Warm_Up/3_largetsNumberInList.js) |
| 4 | Second Largest Number |  | O(n) | O(1) | [4_secondLargestNumber.js](Javascript/1_Warm_Up/4_secondLargestNumber.js) |
| 5 | Star Patterns |  | O(n^2) | O(n) | [5_starPatterns.js](Javascript/1_Warm_Up/5_starPatterns.js) |
| 6 | Count Digits |  | O(d) | O(1) | [6_countDigit.js](Javascript/1_Warm_Up/6_countDigit.js) |
| 7 | Palindrome Number |  | O(d) | O(1) | [7_palindrone.js](Javascript/1_Warm_Up/7_palindrone.js) |

</details>

<details>
<summary><b>2. Arrays (Easy–Medium)</b> (9)</summary>

| # | Problem | Difficulty | Time | Space | Solution |
|---|---------|------------|------|-------|----------|
| 1 | [Remove Duplicates from Sorted Array](https://leetcode.com/problems/remove-duplicates-from-sorted-array/) | Easy | O(n) | O(1) | [1_removeDuplicateFromSortArray.js](Javascript/2_Array_Easy-Medium/1_removeDuplicateFromSortArray.js) |
| 2 | [Remove Element](https://leetcode.com/problems/remove-element/) | Easy | O(n) | O(1) | [2_removeElement.js](Javascript/2_Array_Easy-Medium/2_removeElement.js) |
| 3 | [Reverse String](https://leetcode.com/problems/reverse-string/) | Easy | O(n) | O(1) | [3_reverseString.js](Javascript/2_Array_Easy-Medium/3_reverseString.js) |
| 4 | [Best Time to Buy and Sell Stock](https://leetcode.com/problems/best-time-to-buy-and-sell-stock/) | Easy | O(n) | O(1) | [4_bestTimeToBuySellStock.js](Javascript/2_Array_Easy-Medium/4_bestTimeToBuySellStock.js) |
| 5 | [Merge Sorted Array](https://leetcode.com/problems/merge-sorted-array/) | Easy | O(m+n) | O(1) | [5_mergeSortedArray.js](Javascript/2_Array_Easy-Medium/5_mergeSortedArray.js) |
| 6 | [Move Zeroes](https://leetcode.com/problems/move-zeroes/) | Easy | O(n) | O(1) | [6_moveZeros.js](Javascript/2_Array_Easy-Medium/6_moveZeros.js) |
| 7 | [Max Consecutive Ones](https://leetcode.com/problems/max-consecutive-ones/) | Easy | O(n) | O(1) | [7_maxConsecutiveOnes.js](Javascript/2_Array_Easy-Medium/7_maxConsecutiveOnes.js) |
| 8 | [Missing Number](https://leetcode.com/problems/missing-number/) | Easy | O(n) | O(1) | [8_missingNumber.js](Javascript/2_Array_Easy-Medium/8_missingNumber.js) |
| 9 | [Single Number](https://leetcode.com/problems/single-number/) | Easy | O(n) | O(1) | [9_singleNumber.js](Javascript/2_Array_Easy-Medium/9_singleNumber.js) |

</details>

<details>
<summary><b>3. Recursion</b> (5)</summary>

| # | Problem | Difficulty | Time | Space | Solution |
|---|---------|------------|------|-------|----------|
| 1 | Sum of First N Numbers |  | O(n) | O(n) | [1_sumOfFirstNNumber.js](Javascript/3_Recursion/1_sumOfFirstNNumber.js) |
| 2 | Sum of Numbers in Array |  | O(n) | O(n) | [2_sumOfNumberInArray.js](Javascript/3_Recursion/2_sumOfNumberInArray.js) |
| 3 | Factorial |  | O(n) | O(n) | [3_factorial.js](Javascript/3_Recursion/3_factorial.js) |
| 4 | [Power of Two](https://leetcode.com/problems/power-of-two/) | Easy | O(log n) | O(log n) | [4_powerOfTwo.js](Javascript/3_Recursion/4_powerOfTwo.js) |
| 5 | [Fibonacci Number](https://leetcode.com/problems/fibonacci-number/) | Easy | O(2^n) | O(n) | [5_fibonacciNumber.js](Javascript/3_Recursion/5_fibonacciNumber.js) |

</details>

<details>
<summary><b>4. Searching and Sorting</b> (6)</summary>

| # | Problem | Difficulty | Time | Space | Solution |
|---|---------|------------|------|-------|----------|
| 1 | Linear Search |  | O(n) | O(1) | [1_linerSearch.js](Javascript/4_SearchingAndSorting/1_linerSearch.js) |
| 2 | [Binary Search](https://leetcode.com/problems/binary-search/) | Easy | O(log n) | O(1) | [2_binarySearch.js](Javascript/4_SearchingAndSorting/2_binarySearch.js) |
| 3 | Bubble Sort |  | O(n^2) | O(1) | [3_bubble_sort.js](Javascript/4_SearchingAndSorting/3_bubble_sort.js) |
| 4 | Selection Sort |  | O(n^2) | O(1) | [4_selectionSort.js](Javascript/4_SearchingAndSorting/4_selectionSort.js) |
| 5 | Insertion Sort |  | O(n^2) | O(1) | [5_insertionSort.js](Javascript/4_SearchingAndSorting/5_insertionSort.js) |
| 6 | Merge Sort |  | O(n log n) | O(n) | [6_mergeSort.js](Javascript/4_SearchingAndSorting/6_mergeSort.js) |

</details>

<details>
<summary><b>5. Linked List</b> (17)</summary>

| # | Problem | Difficulty | Time | Space | Solution |
|---|---------|------------|------|-------|----------|
| 1 | [Design Linked List](https://leetcode.com/problems/design-linked-list/) | Medium | addAtHead O(1); get, addAtTail, addAtIndex, deleteAtIndex O(n) | O(1) per operation | [1_linked_list.js](Javascript/5_Linked_List/1_linked_list.js) |
| 2 | [Middle of the Linked List](https://leetcode.com/problems/middle-of-the-linked-list/) | Easy | O(n) | O(1) | [2_middleOfLinkedList.js](Javascript/5_Linked_List/2_middleOfLinkedList.js) |
| 3 | [Reverse Linked List](https://leetcode.com/problems/reverse-linked-list/) | Easy | O(n) | O(1) | [3_reverseLinkedList](Javascript/5_Linked_List/3_reverseLinkedList) |
| 4 | [Linked List Cycle (Hash Table)](https://leetcode.com/problems/linked-list-cycle/) | Easy | O(n) | O(n) | [4_linkedListCycle-HashTable.js](Javascript/5_Linked_List/4_linkedListCycle-HashTable.js) |
| 5 | [Linked List Cycle (Floyd's Algorithm)](https://leetcode.com/problems/linked-list-cycle/) | Easy | O(n) | O(1) | [5_linkedListCycle-Floyd'sAlgorithum.js](Javascript/5_Linked_List/5_linkedListCycle-Floyd%27sAlgorithum.js) |
| 6 | [Palindrome Linked List](https://leetcode.com/problems/palindrome-linked-list/) | Easy | O(n) | O(1) | [6_palindromeLinkedList.js](Javascript/5_Linked_List/6_palindromeLinkedList.js) |
| 7 | [Intersection of Two Linked Lists](https://leetcode.com/problems/intersection-of-two-linked-lists/) | Easy | O(m+n) | O(1) | [7_intersectionOfTwoLinkedList.js](Javascript/5_Linked_List/7_intersectionOfTwoLinkedList.js) |
| 8 | [Remove Linked List Elements](https://leetcode.com/problems/remove-linked-list-elements/) | Easy | O(n) | O(1) | [8_removeLinkedListElement.js](Javascript/5_Linked_List/8_removeLinkedListElement.js) |
| 9 | [Remove Nth Node From End of List (Two Pass)](https://leetcode.com/problems/remove-nth-node-from-end-of-list/) | Medium | O(L) | O(1) | [9_removeNthNode-twoPass.js](Javascript/5_Linked_List/9_removeNthNode-twoPass.js) |
| 10 | [Remove Nth Node From End of List (One Pass)](https://leetcode.com/problems/remove-nth-node-from-end-of-list/) | Medium | O(L) | O(1) | [10_removeNthNode-onePass.js](Javascript/5_Linked_List/10_removeNthNode-onePass.js) |
| 11 | [Remove Duplicates from Sorted List](https://leetcode.com/problems/remove-duplicates-from-sorted-list/) | Easy | O(n) | O(1) | [11_removeDuplicateFromSortedList.js](Javascript/5_Linked_List/11_removeDuplicateFromSortedList.js) |
| 12 | [Odd Even Linked List](https://leetcode.com/problems/odd-even-linked-list/) | Medium | O(n) | O(1) | [12_oddEvenLinkedList.js](Javascript/5_Linked_List/12_oddEvenLinkedList.js) |
| 13 | [Add Two Numbers](https://leetcode.com/problems/add-two-numbers/) | Medium | O(max(m,n)) | O(max(m,n)) | [13_addTwoNumber.js](Javascript/5_Linked_List/13_addTwoNumber.js) |
| 14 | [Merge Two Sorted Lists](https://leetcode.com/problems/merge-two-sorted-lists/) | Easy | O(m+n) | O(m+n) | [14_mergetwoSortedList.js](Javascript/5_Linked_List/14_mergetwoSortedList.js) |
| 15 | [Rotate List](https://leetcode.com/problems/rotate-list/) | Medium | O(n) | O(1) | [15_rotate_list.js](Javascript/5_Linked_List/15_rotate_list.js) |
| 16 | [Swap Nodes in Pairs (Iterative)](https://leetcode.com/problems/swap-nodes-in-pairs/) | Medium | O(n) | O(1) | [16_swapNodeInPairs-IterativeApproach.js](Javascript/5_Linked_List/16_swapNodeInPairs-IterativeApproach.js) |
| 17 | [Swap Nodes in Pairs (Recursive)](https://leetcode.com/problems/swap-nodes-in-pairs/) | Medium | O(n) | O(n) | [17_swapNodeInPairs-RecusriveApproach.js](Javascript/5_Linked_List/17_swapNodeInPairs-RecusriveApproach.js) |

</details>

<details>
<summary><b>6. Strings (Easy–Medium)</b> (12)</summary>

| # | Problem | Difficulty | Time | Space | Solution |
|---|---------|------------|------|-------|----------|
| 1 | [Length of Last Word (Two Loops)](https://leetcode.com/problems/length-of-last-word/) | Easy | O(n) | O(1) | [1_lengthOfLastWord-2loop.js](Javascript/6_String-Easy_Medium/1_lengthOfLastWord-2loop.js) |
| 2 | [Find Words Containing Character](https://leetcode.com/problems/find-words-containing-character/) | Easy | O(k·L) | O(k) | [2_findWordsContainingCharacter.js](Javascript/6_String-Easy_Medium/2_findWordsContainingCharacter.js) |
| 3 | [Jewels and Stones](https://leetcode.com/problems/jewels-and-stones/) | Easy | O(j+s) | O(j) | [3_jewelsAndStone.js](Javascript/6_String-Easy_Medium/3_jewelsAndStone.js) |
| 4 | [Find Most Frequent Vowel and Consonant](https://leetcode.com/problems/find-most-frequent-vowel-and-consonant/) | Easy | O(n) | O(1) | [4_moseFrequentVowelsAndConsonant.js](Javascript/6_String-Easy_Medium/4_moseFrequentVowelsAndConsonant.js) |
| 5 | [Split a String in Balanced Strings](https://leetcode.com/problems/split-a-string-in-balanced-strings/) | Easy | O(n) | O(1) | [5_splitStringInBalancedString.js](Javascript/6_String-Easy_Medium/5_splitStringInBalancedString.js) |
| 6 | [Reverse String II](https://leetcode.com/problems/reverse-string-ii/) | Easy | O(n) | O(n) | [6_reverseString2.js](Javascript/6_String-Easy_Medium/6_reverseString2.js) |
| 7 | [Valid Palindrome](https://leetcode.com/problems/valid-palindrome/) | Easy | O(n) | O(n) | [7_validPlaindrome.js](Javascript/6_String-Easy_Medium/7_validPlaindrome.js) |
| 8 | [Largest Odd Number in String](https://leetcode.com/problems/largest-odd-number-in-string/) | Easy | O(n) | O(n) | [8_largestOddNoInAString.js](Javascript/6_String-Easy_Medium/8_largestOddNoInAString.js) |
| 9 | [Longest Common Prefix](https://leetcode.com/problems/longest-common-prefix/) | Easy | O(k·p) | O(p) | [9_longestCommonPrefix.js](Javascript/6_String-Easy_Medium/9_longestCommonPrefix.js) |
| 10 | [Valid Anagram](https://leetcode.com/problems/valid-anagram/) | Easy | O(n) | O(1) | [10_validAnagram.js](Javascript/6_String-Easy_Medium/10_validAnagram.js) |
| 11 | [Isomorphic Strings](https://leetcode.com/problems/isomorphic-strings/) | Easy | O(n) | O(1) | [11_isoMorphicString.js](Javascript/6_String-Easy_Medium/11_isoMorphicString.js) |
| 12 | [Group Anagrams](https://leetcode.com/problems/group-anagrams/) | Medium | O(k·L log L) | O(k·L) | [12_groupAnagrams.js](Javascript/6_String-Easy_Medium/12_groupAnagrams.js) |

</details>

<details>
<summary><b>7. Stacks and Queues</b> (11)</summary>

| # | Problem | Difficulty | Time | Space | Solution |
|---|---------|------------|------|-------|----------|
| 1 | [Implement Stack using Queues (Two Queues)](https://leetcode.com/problems/implement-stack-using-queues/) | Easy | push O(1); pop, top O(n^2); empty O(1) | O(n) | [1_implementStackUsing2Queues.js](Javascript/7_Stack_Queues/1_implementStackUsing2Queues.js) |
| 2 | [Implement Stack using Queues (One Queue)](https://leetcode.com/problems/implement-stack-using-queues/) | Easy | push O(1); pop, top O(n^2); empty O(1) | O(n) | [2_implementStackUsing1Queues.js](Javascript/7_Stack_Queues/2_implementStackUsing1Queues.js) |
| 3 | [Implement Queue using Stacks](https://leetcode.com/problems/implement-queue-using-stacks/) | Easy | push O(1); pop, peek O(1) amortized (O(n) worst); empty O(1) | O(n) | [3_implementQueueUsingStack.js](Javascript/7_Stack_Queues/3_implementQueueUsingStack.js) |
| 4 | [Valid Parentheses](https://leetcode.com/problems/valid-parentheses/) | Easy | O(n) | O(n) | [4_validParenthesis.js](Javascript/7_Stack_Queues/4_validParenthesis.js) |
| 5 | [Min Stack](https://leetcode.com/problems/min-stack/) | Medium | push, pop, top, getMin O(1) | O(n) | [5_minStack.js](Javascript/7_Stack_Queues/5_minStack.js) |
| 6 | [Remove Outermost Parentheses](https://leetcode.com/problems/remove-outermost-parentheses/) | Easy | O(n) | O(n) | [6_removeOuterMostParenthesis.js](Javascript/7_Stack_Queues/6_removeOuterMostParenthesis.js) |
| 7 | [Evaluate Reverse Polish Notation](https://leetcode.com/problems/evaluate-reverse-polish-notation/) | Medium | O(n) | O(n) | [7_evaluateReversePoliceNotation.js](Javascript/7_Stack_Queues/7_evaluateReversePoliceNotation.js) |
| 8 | [Next Greater Element I](https://leetcode.com/problems/next-greater-element-i/) | Easy | O(n+m) | O(n+m) | [8_nextGreaterElement1.js](Javascript/7_Stack_Queues/8_nextGreaterElement1.js) |
| 9 | [Daily Temperatures](https://leetcode.com/problems/daily-temperatures/) | Medium | O(n) | O(n) | [9_dailyTemperature.js](Javascript/7_Stack_Queues/9_dailyTemperature.js) |
| 10 | [Next Greater Element II](https://leetcode.com/problems/next-greater-element-ii/) | Medium | O(n) | O(n) | [10_nextGreaterElement.js](Javascript/7_Stack_Queues/10_nextGreaterElement.js) |
| 11 | [Rotting Oranges](https://leetcode.com/problems/rotting-oranges/) | Medium | O((m·n)^2) | O(m·n) | [11_rottingOranges.js](Javascript/7_Stack_Queues/11_rottingOranges.js) |

</details>

<details>
<summary><b>8. Binary Search</b> (10)</summary>

| # | Problem | Difficulty | Time | Space | Solution |
|---|---------|------------|------|-------|----------|
| 1 | [Sqrt(x)](https://leetcode.com/problems/sqrtx/) | Easy | O(log x) | O(1) | [1_squareRootOfX.js](Javascript/8_Binary_Search_Algorithum/1_squareRootOfX.js) |
| 2 | [Guess Number Higher or Lower](https://leetcode.com/problems/guess-number-higher-or-lower/) | Easy | O(log n) | O(1) | [2_guessNumberHighOrLow.js](Javascript/8_Binary_Search_Algorithum/2_guessNumberHighOrLow.js) |
| 3 | [Search in Rotated Sorted Array](https://leetcode.com/problems/search-in-rotated-sorted-array/) | Medium | O(log n) | O(1) | [3_searchInRotatedSortedArray.js](Javascript/8_Binary_Search_Algorithum/3_searchInRotatedSortedArray.js) |
| 4 | [First Bad Version](https://leetcode.com/problems/first-bad-version/) | Easy | O(log n) | O(1) | [4_firstBadVersion.js](Javascript/8_Binary_Search_Algorithum/4_firstBadVersion.js) |
| 5 | [Find Peak Element](https://leetcode.com/problems/find-peak-element/) | Medium | O(log n) | O(1) | [5_findPeakElement.js](Javascript/8_Binary_Search_Algorithum/5_findPeakElement.js) |
| 6 | [Find Minimum in Rotated Sorted Array](https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/) | Medium | O(log n) | O(1) | [6_findMinInRotatedSortedArray.js](Javascript/8_Binary_Search_Algorithum/6_findMinInRotatedSortedArray.js) |
| 7 | [Find First and Last Position of Element in Sorted Array](https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/) | Medium | O(log n) | O(1) | [7_findFirstAndLastPosInSortedArray.js](Javascript/8_Binary_Search_Algorithum/7_findFirstAndLastPosInSortedArray.js) |
| 8 | [Peak Index in a Mountain Array](https://leetcode.com/problems/peak-index-in-a-mountain-array/) | Medium | O(log n) | O(1) | [8_findIndexInMountainArray.js](Javascript/8_Binary_Search_Algorithum/8_findIndexInMountainArray.js) |
| 9 | [Single Element in a Sorted Array](https://leetcode.com/problems/single-element-in-a-sorted-array/) | Medium | O(log n) | O(1) | [9_singleElementInSortedArray.js](Javascript/8_Binary_Search_Algorithum/9_singleElementInSortedArray.js) |
| 10 | [Find K Closest Elements](https://leetcode.com/problems/find-k-closest-elements/) | Medium | O(log n + k) | O(k) | [10_findKClosestElement.js](Javascript/8_Binary_Search_Algorithum/10_findKClosestElement.js) |

</details>

<details>
<summary><b>9. Two Pointers and Sliding Window</b> (13)</summary>

| # | Problem | Difficulty | Time | Space | Solution |
|---|---------|------------|------|-------|----------|
| 1 | [Two Sum](https://leetcode.com/problems/two-sum/) | Easy | O(n) | O(n) | [1_twoSum.js](Javascript/9_Two_Pointers_And_Sliding_Window/1_twoSum.js) |
| 2 | [Two Sum II - Input Array Is Sorted](https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/) | Medium | O(n) | O(1) | [2_twoSumInputArraySorted.js](Javascript/9_Two_Pointers_And_Sliding_Window/2_twoSumInputArraySorted.js) |
| 3 | [Is Subsequence](https://leetcode.com/problems/is-subsequence/) | Easy | O(m) | O(1) | [3_isSubsequence.js](Javascript/9_Two_Pointers_And_Sliding_Window/3_isSubsequence.js) |
| 4 | [Find the Index of the First Occurrence in a String](https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/) | Easy | O(h·n) | O(n) | [4_indexOfFirstOccuranceInString.js](Javascript/9_Two_Pointers_And_Sliding_Window/4_indexOfFirstOccuranceInString.js) |
| 5 | [Find the Index of the First Occurrence in a String (KMP)](https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/) | Easy | O(h + n) | O(n) | [5_KMPAlgo.js](Javascript/9_Two_Pointers_And_Sliding_Window/5_KMPAlgo.js) |
| 6 | [Intersection of Two Linked Lists](https://leetcode.com/problems/intersection-of-two-linked-lists/) | Easy | O(m + n) | O(1) | [6_intersectionOf2LinkedList.js](Javascript/9_Two_Pointers_And_Sliding_Window/6_intersectionOf2LinkedList.js) |
| 7 | [Container With Most Water](https://leetcode.com/problems/container-with-most-water/) | Medium | O(n) | O(1) | [7_contqinerWithMostWater.js](Javascript/9_Two_Pointers_And_Sliding_Window/7_contqinerWithMostWater.js) |
| 8 | [3Sum](https://leetcode.com/problems/3sum/) | Medium | O(n^2) | O(1) extra | [8_3Sum.js](Javascript/9_Two_Pointers_And_Sliding_Window/8_3Sum.js) |
| 9 | [Trapping Rain Water](https://leetcode.com/problems/trapping-rain-water/) | Hard | O(n) | O(n) | [9_trappingRainWater.js](Javascript/9_Two_Pointers_And_Sliding_Window/9_trappingRainWater.js) |
| 10 | [Longest Substring Without Repeating Characters](https://leetcode.com/problems/longest-substring-without-repeating-characters/) | Medium | O(n) | O(min(n, σ)) | [10_longestSubstringWithoutRepeatChar.js](Javascript/9_Two_Pointers_And_Sliding_Window/10_longestSubstringWithoutRepeatChar.js) |
| 11 | [Longest Repeating Character Replacement](https://leetcode.com/problems/longest-repeating-character-replacement/) | Medium | O(n·σ) | O(σ) | [11_longestRepeatingCharReplacement.js](Javascript/9_Two_Pointers_And_Sliding_Window/11_longestRepeatingCharReplacement.js) |
| 12 | [Permutation in String](https://leetcode.com/problems/permutation-in-string/) | Medium | O(n + 26·m) | O(1) | [12_permutationsInAString.js](Javascript/9_Two_Pointers_And_Sliding_Window/12_permutationsInAString.js) |
| 13 | [Sliding Window Maximum](https://leetcode.com/problems/sliding-window-maximum/) | Hard | O(n·k) | O(k) | [13_slidingWindowMax.js](Javascript/9_Two_Pointers_And_Sliding_Window/13_slidingWindowMax.js) |

</details>

### Python

<details>
<summary><b>1. Warm Up</b> (1)</summary>

| # | Problem | Difficulty | Time | Space | Solution |
|---|---------|------------|------|-------|----------|
| 1 | Search Element in List |  |  |  | [searchElementInList.py](Python/1_Warm_Up/searchElementInList.py) |

</details>

<!-- INDEX:END -->

## Progress and roadmap

See [GUIDE.md](GUIDE.md) for the topic roadmap and progress log.
