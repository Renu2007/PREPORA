export interface SubjectEntry {
  id: string;
  name: string;
  shortLabel: string;
  description: string;
  topics: readonly string[];
}

export const SUBJECT_CATALOG: readonly SubjectEntry[] = [
  {
    id: 'c-programming',
    name: 'C Programming',
    shortLabel: 'C',
    description: 'Memory model, pointers, arrays, structs, file I/O, and preprocessor control.',
    topics: [
      'Pointers & Pointer Arithmetic',
      'Dynamic Memory Allocation (malloc, calloc, realloc, free)',
      'Arrays, Strings & Multi-Dimensional Arrays',
      'Structures, Unions & Bit Fields',
      'Functions, Recursion & Storage Classes',
      'File Handling & Preprocessor Directives',
    ],
  },
  {
    id: 'python-programming',
    name: 'Python Programming',
    shortLabel: 'Python',
    description: 'Core data structures, functions, OOP, iterators, exceptions, and modules.',
    topics: [
      'Lists, Tuples, Sets & Dictionaries',
      'List/Dict Comprehensions & Slicing',
      'Functions, Closures & Decorators',
      'Iterators, Generators & Yield',
      'Object-Oriented Programming & Inheritance',
      'Exception Handling, File I/O & Modules',
    ],
  },
  {
    id: 'data-structures',
    name: 'Data Structures',
    shortLabel: 'DSA',
    description: 'Linear structures, trees, heaps, graphs, hashing, and complexity trade-offs.',
    topics: [
      'Arrays & Linked Lists (Singly, Doubly, Circular)',
      'Stacks, Queues & Deques',
      'Binary Trees, BST & AVL Rotations',
      'Heaps & Priority Queues',
      'Graphs, BFS, DFS & Shortest Paths',
      'Hashing & Collision Resolution Techniques',
    ],
  },
  {
    id: 'dbms',
    name: 'DBMS',
    shortLabel: 'DBMS',
    description: 'Relational design, normalization, SQL, indexing, transactions, and locking.',
    topics: [
      'ER Modeling & Relational Algebra',
      'Functional Dependencies & Normalization (1NF–BCNF)',
      'SQL Queries, Subqueries & Joins',
      'Indexing, B-Trees & B+ Trees',
      'Transactions & ACID Properties',
      'Concurrency Control, Deadlocks & Recovery',
    ],
  },
  {
    id: 'operating-systems',
    name: 'Operating Systems',
    shortLabel: 'OS',
    description: 'Processes, CPU scheduling, synchronization, deadlocks, and virtual memory.',
    topics: [
      'Processes, Threads & Context Switching',
      'CPU Scheduling Algorithms (FCFS, SJF, RR, MLQ)',
      'Process Synchronization, Mutexes & Semaphores',
      'Deadlocks: Detection, Prevention & Banker’s Algorithm',
      'Memory Management, Paging & Segmentation',
      'Virtual Memory, Page Replacement & Disk Scheduling',
    ],
  },
  {
    id: 'computer-networks',
    name: 'Computer Networks',
    shortLabel: 'CN',
    description: 'Layered architectures, framing, IP routing, TCP/UDP, and application protocols.',
    topics: [
      'OSI & TCP/IP Reference Models',
      'Data Link Layer, Framing & Error Detection (CRC)',
      'MAC Protocols (CSMA/CD, CSMA/CA, ALOHA)',
      'IPv4/IPv6 Addressing, CIDR & Subnetting',
      'Routing Algorithms (Distance Vector, Link State, BGP)',
      'TCP/UDP, Flow Control & Congestion Control',
      'Application Layer Protocols (HTTP, DNS, SMTP) & TLS',
    ],
  },
] as const;

export function getTopicsForSubject(subjectName: string): readonly string[] {
  const match = SUBJECT_CATALOG.find(
    (s) => s.name.toLowerCase() === subjectName.trim().toLowerCase(),
  );
  return match ? match.topics : [];
}
