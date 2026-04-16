window.APEXFORGE_CURATED_BANK = [
  {
    id: "curated-gcd-lcm-pairs",
    type: "integer",
    typeLabel: "Integer Answer",
    title: "GCD-LCM Compression",
    statement:
      "How many ordered pairs of positive integers (a, b) satisfy gcd(a, b) = 6 and lcm(a, b) = 180?",
    answer: 8,
    hints: [
      "Factor out the gcd first: write a = 6x and b = 6y with gcd(x, y) = 1.",
      "Then xy is fixed, and each prime power in xy must go entirely to exactly one of x or y."
    ],
    solution:
      "Let a = 6x and b = 6y with gcd(x, y) = 1. Then lcm(a, b) = 6xy = 180, so xy = 30 = 2 * 3 * 5. Since x and y are coprime, each prime power goes wholly to either x or y. There are 2^3 = 8 ordered assignments, so the number of ordered pairs is 8.",
    altMethod:
      "You can also use the identity gcd(a, b) * lcm(a, b) = ab to get ab = 1080, then divide by 36 to recover xy = 30 before using coprimality.",
    meta: {
      rating: 1760,
      expectedTimeMs: 82000,
      topics: { "Number Theory": 0.7, Algebra: 0.3 },
      source: "Curated Core",
      quality: "Olympiad-Style Compression",
      trainingFocus: "Converts a structural number theory condition into a prime-assignment count.",
      preferredModes: ["adaptive", "exam", "grind"]
    }
  },
  {
    id: "curated-stars-bars-bound",
    type: "integer",
    typeLabel: "Integer Answer",
    title: "Constraint Injection",
    statement:
      "How many positive integer solutions satisfy x + y + z = 10 with x <= 4?",
    answer: 26,
    hints: [
      "Count all positive solutions first, then remove the bad ones with x >= 5.",
      "For the bad cases, shift x by 4 or 5 carefully so the transformed variables stay positive."
    ],
    solution:
      "Total positive solutions to x + y + z = 10 are C(9, 2) = 36. For x >= 5, let x' = x - 4, so x' >= 1 and x' + y + z = 6. The number of such positive solutions is C(5, 2) = 10. Hence the required count is 36 - 10 = 26.",
    altMethod:
      "If you prefer nonnegative variables, set x = a + 1, y = b + 1, z = c + 1 and convert to a bounded stars-and-bars problem with a <= 3.",
    meta: {
      rating: 1710,
      expectedTimeMs: 76000,
      topics: { Combinatorics: 0.8, DP: 0.2 },
      source: "Curated Core",
      quality: "Exam-Pressure Counting",
      trainingFocus: "Tests inclusion-exclusion instinct under a small but easy-to-miss bound.",
      preferredModes: ["adaptive", "exam", "grind"]
    }
  },
  {
    id: "curated-permutation-reversal",
    type: "integer",
    typeLabel: "Integer Answer",
    title: "Permutation Mirror Duel",
    statement:
      "Using the digits 1, 2, 3, 4, 5 exactly once each, how many 5-digit numbers are greater than their digit-reversal?",
    answer: 60,
    hints: [
      "Pair every number with its reversal.",
      "Ask whether any number can equal its own reversal under the no-repetition condition."
    ],
    solution:
      "There are 5! = 120 such numbers. Pair each number N with its reversal R. Since the digits are all distinct, N cannot equal R. So each pair contributes exactly one number that is larger than its reversal. Therefore the answer is 120 / 2 = 60.",
    altMethod:
      "You can compare the first differing digit from the ends, but pairing is the cleaner pressure-proof route.",
    meta: {
      rating: 1680,
      expectedTimeMs: 68000,
      topics: { Combinatorics: 0.75, Algebra: 0.25 },
      source: "Curated Core",
      quality: "Pattern Recognition",
      trainingFocus: "Rewards symmetry recognition over brute-force counting.",
      preferredModes: ["adaptive", "blitz", "exam"]
    }
  },
  {
    id: "curated-loop-divisor-sum",
    type: "integer",
    typeLabel: "Hybrid Math -> Code",
    title: "Loop Count Without Running",
    statement:
      "Determine the value of ops after the following code executes.",
    snippet:
      "int ops = 0;\nfor (int i = 1; i <= 8; ++i) {\n    for (int j = i; j <= 8; j += i) {\n        ops++;\n    }\n}",
    answer: 20,
    hints: [
      "For fixed i, count how many multiples of i are at most 8.",
      "The inner loop contributes floor(8 / i) operations."
    ],
    solution:
      "For each i from 1 to 8, the inner loop runs floor(8 / i) times. So ops = 8 + 4 + 2 + 2 + 1 + 1 + 1 + 1 = 20.",
    altMethod:
      "This is also the sum of divisor-contribution counts over the interval, a common CP counting pattern.",
    meta: {
      rating: 1820,
      expectedTimeMs: 86000,
      topics: { "Data Structures": 0.15, DP: 0.15, "Number Theory": 0.2, Greedy: 0.1, Algebra: 0.4 },
      source: "Curated Core",
      quality: "Hybrid Signal",
      trainingFocus: "Builds the habit of collapsing loops into arithmetic counts instead of simulating.",
      preferredModes: ["adaptive", "exam", "grind"]
    }
  },
  {
    id: "curated-floor-bucket",
    type: "integer",
    typeLabel: "Integer Answer",
    title: "Floor Bucket Geometry",
    statement:
      "For how many positive integers n does floor(100 / n) = 3 hold?",
    answer: 8,
    hints: [
      "Translate floor(100 / n) = 3 into a double inequality.",
      "You need 3 <= 100 / n < 4."
    ],
    solution:
      "The condition floor(100 / n) = 3 means 3 <= 100 / n < 4. This gives 25 < n <= 100/3, so 25 < n <= 33.333... Hence n can be 26, 27, 28, 29, 30, 31, 32, 33: 8 values.",
    altMethod:
      "This is the same bucket idea used in optimizing loops over distinct values of floor(N / i).",
    meta: {
      rating: 1740,
      expectedTimeMs: 70000,
      topics: { "Number Theory": 0.45, "Binary Search": 0.15, Algebra: 0.4 },
      source: "Curated Core",
      quality: "CP Number Sense",
      trainingFocus: "Sharpens the interval-view of floor expressions, which matters in CP and JEE alike.",
      preferredModes: ["adaptive", "blitz", "grind"]
    }
  },
  {
    id: "curated-dsu-complexity",
    type: "single",
    typeLabel: "MCQ Single",
    title: "Union-Find Complexity Signal",
    statement:
      "If a Disjoint Set Union structure uses both path compression and union by size/rank, the amortized time per operation is best described as",
    options: [
      "O(1) worst case",
      "O(log n) amortized",
      "O(alpha(n)) amortized",
      "O(sqrt(log n)) amortized"
    ],
    answer: 2,
    hints: [
      "This is one of the rare places where inverse Ackermann genuinely appears in practice.",
      "The bound is amortized, not worst-case constant."
    ],
    solution:
      "With both path compression and union by rank/size, DSU operations run in O(alpha(n)) amortized time, where alpha is the inverse Ackermann function.",
    altMethod:
      "For contest thinking, you can remember this as effectively constant, but the precise answer is inverse Ackermann.",
    meta: {
      rating: 1780,
      expectedTimeMs: 66000,
      topics: { "Data Structures": 0.8, Graphs: 0.2 },
      source: "Curated Core",
      quality: "Theory Precision",
      trainingFocus: "Forces precise algorithmic language instead of hand-wavy 'almost O(1)' answers.",
      preferredModes: ["adaptive", "exam"]
    }
  },
  {
    id: "curated-bsa-partition",
    type: "single",
    typeLabel: "MCQ Single",
    title: "Technique Identification Under Noise",
    statement:
      "You must split an array of positive integers into exactly k contiguous parts so that the maximum part-sum is minimized. Which approach is the most standard high-signal solution?",
    options: [
      "Greedy by always closing the current segment as early as possible, no search needed",
      "Binary search on answer with a greedy feasibility check",
      "Two pointers because the array entries are positive",
      "Simple DFS over all cut positions"
    ],
    answer: 1,
    hints: [
      "The target quantity is an optimum value, not a direct construction.",
      "Can you test whether a proposed maximum segment sum is feasible?"
    ],
    solution:
      "The standard solution is binary search on the answer. For a candidate maximum sum X, greedily count how many segments are needed if no segment sum may exceed X. That feasibility is monotone, which makes binary search valid.",
    altMethod:
      "DP also exists for some variants, but under large constraints the binary-search-plus-greedy route is the intended high-signal solution.",
    meta: {
      rating: 1810,
      expectedTimeMs: 82000,
      topics: { "Binary Search": 0.6, Greedy: 0.25, DP: 0.15 },
      source: "Curated Core",
      quality: "Technique Discrimination",
      trainingFocus: "Tests whether the solver recognizes the optimization + monotone-feasibility pattern quickly.",
      preferredModes: ["adaptive", "exam", "grind"]
    }
  },
  {
    id: "curated-mod-inverse-multi",
    type: "multi",
    typeLabel: "MCQ Multiple",
    title: "Modular Inverse Truth Filter",
    statement:
      "Select all correct statements about modular inverses.",
    options: [
      "An integer a has an inverse modulo m if and only if gcd(a, m) = 1.",
      "If m is prime, then every non-zero residue class modulo m has an inverse.",
      "Zero has an inverse modulo every prime because primes have no zero divisors.",
      "If an inverse of a modulo m exists, then it is unique modulo m."
    ],
    answer: [0, 1, 3],
    hints: [
      "Existence is tied to coprimality.",
      "Uniqueness is modulo m, not as an ordinary integer."
    ],
    solution:
      "Statements 1, 2 and 4 are correct. An inverse exists exactly when gcd(a, m) = 1. Over a prime modulus, every non-zero residue is invertible. If an inverse exists, it is unique modulo m. Zero is never invertible.",
    altMethod:
      "You can justify uniqueness by assuming ax ≡ 1 (mod m) and ay ≡ 1 (mod m), then subtracting to get a(x - y) ≡ 0 (mod m).",
    meta: {
      rating: 1840,
      expectedTimeMs: 87000,
      topics: { "Number Theory": 0.85, Algebra: 0.15 },
      source: "Curated Core",
      quality: "Concept Filter",
      trainingFocus: "Separates genuine modular arithmetic understanding from memorized isolated facts.",
      preferredModes: ["adaptive", "exam"]
    }
  },
  {
    id: "curated-toposort-multi",
    type: "multi",
    typeLabel: "MCQ Multiple",
    title: "Topological Sort Integrity Check",
    statement:
      "Select all correct statements about topological ordering in directed graphs.",
    options: [
      "Every DAG has at least one topological ordering.",
      "A directed graph containing a cycle can still have a valid topological order if we start from the right node.",
      "Kahn's algorithm can detect the presence of a cycle by counting how many vertices are processed.",
      "If a graph has a topological order, then it must be acyclic."
    ],
    answer: [0, 2, 3],
    hints: [
      "Topological order and acyclicity are effectively equivalent.",
      "In Kahn's algorithm, watch what happens when no indegree-zero node exists before all vertices are processed."
    ],
    solution:
      "Statements 1, 3 and 4 are correct. DAGs always admit at least one topological order. If Kahn's algorithm processes fewer than n vertices, a cycle exists. A graph has a topological order if and only if it is acyclic. A cyclic directed graph cannot be topologically ordered by any starting trick.",
    altMethod:
      "The DFS finishing-time view gives the same acyclic characterization from another angle.",
    meta: {
      rating: 1800,
      expectedTimeMs: 84000,
      topics: { Graphs: 0.8, "Data Structures": 0.2 },
      source: "Curated Core",
      quality: "Graph Theory Precision",
      trainingFocus: "Pushes past rote implementation into structural understanding of DAG orderings.",
      preferredModes: ["adaptive", "exam", "grind"]
    }
  }
];
