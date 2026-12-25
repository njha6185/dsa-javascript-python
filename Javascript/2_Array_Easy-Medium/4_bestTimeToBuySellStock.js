// You are given an array prices where prices[i] is the price of a given stock on the ith day.

// You want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock.

// Return the maximum profit you can achieve from this transaction. If you cannot achieve any profit, return 0.

// Example 1:

// Input: prices = [7,1,5,3,6,4]
// Output: 5
// Explanation: Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 6-1 = 5.

// Example 2:

// Input: prices = [7,6,4,3,1]
// Output: 0
// Explanation: No transaction makes a profit, so the max profit is 0.

// Complexity: Time O(n) | Space O(1) | one pass tracking min price and best profit; n = prices length


/**
 * @param {number[]} prices
 * @return {number}
 */
var maxProfit = function(prices) {
    let min=prices[0];
    let maxp=0;
    for(let i=1; i<prices.length; i++){
        let diff=prices[i]-min
        if(diff>maxp){
            maxp=diff
        }
        if(min > prices[i]){
            min=prices[i]
        }
    }
    return maxp;
};

const prices = [7, 1, 5, 3, 6, 4];

console.log(maxProfit(prices));