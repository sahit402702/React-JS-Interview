/**
 * ============================================
 * `this` KEYWORD — Deep Dive
 * ============================================
 *
 * `this` refers to the execution context. Its value depends on
 * HOW a function is called, not where it's defined.
 *
 * BINDING RULES (in order of precedence):
 * 1. new binding       → this = newly created object
 * 2. explicit binding  → call, apply, bind
 * 3. implicit binding  → object method call
 * 4. default binding   → global (or undefined in strict mode)
 * 5. arrow functions   → inherits from lexical scope (no own `this`)
 */

// ─────────────────────────────────────────────
// 1. DEFAULT BINDING
// ─────────────────────────────────────────────

function showThis(this: any) {
  console.log("this:", this);
}

// In non-strict: `this` = globalThis
// In strict mode: `this` = undefined
// showThis(); // globalThis or undefined

// ─────────────────────────────────────────────
// 2. IMPLICIT BINDING (Method call)
// ─────────────────────────────────────────────

const user = {
  name: "Alice",
  greet() {
    return `Hello, I'm ${this.name}`;
  },
  nested: {
    name: "Bob",
    greet() {
      return `Hello, I'm ${this.name}`; // `this` = nested object
    },
  },
};

console.log(user.greet()); // "Hello, I'm Alice"
console.log(user.nested.greet()); // "Hello, I'm Bob"

// ❌ Lost binding (common mistake)
const greetFn = user.greet;
// greetFn(); // "Hello, I'm undefined" — `this` is no longer `user`

// ─────────────────────────────────────────────
// 3. EXPLICIT BINDING (call, apply, bind)
// ─────────────────────────────────────────────

function introduce(this: any, greeting: string, punctuation: string) {
  return `${greeting}, I'm ${this.name}${punctuation}`;
}

const person = { name: "Charlie" };

// call — arguments listed individually
console.log(introduce.call(person, "Hi", "!")); // "Hi, I'm Charlie!"

// apply — arguments as array
console.log(introduce.apply(person, ["Hey", "..."])); // "Hey, I'm Charlie..."

// bind — returns new function with `this` permanently bound
const charlieIntro = introduce.bind(person, "Hello");
console.log(charlieIntro("!!")); // "Hello, I'm Charlie!!"

// ─────────────────────────────────────────────
// 4. `new` BINDING
// ─────────────────────────────────────────────

function Person(this: any, name: string, age: number) {
  // `new` creates a new object and sets `this` to it
  this.name = name;
  this.age = age;
  // implicitly returns `this`
}

const alice = new (Person as any)("Alice", 30);
console.log(alice.name); // "Alice"

// ─────────────────────────────────────────────
// 5. ARROW FUNCTIONS — Lexical `this`
// ─────────────────────────────────────────────

/**
 * Arrow functions do NOT have their own `this`.
 * They inherit `this` from the enclosing lexical scope.
 * This is why they work well in React!
 */

class Timer {
  seconds = 0;

  // ❌ Regular function loses `this`
  startBroken() {
    // setInterval(function() {
    //   this.seconds++; // `this` is NOT Timer instance
    // }, 1000);
  }

  // ✅ Arrow function preserves `this`
  startFixed() {
    setInterval(() => {
      this.seconds++; // `this` = Timer instance ✓
    }, 1000);
  }
}

// ─────────────────────────────────────────────
// 6. REACT-SPECIFIC: Why arrow functions matter
// ─────────────────────────────────────────────

/**
 * Class Component Example:
 *
 * ```tsx
 * class MyComponent extends React.Component {
 *   state = { count: 0 };
 *
 *   // ❌ BUG: `this` is undefined in event handler
 *   handleClickBroken() {
 *     this.setState({ count: this.state.count + 1 });
 *   }
 *
 *   // ✅ FIX 1: Arrow function (class field)
 *   handleClickArrow = () => {
 *     this.setState({ count: this.state.count + 1 });
 *   };
 *
 *   // ✅ FIX 2: Bind in constructor
 *   constructor(props) {
 *     super(props);
 *     this.handleClickBound = this.handleClickBound.bind(this);
 *   }
 *
 *   render() {
 *     return <button onClick={this.handleClickArrow}>Click</button>;
 *   }
 * }
 * ```
 *
 * In functional components with hooks, this problem doesn't exist
 * because there's no `this` — it's all closures!
 */

// ─────────────────────────────────────────────
// 7. IMPLEMENT `bind` FROM SCRATCH
// ─────────────────────────────────────────────

function myBind(fn: Function, context: any, ...boundArgs: any[]) {
  return function (...callArgs: any[]) {
    return fn.apply(context, [...boundArgs, ...callArgs]);
  };
}

// Usage
const boundIntro = myBind(introduce, person, "Howdy");
console.log(boundIntro("?")); // "Howdy, I'm Charlie?"

export { showThis, user, introduce, Timer, myBind };
