// Module registry — central source of truth for ordering and metadata

const moduleList = [
  {
    id: 'what-is-system-design',
    number: 1,
    title: 'What is System Design?',
    subtitle: 'The big picture, from lemonade stand to global platform',
    color: 'var(--mod-1)',
    estimatedMinutes: 15
  },
  {
    id: 'networking-basics',
    number: 2,
    title: 'Networking Basics',
    subtitle: 'DNS, HTTP, TCP/IP — what happens when you type a URL',
    color: 'var(--mod-2)',
    estimatedMinutes: 20
  },
  {
    id: 'databases',
    number: 3,
    title: 'Databases',
    subtitle: 'SQL vs NoSQL, CAP theorem, sharding, replication',
    color: 'var(--mod-3)',
    estimatedMinutes: 25
  },
  {
    id: 'caching',
    number: 4,
    title: 'Caching',
    subtitle: 'Redis, Memcached, eviction policies, cache patterns',
    color: 'var(--mod-4)',
    estimatedMinutes: 20
  },
  {
    id: 'load-balancing',
    number: 5,
    title: 'Load Balancing',
    subtitle: 'Algorithms, health checks, L4 vs L7',
    color: 'var(--mod-5)',
    estimatedMinutes: 18
  },
  {
    id: 'message-queues',
    number: 6,
    title: 'Message Queues',
    subtitle: 'Kafka, RabbitMQ, pub/sub, delivery guarantees',
    color: 'var(--mod-6)',
    estimatedMinutes: 22
  },
  {
    id: 'distributed-file-systems',
    number: 7,
    title: 'Distributed File Systems',
    subtitle: 'HDFS, object storage, replication strategies',
    color: 'var(--mod-7)',
    estimatedMinutes: 18
  },
  {
    id: 'microservices-vs-monolith',
    number: 8,
    title: 'Microservices vs Monolith',
    subtitle: 'When to split, service mesh, saga pattern',
    color: 'var(--mod-8)',
    estimatedMinutes: 22
  },
  {
    id: 'api-design',
    number: 9,
    title: 'API Design',
    subtitle: 'REST, GraphQL, gRPC, versioning, rate limiting',
    color: 'var(--mod-9)',
    estimatedMinutes: 20
  },
  {
    id: 'real-world-designs',
    number: 10,
    title: 'Real-World Designs',
    subtitle: 'URL shortener, Twitter, Netflix, WhatsApp',
    color: 'var(--mod-10)',
    estimatedMinutes: 35
  },
  {
    id: 'interview-practice',
    number: 11,
    title: 'Interview Practice',
    subtitle: 'Estimation, structured approach, practice problems',
    color: 'var(--mod-11)',
    estimatedMinutes: 30
  }
];

// Lazy-loaded module content — will be populated on demand
const moduleContentCache = {};

export function getModuleList() {
  return moduleList;
}

export function getModuleMeta(id) {
  return moduleList.find(m => m.id === id) || null;
}

export function getNextModule(id) {
  const idx = moduleList.findIndex(m => m.id === id);
  return idx >= 0 && idx < moduleList.length - 1 ? moduleList[idx + 1] : null;
}

export function getPreviousModule(id) {
  const idx = moduleList.findIndex(m => m.id === id);
  return idx > 0 ? moduleList[idx - 1] : null;
}

export async function getModuleContent(id) {
  if (moduleContentCache[id]) {
    return moduleContentCache[id];
  }
  try {
    const mod = await import(`../modules/${getModuleMeta(id).number.toString().padStart(2, '0')}-${id}.js`);
    moduleContentCache[id] = mod.default;
    return mod.default;
  } catch (e) {
    console.warn(`Module "${id}" not yet available:`, e);
    return null;
  }
}
