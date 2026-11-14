import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import { record } from "./scenario";

const TREE = `ordering/                        # one bounded context
├── domain/
│   ├── order.ts                 # aggregate and business rules
│   ├── money.ts                 # value object
│   └── interfaces/
│       └── order-repository.ts  # aggregate persistence contract
├── application/
│   ├── add-order-line.ts        # use case: load, change, save
│   └── interfaces/
│       └── order-notifier.ts    # use-case notification contract
├── infrastructure/              # often shortened to infra/
│   ├── sql-order-repository.ts  # implements the domain port
│   └── email-order-notifier.ts  # implements the application port
├── presentation/
│   └── order-controller.ts      # HTTP input and output
└── bootstrap.ts                 # constructs and connects dependencies`;

const CODE = `// domain/interfaces/order-repository.ts
import type { Order } from "@cs/software-design-shared";
export interface OrderRepository {
  find(id: string): Promise<Order>;
  save(order: Order): Promise<void>;
}

// application/add-order-line.ts
// import type { OrderRepository } from "@cs/software-design-shared";
// import type { Money } from "@cs/software-design-shared";
export class AddOrderLine {
  constructor(private readonly orders: OrderRepository) {}

  async execute(id: string, product: string, price: Money, quantity: number) {
    const order = await this.orders.find(id);
    order.addLine(product, price, quantity); // Order enforces the $500 limit
    await this.orders.save(order);
  }
}

// infrastructure/sql-order-repository.ts
// Implements OrderRepository; maps SQL rows to/from domain objects.

// bootstrap.ts (composition root)
const orders = new SqlOrderRepository(database);
const addOrderLine = new AddOrderLine(orders);`;
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="Separate rules from tools">
        <Prose>
          <p>An order has a $500 limit whether it arrives through HTTP, a command line, or a background job.
            That rule should survive a database change too. Separate the business model from the code that
            coordinates work and the tools that store or deliver it.</p>
          <p>DDD helps you model a business and its bounded contexts. A layered structure is one way to
            organize that model; these folder names are a convention, not a requirement of DDD.</p>
        </Prose>
        <KeyIdea className="mt-6">The domain owns business rules. Application coordinates use cases. Infrastructure connects external tools.</KeyIdea>
      </LessonSection>
      <LessonSection id="folders" step={2} title="Inside one bounded context">
        <CodeBlock code={TREE} lang="pseudo" label="Example folder structure" />
        <Prose className="mt-6">
          <ul>
            <li><strong>Domain:</strong> entities, aggregates, value objects, domain services and business events.
              The Order checks its limit here, without SQL, HTTP or UI dependencies.</li>
            <li><strong>Application:</strong> use cases such as AddOrderLine. Load an order, call its behavior,
              and save it. Coordinate authorization, transactions and external work where needed;
              keep the order’s business invariant in the domain.</li>
            <li><strong>Infrastructure (infra):</strong> repository implementations, database mappings,
              message brokers and external API clients. Translate between external formats and the model.</li>
            <li><strong>Presentation:</strong> controllers or other entry points translate a request into a
              use case call and turn the result into a response. They do not bypass the domain.</li>
          </ul>
        </Prose>
      </LessonSection>
      <LessonSection id="dependencies" step={3} title="Dependencies point inward">
        <Prose>
          <p>Application imports domain types. Infrastructure implements contracts defined toward the inside.
            The domain imports neither application nor infrastructure. Put a repository contract in the domain
            when it describes a collection of aggregates; an application-specific gateway can instead live in application.</p>
          <p>Runtime calls can reach outward: the use case calls a repository and SQL runs. That does not require
            an import of the SQL class. The use case depends on an interface, and the composition root injects
            the concrete implementation.</p>
        </Prose>
        <CodeBlock code={CODE} lang="typescript" label="Dependency inversion (abridged across files)" />
      </LessonSection>
      <LessonSection id="interfaces" step={4} title="Where interfaces live with DI">
        <Prose>
          <p>Where a contract lives decides who may import it. The interface belongs to the inner layer that owns it,
            even when its implementation lives in infrastructure. The implementation is supplied by dependency
            injection, covered in the Dependency Injection lesson.</p>
          <ul>
            <li><strong>domain/interfaces/:</strong> contracts expressed in domain language, such as
              <code> OrderRepository</code> for loading and saving Order aggregates. Application and infrastructure
              can both import this contract.</li>
            <li><strong>application/interfaces/:</strong> contracts needed to coordinate a use case, such as
              <code> OrderNotifier</code>. An infrastructure <code>EmailOrderNotifier</code> implements it.
              The domain does not import application interfaces.</li>
            <li><strong>infrastructure/:</strong> concrete implementations and their private technical interfaces.
              Keep contracts required by domain or application in their owning inner layer.</li>
          </ul>
          <p>The <code>interfaces/</code> folder is optional; <code>ports/</code> is another common name,
            and colocating a small interface beside its consumer works too. Avoid a global interfaces folder
            that mixes unrelated bounded contexts.</p>
          <p>Wire implementations in <code>bootstrap.ts</code>, either with constructor calls as above or a DI
            container. TypeScript interfaces disappear at runtime: a container may need an explicit token such
            as a symbol to bind <code>OrderRepository</code> to <code>SqlOrderRepository</code>. Keep container
            registration at the composition root so the domain stays independent of the DI framework.</p>
        </Prose>
        <KeyIdea className="mt-6">Place the interface with the layer that needs the capability; inject the outer implementation at startup.</KeyIdea>
      </LessonSection>
      <LessonSection id="watch" step={5} title="Follow one request">
        <DiagramVisualizer label="Add an order line across domain, application and infrastructure" timeline={TIMELINE} />
      </LessonSection>
      <LessonSection id="boundaries" step={6} title="Make the boundaries useful">
        <Prose>
          <p>A domain test can create an Order and check its limit without a database. A use case test can inject
            an in-memory repository. Test the SQL adapter separately against a database to check mappings and persistence.</p>
          <p>For an update, the application coordinates a unit of work or transaction where required. The adapter
            handles database mechanics. Concurrent updates still need a strategy such as optimistic version checks;
            folders alone do not protect consistency.</p>
        </Prose>
        <Callout kind="warn" className="mt-6" title="Folders do not enforce architecture">
          An Order importing a SQL client still couples business rules to storage, even inside domain/.
          Review imports and public interfaces, or enforce them with lint rules.
        </Callout>
        <Callout kind="tip" className="mt-6" title="Start with the complexity you have">
          These boundaries add interfaces, mapping and wiring. They pay off when business behavior or integrations
          change independently. A small CRUD feature may need a simpler structure. In a larger system, repeat
          the layers within each bounded context rather than building one global domain folder for every business area.
        </Callout>
      </LessonSection>
    </>
  );
}
