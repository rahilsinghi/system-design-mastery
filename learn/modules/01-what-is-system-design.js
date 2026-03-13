// Module 1: What is System Design?
// Story: A lemonade stand that grows into a global franchise

import { singleVsDistributed, scalabilityDiagram, threeePillars } from '../js/diagrams.js';

export default {
  id: 'what-is-system-design',
  sections: [
    {
      type: 'story',
      title: 'The Lemonade Stand',
      content: `Imagine you open a lemonade stand on a sunny street corner. You're the only worker — you take orders, squeeze lemons, pour cups, and collect money. Life is simple.

**One person does everything. One table holds everything. One location serves everyone.**

This is a _single-server architecture_. Your laptop running a web app, connected to a database on the same machine. It works beautifully... until it doesn't.

One day, a heat wave hits. Your line stretches around the block. People are leaving before they get served. You're squeezing lemons as fast as you can, but you physically can't go faster. Your stand is _overwhelmed_.

This is the moment every successful software system faces: **you've outgrown your single server**. The question isn't _if_ you'll hit this wall — it's _when_. And that's where system design begins.`
    },
    {
      type: 'concept',
      title: 'What Exactly is System Design?',
      content: `System design is the art of defining the **architecture, components, and data flow** of a system to satisfy a set of requirements.

It answers questions like:

- How do we handle 10 million users instead of 10?
- What happens when a server crashes at 3 AM?
- How do we add new features without breaking existing ones?
- Where does the data live, and how fast can we access it?

Think of it as the **blueprint for software at scale**. An architect doesn't just draw one room — they plan how electricity flows, where pipes go, how people move between floors, and what happens during an earthquake. System design does the same for software.

**In interviews**, you'll be asked to design systems like Twitter, Netflix, or a URL shortener. The interviewer isn't looking for working code — they want to see how you _think_ about problems at scale.`
    },
    {
      type: 'interactive',
      title: 'Single Server vs Distributed',
      content: `Let's go back to our lemonade stand. Toggle between the two architectures to see the difference.

**Single server**: Everything runs on one machine. Simple, but fragile.
**Distributed**: Work is spread across multiple machines with a load balancer directing traffic.`,
      diagram: true,
      diagramInit: (container, controlsEl) => {
        let mode = 'single';
        singleVsDistributed(container, mode);

        if (controlsEl) {
          controlsEl.innerHTML = `
            <button class="diagram-controls__btn diagram-controls__btn--active" data-mode="single">Single Server</button>
            <button class="diagram-controls__btn" data-mode="distributed">Distributed</button>
          `;
          controlsEl.querySelectorAll('.diagram-controls__btn').forEach(btn => {
            btn.addEventListener('click', () => {
              mode = btn.dataset.mode;
              singleVsDistributed(container, mode);
              controlsEl.querySelectorAll('.diagram-controls__btn').forEach(b =>
                b.classList.toggle('diagram-controls__btn--active', b.dataset.mode === mode)
              );
            });
          });
        }
      }
    },
    {
      type: 'story',
      title: 'Growing the Stand: A Scaling Story',
      content: `Back to the lemonade stand. The heat wave isn't going away. You have two options:

**Option 1: Get a bigger table.** Buy a commercial-grade juicer, a bigger cooler, a wider counter. You can now serve twice as many people. But there's a limit — you can only fit so much equipment in one spot, and you're still the only worker.

This is **vertical scaling** (or "scaling up"). You upgrade your single machine — more CPU, more RAM, faster disk. It's simple but expensive, and there's always a ceiling.

**Option 2: Open more stands.** Train some friends, set up three stands on different corners, and put someone at the main intersection to direct people to the shortest line.

This is **horizontal scaling** (or "scaling out"). You add more machines and distribute the load. It's more complex to coordinate, but there's no ceiling — you can always add another stand.

The person directing traffic? That's a **load balancer**. The training manual you wrote? That's your **deployment configuration**. The walkie-talkies between stands? That's your **network layer**.

_Every concept in system design maps to something intuitive. The hard part is knowing which tool to reach for when._`
    },
    {
      type: 'interactive',
      title: 'Vertical vs Horizontal Scaling',
      content: `See the difference between making one machine bigger vs adding more machines.`,
      diagram: true,
      diagramInit: (container, controlsEl) => {
        let mode = 'vertical';
        scalabilityDiagram(container, mode);

        if (controlsEl) {
          controlsEl.innerHTML = `
            <button class="diagram-controls__btn diagram-controls__btn--active" data-mode="vertical">Vertical (Scale Up)</button>
            <button class="diagram-controls__btn" data-mode="horizontal">Horizontal (Scale Out)</button>
          `;
          controlsEl.querySelectorAll('.diagram-controls__btn').forEach(btn => {
            btn.addEventListener('click', () => {
              mode = btn.dataset.mode;
              scalabilityDiagram(container, mode);
              controlsEl.querySelectorAll('.diagram-controls__btn').forEach(b =>
                b.classList.toggle('diagram-controls__btn--active', b.dataset.mode === mode)
              );
            });
          });
        }
      }
    },
    {
      type: 'concept',
      title: 'The Three Pillars',
      content: `Every system design conversation revolves around three fundamental properties. Memorize these — they'll come up in every interview and every architecture decision.

**Reliability** — The system works correctly even when things go wrong. Servers crash, networks split, disks fail. A reliable system handles these gracefully. Your lemonade stand needs a backup plan when you run out of ice.

**Scalability** — The system can handle growth. More users, more data, more requests. If your stand goes viral on social media tomorrow, can you serve 100x the customers? Scalability means having a plan for that.

**Maintainability** — The system is easy to work on. New team members can understand it. You can add features without breaking existing ones. You can fix bugs quickly. If your lemonade recipe is only in your head and you get sick, the business stops.

These three properties often _trade off_ against each other. Making a system highly reliable (redundant servers, backups) costs more and adds complexity (harder to maintain). The art of system design is finding the right balance for your specific needs.`,
      diagram: true,
      diagramInit: (container) => {
        threeePillars(container);
      }
    },
    {
      type: 'code',
      title: 'Your First System Design Sketch',
      language: 'python',
      content: `System design isn't just diagrams — it eventually becomes code. Here's a simple example of how a basic web service maps to the concepts we've discussed.`,
      code: `# A simple web service — the building block of any system
from flask import Flask, jsonify
import redis
import psycopg2

app = Flask(__name__)

# Cache layer — like having pre-made cups ready to go
cache = redis.Redis(host='cache-server', port=6379)

# Database — like your recipe book and sales ledger
db = psycopg2.connect(host='db-server', dbname='lemonade')

@app.route('/menu')
def get_menu():
    # Try cache first (fast!) — check the pre-made cups
    cached = cache.get('menu')
    if cached:
        return jsonify({"source": "cache", "data": cached.decode()})

    # Cache miss — go to the database (slower)
    cursor = db.cursor()
    cursor.execute("SELECT * FROM menu_items WHERE available = true")
    items = cursor.fetchall()

    # Store in cache for next time
    cache.set('menu', str(items), ex=300)  # expires in 5 min

    return jsonify({"source": "database", "data": items})`,
      explanation: 'This 20-line example already uses three system design concepts: a web server (Flask), a cache (Redis), and a database (PostgreSQL). Every large system is built from these same building blocks, just at a much larger scale.'
    },
    {
      type: 'concept',
      title: 'The System Design Interview Framework',
      content: `When you hear "Design Twitter" in an interview, don't panic. Follow this framework:

**Step 1: Clarify Requirements (3-5 min)**
What features exactly? Read vs write heavy? How many users? What's the acceptable latency?

**Step 2: Back-of-Envelope Estimation (3-5 min)**
How many requests per second? How much storage do we need? What's the read/write ratio?

**Step 3: High-Level Design (10-15 min)**
Draw the major components: clients, load balancer, web servers, cache, database, message queue. Show how data flows between them.

**Step 4: Deep Dive (10-15 min)**
The interviewer will pick 1-2 components to explore in detail. Be ready to discuss trade-offs, alternatives, and failure scenarios.

**Step 5: Wrap Up (3-5 min)**
Discuss bottlenecks, monitoring, and how you'd handle 10x growth.

_We'll practice this framework with real problems in Modules 10 and 11._`
    },
    {
      type: 'takeaways',
      title: 'Key Takeaways',
      items: [
        'System design is about building software that works reliably at scale — it\'s the blueprint, not the code.',
        'Vertical scaling (bigger machine) is simple but limited. Horizontal scaling (more machines) is complex but unlimited.',
        'Every system balances three pillars: Reliability, Scalability, and Maintainability.',
        'Large systems are built from simple building blocks: servers, databases, caches, load balancers, and message queues.',
        'In interviews, follow the framework: Requirements → Estimation → High-Level Design → Deep Dive → Wrap Up.'
      ]
    },
    {
      type: 'quiz',
      title: 'Test Your Knowledge',
      questions: [
        {
          question: 'Your web app is getting slow under traffic. You upgrade the server from 8GB RAM to 64GB RAM. What type of scaling is this?',
          options: ['Horizontal scaling', 'Vertical scaling', 'Diagonal scaling', 'Auto-scaling'],
          correct: 1,
          explanation: 'Upgrading a single machine\'s resources (CPU, RAM, disk) is vertical scaling or "scaling up". It\'s simple but has a physical ceiling — you can\'t add infinite RAM to one machine.'
        },
        {
          question: 'A social media app needs to serve millions of users. Which property ensures the system still works when a server crashes?',
          options: ['Scalability', 'Maintainability', 'Reliability', 'Performance'],
          correct: 2,
          explanation: 'Reliability means the system continues to work correctly even when components fail. This is achieved through redundancy, failover mechanisms, and graceful degradation.'
        },
        {
          question: 'In the lemonade stand analogy, what does the "person at the intersection directing people to the shortest line" represent?',
          options: ['Database', 'Cache', 'Load Balancer', 'API Gateway'],
          correct: 2,
          explanation: 'A load balancer distributes incoming requests across multiple servers, just like directing customers to the shortest line. It prevents any single server from being overwhelmed.'
        },
        {
          question: 'Why might you choose horizontal scaling over vertical scaling?',
          options: [
            'It\'s simpler to implement',
            'It\'s cheaper for small workloads',
            'There\'s no theoretical limit to growth',
            'It requires less network coordination'
          ],
          correct: 2,
          explanation: 'Horizontal scaling has no ceiling — you can always add more machines. Vertical scaling hits physical limits (there\'s a maximum amount of RAM/CPU you can put in one server). However, horizontal scaling is more complex to implement.'
        },
        {
          question: 'In a system design interview, what should you do FIRST when asked "Design a URL shortener"?',
          options: [
            'Start drawing the database schema',
            'Write code for the hashing algorithm',
            'Clarify requirements and constraints',
            'List all the technologies you\'d use'
          ],
          correct: 2,
          explanation: 'Always start by clarifying requirements. How many URLs per day? Do short URLs expire? Do we need analytics? Custom aliases? The requirements drive every design decision that follows.'
        }
      ]
    }
  ],
  resources: [
    { title: 'System Design Primer (GitHub)', url: 'https://github.com/donnemartin/system-design-primer' },
    { title: 'Designing Data-Intensive Applications', url: 'https://www.amazon.com/Designing-Data-Intensive-Applications-Reliable-Maintainable/dp/1449373321' },
    { title: 'Grokking the System Design Interview', url: 'https://www.educative.io/courses/grokking-the-system-design-interview' }
  ]
};
