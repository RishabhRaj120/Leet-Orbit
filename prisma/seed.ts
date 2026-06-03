import { PrismaClient, Difficulty, Platform, ProblemStatus } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const problems = [
    {
      name: 'Two Sum',
      platform: Platform.LEETCODE,
      url: 'https://leetcode.com/problems/two-sum/',
      difficulty: Difficulty.EASY,
      topics: ['Array', 'Hash Table'],
      notes: 'Use a hash map to store complements.',
      keyObservation: 'Complement is target - current element',
      pattern: 'Hash Map',
      currentStage: 0,
      nextReviewDate: new Date(), // Due today
      status: ProblemStatus.ACTIVE,
    },
    {
      name: 'LRU Cache',
      platform: Platform.LEETCODE,
      url: 'https://leetcode.com/problems/lru-cache/',
      difficulty: Difficulty.MEDIUM,
      topics: ['Hash Table', 'Linked List', 'Design', 'Doubly-Linked List'],
      notes: 'Need O(1) for both get and put.',
      keyObservation: 'Combine Hash Map with Doubly Linked List',
      pattern: 'Data Structure Design',
      currentStage: 2,
      nextReviewDate: new Date(new Date().getTime() - 24 * 60 * 60 * 1000), // Overdue by 1 day
      status: ProblemStatus.ACTIVE,
    },
    {
      name: 'Merge k Sorted Lists',
      platform: Platform.LEETCODE,
      url: 'https://leetcode.com/problems/merge-k-sorted-lists/',
      difficulty: Difficulty.HARD,
      topics: ['Linked List', 'Divide and Conquer', 'Heap (Priority Queue)', 'Merge Sort'],
      notes: 'Can use a min-heap or divide and conquer.',
      keyObservation: 'Always extract the minimum from k lists',
      pattern: 'K-way Merge',
      currentStage: 1,
      nextReviewDate: new Date(new Date().getTime() + 24 * 60 * 60 * 1000 * 2), // Due in 2 days
      status: ProblemStatus.ACTIVE,
    },
    {
      name: 'Watermelon',
      platform: Platform.CODEFORCES,
      url: 'https://codeforces.com/problemset/problem/4/A',
      difficulty: Difficulty.EASY,
      topics: ['Math', 'Brute Force'],
      notes: 'Just check if even and greater than 2.',
      keyObservation: 'Can be divided into two even parts if w % 2 == 0 and w > 2',
      pattern: 'Math',
      currentStage: 5,
      nextReviewDate: new Date(new Date().getTime() + 24 * 60 * 60 * 1000 * 30),
      status: ProblemStatus.MASTERED,
    },
    {
      name: 'Climbing Stairs',
      platform: Platform.LEETCODE,
      url: 'https://leetcode.com/problems/climbing-stairs/',
      difficulty: Difficulty.EASY,
      topics: ['Math', 'Dynamic Programming', 'Memoization'],
      notes: 'It is just Fibonacci sequence.',
      keyObservation: 'dp[i] = dp[i-1] + dp[i-2]',
      pattern: 'Fibonacci DP',
      currentStage: 0,
      nextReviewDate: new Date(), // Due today
      status: ProblemStatus.ACTIVE,
    }
  ]

  console.log('Start seeding ...')
  for (const p of problems) {
    const problem = await prisma.problem.upsert({
      where: {
        platform_name: {
          platform: p.platform,
          name: p.name,
        },
      },
      update: {},
      create: p,
    })
    console.log(`Created problem with id: ${problem.id}`)
  }
  console.log('Seeding finished.')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
