
// You are given an m x n grid where each cell can have one of three values:

// 0 representing an empty cell,
// 1 representing a fresh orange, or
// 2 representing a rotten orange.
// Every minute, any fresh orange that is 4-directionally adjacent to a rotten orange becomes rotten.

// Return the minimum number of minutes that must elapse until no cell has a fresh orange. If this is impossible, return -1.

 

// Example 1:


// Input: grid = [[2,1,1],[1,1,0],[0,1,1]]
// Output: 4
// Example 2:

// Input: grid = [[2,1,1],[0,1,1],[1,0,1]]
// Output: -1
// Explanation: The orange in the bottom left corner (row 2, column 0) is never rotten, because rotting only happens 4-directionally.
// Example 3:

// Input: grid = [[0,2]]
// Output: 0
// Explanation: Since there are already no fresh oranges at minute 0, the answer is just 0.
 

// Constraints:

// m == grid.length
// n == grid[i].length
// 1 <= m, n <= 10
// grid[i][j] is 0, 1, or 2.

// Complexity: Time O((m·n)^2) | Space O(m·n) | BFS on an m×n grid; q.shift() is O(queue length) in JS (O(m·n) with a real queue)

/**
 * @param {number[][]} grid
 * @return {number}
 */
var orangesRotting = function (grid) {
    let m = grid.length
    let n = grid[0].length
    let min = 0
    let q = []
    // push rotten orange in queue
    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) {
            if (grid[i][j] === 2) q.push([i, j, min])
        }
    }
    let maxMin = 0
    // now loop through to propogate rotten effect
    while (q.length) {
        let rot = q.shift() // get rotten from q
        let [i, j, min] = rot
        // mark top bottom left right rotten if lies within boundary
        if (i + 1 < m && grid[i + 1][j] === 1) {
            grid[i + 1][j] = 2
            q.push([i + 1, j, min + 1])
        } //right
        if (i - 1 >= 0 && grid[i - 1][j] === 1) {
            grid[i - 1][j] = 2
            q.push([i - 1, j, min + 1])
        } // left
        if (j + 1 < n && grid[i][j + 1] === 1) {
            grid[i][j + 1] = 2
            q.push([i, j + 1, min + 1])
        } // top
        if (j - 1 >= 0 && grid[i][j - 1] === 1) {
            grid[i][j - 1] = 2
            q.push([i, j - 1, min + 1])
        } // bottom
        maxMin = Math.max(min, maxMin)
    }

    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) {
            if (grid[i][j] === 1) return -1
        }
    }
    return maxMin
};