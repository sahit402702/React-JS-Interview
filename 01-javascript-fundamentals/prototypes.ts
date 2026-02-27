/**
 * ============================================
 * PROTOTYPAL INHERITANCE — Deep Dive
 * ============================================
 *
 * JavaScript uses prototypal inheritance, not classical.
 * Every object has an internal [[Prototype]] link.
 *
 * WHY IT MATTERS:
 * - Understanding how `class` syntax works under the hood
 * - Object.create, Object.getPrototypeOf
 * - Performance implications of prototype chain lookups
 */

// ─────────────────────────────────────────────
// 1. PROTOTYPE CHAIN BASICS
// ─────────────────────────────────────────────

/**
 * Prototype Chain Visualization:
 *
 *  myDog ──▶ Dog.prototype ──▶ Animal.prototype ──▶ Object.prototype ──▶ null
 *   │           │                    │                     │
 *   name       bark()              eat()               toString()
 *   breed                          sleep()             hasOwnProperty()
 */

// Constructor function approach (pre-ES6)
function Animal(this: any, name: string) {
  this.name = name;
}

Animal.prototype.eat = function () {
  return `${this.name} is eating`;
};

Animal.prototype.sleep = function () {
  return `${this.name} is sleeping`;
};

function Dog(this: any, name: string, breed: string) {
  Animal.call(this, name); // super() equivalent
  this.breed = breed;
}

// Set up inheritance chain
Dog.prototype = Object.create(Animal.prototype);
Dog.prototype.constructor = Dog;

Dog.prototype.bark = function () {
  return `${this.name} says Woof!`;
};

const myDog = new (Dog as any)("Rex", "Labrador");
console.log(myDog.bark()); // "Rex says Woof!"
console.log(myDog.eat()); // "Rex is eating" (inherited)
console.log(myDog.sleep()); // "Rex is sleeping" (inherited)

// ─────────────────────────────────────────────
// 2. ES6 CLASS SYNTAX (Syntactic sugar over prototypes)
// ─────────────────────────────────────────────

class AnimalClass {
  constructor(public name: string) {}

  eat(): string {
    return `${this.name} is eating`;
  }

  sleep(): string {
    return `${this.name} is sleeping`;
  }
}

class DogClass extends AnimalClass {
  constructor(
    name: string,
    public breed: string
  ) {
    super(name);
  }

  bark(): string {
    return `${this.name} says Woof!`;
  }

  // Method overriding
  eat(): string {
    return `${this.name} is eating dog food`; // overrides parent
  }
}

const dog2 = new DogClass("Buddy", "Golden Retriever");
console.log(dog2.bark()); // "Buddy says Woof!"
console.log(dog2.eat()); // "Buddy is eating dog food"

// Proof that classes are just syntactic sugar:
console.log(typeof DogClass); // "function"
console.log(dog2 instanceof DogClass); // true
console.log(dog2 instanceof AnimalClass); // true

// ─────────────────────────────────────────────
// 3. Object.create — Pure Prototypal Inheritance
// ─────────────────────────────────────────────

const vehicleProto = {
  start() {
    return `${this.make} engine started`;
  },
  stop() {
    return `${this.make} engine stopped`;
  },
  describe() {
    return `${this.make} ${this.model} (${this.year})`;
  },
} as any;

const myCar = Object.create(vehicleProto);
myCar.make = "Toyota";
myCar.model = "Camry";
myCar.year = 2024;

console.log(myCar.start()); // "Toyota engine started"
console.log(myCar.describe()); // "Toyota Camry (2024)"

// Verify prototype chain
console.log(Object.getPrototypeOf(myCar) === vehicleProto); // true

// ─────────────────────────────────────────────
// 4. hasOwnProperty vs `in` operator
// ─────────────────────────────────────────────

const person: any = { name: "Alice", age: 30 };
const employee = Object.create(person);
employee.role = "Developer";
employee.salary = 100000;

console.log("role" in employee); // true (own property)
console.log("name" in employee); // true (inherited)
console.log(employee.hasOwnProperty("role")); // true
console.log(employee.hasOwnProperty("name")); // false (inherited)

// Iterating own properties only
for (const key in employee) {
  if (employee.hasOwnProperty(key)) {
    console.log(`Own: ${key} = ${employee[key]}`);
  }
}

// Modern way: Object.keys only returns own enumerable properties
console.log(Object.keys(employee)); // ["role", "salary"]

// ─────────────────────────────────────────────
// 5. PROPERTY DESCRIPTORS
// ─────────────────────────────────────────────

const config: any = {};

Object.defineProperty(config, "apiKey", {
  value: "secret-key-123",
  writable: false, // Cannot be changed
  enumerable: false, // Won't show in for...in or Object.keys
  configurable: false, // Cannot be deleted or reconfigured
});

console.log(config.apiKey); // "secret-key-123"
// config.apiKey = 'new-key'; // ❌ TypeError in strict mode
console.log(Object.keys(config)); // [] — not enumerable

// ─────────────────────────────────────────────
// 6. MIXINS — Composition over Inheritance
// ─────────────────────────────────────────────

/**
 * Mixins let you "mix in" behavior from multiple sources.
 * This is preferred over deep inheritance chains.
 *
 *   ┌──────────┐   ┌──────────┐   ┌──────────────┐
 *   │Serializable│  │Observable│   │ Validatable  │
 *   └─────┬────┘   └─────┬────┘   └──────┬───────┘
 *         │              │               │
 *         └──────────────┼───────────────┘
 *                        │
 *                  ┌─────▼─────┐
 *                  │  MyModel  │
 *                  └───────────┘
 */

type Constructor<T = {}> = new (...args: any[]) => T;

function Serializable<TBase extends Constructor>(Base: TBase) {
  return class extends Base {
    serialize(): string {
      return JSON.stringify(this);
    }

    static deserialize(json: string) {
      return JSON.parse(json);
    }
  };
}

function Timestamped<TBase extends Constructor>(Base: TBase) {
  return class extends Base {
    createdAt = new Date();
    updatedAt = new Date();

    touch() {
      this.updatedAt = new Date();
    }
  };
}

// Compose mixins
class BaseModel {
  constructor(public id: string) {}
}

const EnhancedModel = Timestamped(Serializable(BaseModel));
const model = new EnhancedModel("user-1");

console.log(model.serialize()); // JSON string
console.log(model.createdAt); // Date
model.touch();

export { AnimalClass, DogClass, Serializable, Timestamped };
