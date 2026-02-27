/**
 * ============================================
 * CONTROLLED vs UNCONTROLLED COMPONENTS
 * ============================================
 *
 * One of the MOST asked React interview topics.
 * Every senior interview at UK MNCs covers this.
 */

import React, { useState, useRef, useCallback, useReducer, useEffect } from "react";

// ─────────────────────────────────────────────
// 1. CONTROLLED COMPONENTS
// ─────────────────────────────────────────────

/**
 * DEFINITION: A controlled component gets its value from
 * React state. React is the "single source of truth."
 *
 * Every keystroke triggers:
 * 1. onChange fires
 * 2. setState updates the state
 * 3. Re-render with new value
 *
 * Pros: Full control, validation on every change, easy testing
 * Cons: More code, re-renders on every keystroke
 */

function ControlledForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "developer",
    newsletter: false,
    bio: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Validation runs on EVERY change (real-time feedback)
  const validate = (name: string, value: string): string => {
    switch (name) {
      case "name":
        if (!value.trim()) return "Name is required";
        if (value.length < 2) return "Name must be at least 2 characters";
        return "";
      case "email":
        if (!value) return "Email is required";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Invalid email";
        return "";
      case "bio":
        if (value.length > 500) return "Bio must be under 500 characters";
        return "";
      default:
        return "";
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    const newValue =
      type === "checkbox" ? (e.target as HTMLInputElement).checked : value;

    setFormData((prev) => ({ ...prev, [name]: newValue }));

    // Real-time validation
    if (type !== "checkbox") {
      const error = validate(name, value);
      setErrors((prev) => ({ ...prev, [name]: error }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate all fields
    const newErrors: Record<string, string> = {};
    Object.entries(formData).forEach(([key, value]) => {
      if (typeof value === "string") {
        const error = validate(key, value);
        if (error) newErrors[key] = error;
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    console.log("Submitted:", formData);
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="name">Name</label>
        <input
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "name-error" : undefined}
        />
        {errors.name && <span id="name-error" role="alert">{errors.name}</span>}
      </div>

      <div>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          aria-invalid={!!errors.email}
        />
        {errors.email && <span role="alert">{errors.email}</span>}
      </div>

      <div>
        <label htmlFor="role">Role</label>
        <select id="role" name="role" value={formData.role} onChange={handleChange}>
          <option value="developer">Developer</option>
          <option value="designer">Designer</option>
          <option value="manager">Manager</option>
        </select>
      </div>

      <div>
        <label>
          <input
            type="checkbox"
            name="newsletter"
            checked={formData.newsletter}
            onChange={handleChange}
          />
          Subscribe to newsletter
        </label>
      </div>

      <div>
        <label htmlFor="bio">Bio</label>
        <textarea
          id="bio"
          name="bio"
          value={formData.bio}
          onChange={handleChange}
          maxLength={500}
        />
        <span>{formData.bio.length}/500</span>
      </div>

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Submitting..." : "Submit"}
      </button>
    </form>
  );
}

// ─────────────────────────────────────────────
// 2. UNCONTROLLED COMPONENTS
// ─────────────────────────────────────────────

/**
 * DEFINITION: An uncontrolled component manages its own state
 * via the DOM. React reads the value only when needed (on submit).
 *
 * Pros: Less code, fewer re-renders, better performance for large forms
 * Cons: Less control, validation only on submit, harder to test
 *
 * When to use: File uploads, simple forms, integrating with
 * non-React code (jQuery, D3), performance-critical forms.
 */

function UncontrolledForm() {
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const bioRef = useRef<HTMLTextAreaElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Read values from DOM (not React state)
    const data = {
      name: nameRef.current?.value || "",
      email: emailRef.current?.value || "",
      bio: bioRef.current?.value || "",
    };

    // Validate
    if (!data.name.trim()) {
      nameRef.current?.focus();
      alert("Name is required");
      return;
    }

    console.log("Submitted:", data);

    // Reset form
    formRef.current?.reset();
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit}>
      <div>
        <label htmlFor="name">Name</label>
        {/* defaultValue instead of value */}
        <input id="name" ref={nameRef} defaultValue="" />
      </div>

      <div>
        <label htmlFor="email">Email</label>
        <input id="email" ref={emailRef} type="email" defaultValue="" />
      </div>

      <div>
        <label htmlFor="bio">Bio</label>
        <textarea id="bio" ref={bioRef} defaultValue="" />
      </div>

      {/* File inputs are ALWAYS uncontrolled (React can't control them) */}
      <div>
        <label htmlFor="avatar">Avatar</label>
        <input id="avatar" type="file" accept="image/*" />
      </div>

      <button type="submit">Submit</button>
    </form>
  );
}

// ─────────────────────────────────────────────
// 3. MODERN: FormData API (Uncontrolled + Type Safety)
// ─────────────────────────────────────────────

/**
 * INTERVIEW QUESTION: "How would you handle a form with FormData API?"
 *
 * This is the modern approach — uncontrolled but still clean.
 * Used in Next.js Server Actions and Remix.
 */

function FormDataExample() {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // FormData grabs all named inputs automatically
    const formData = new FormData(e.currentTarget);

    const data = {
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      role: formData.get("role") as string,
      newsletter: formData.get("newsletter") === "on",
      tags: formData.getAll("tags") as string[], // For multi-select/checkboxes
    };

    console.log("Submitted:", data);

    // Object.fromEntries for quick conversion
    const simple = Object.fromEntries(formData);
    console.log("Simple:", simple);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input name="name" required />
      <input name="email" type="email" required />
      <select name="role">
        <option value="dev">Developer</option>
        <option value="design">Designer</option>
      </select>
      <label>
        <input type="checkbox" name="newsletter" /> Newsletter
      </label>
      <label>
        <input type="checkbox" name="tags" value="react" /> React
      </label>
      <label>
        <input type="checkbox" name="tags" value="typescript" /> TypeScript
      </label>
      <button type="submit">Submit</button>
    </form>
  );
}

// ─────────────────────────────────────────────
// 4. HYBRID PATTERN (Best of Both)
// ─────────────────────────────────────────────

/**
 * Control only the fields that NEED real-time validation or
 * dynamic behavior. Leave the rest uncontrolled.
 */

function HybridForm() {
  // Only control password for strength indicator
  const [password, setPassword] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const passwordStrength = (() => {
    if (password.length < 6) return { label: "Weak", color: "red" };
    if (password.length < 10) return { label: "Medium", color: "orange" };
    if (/(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%])/.test(password))
      return { label: "Strong", color: "green" };
    return { label: "Medium", color: "orange" };
  })();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      email: formData.get("email") as string,
      password, // From controlled state
      name: formData.get("name") as string,
    };
    console.log("Submitted:", data);
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit}>
      {/* Uncontrolled — just read on submit */}
      <input name="name" placeholder="Name" />
      <input name="email" type="email" placeholder="Email" />

      {/* Controlled — need real-time feedback */}
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
      />
      {password && (
        <div style={{ color: passwordStrength.color }}>
          Strength: {passwordStrength.label}
        </div>
      )}

      <button type="submit">Sign Up</button>
    </form>
  );
}

// ─────────────────────────────────────────────
// 5. COMPLEX FORM with useReducer
// ─────────────────────────────────────────────

/**
 * For complex forms with many fields, interdependent validation,
 * and multiple steps — useReducer is cleaner than many useState calls.
 */

interface FormState {
  values: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    postcode: string;
  };
  errors: Record<string, string>;
  touched: Record<string, boolean>;
  isSubmitting: boolean;
  step: number;
}

type FormAction =
  | { type: "SET_FIELD"; field: string; value: string }
  | { type: "SET_ERROR"; field: string; error: string }
  | { type: "TOUCH_FIELD"; field: string }
  | { type: "SET_SUBMITTING"; value: boolean }
  | { type: "NEXT_STEP" }
  | { type: "PREV_STEP" }
  | { type: "RESET" };

const initialFormState: FormState = {
  values: {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postcode: "",
  },
  errors: {},
  touched: {},
  isSubmitting: false,
  step: 1,
};

function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case "SET_FIELD":
      return {
        ...state,
        values: { ...state.values, [action.field]: action.value },
      };
    case "SET_ERROR":
      return {
        ...state,
        errors: { ...state.errors, [action.field]: action.error },
      };
    case "TOUCH_FIELD":
      return {
        ...state,
        touched: { ...state.touched, [action.field]: true },
      };
    case "SET_SUBMITTING":
      return { ...state, isSubmitting: action.value };
    case "NEXT_STEP":
      return { ...state, step: state.step + 1 };
    case "PREV_STEP":
      return { ...state, step: state.step - 1 };
    case "RESET":
      return initialFormState;
    default:
      return state;
  }
}

function MultiStepForm() {
  const [state, dispatch] = useReducer(formReducer, initialFormState);

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch({ type: "SET_FIELD", field, value: e.target.value });
  };

  const handleBlur = (field: string) => () => {
    dispatch({ type: "TOUCH_FIELD", field });
    // Validate on blur
    const value = state.values[field as keyof typeof state.values];
    if (!value?.trim()) {
      dispatch({ type: "SET_ERROR", field, error: `${field} is required` });
    } else {
      dispatch({ type: "SET_ERROR", field, error: "" });
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        console.log("Final values:", state.values);
      }}
    >
      {state.step === 1 && (
        <fieldset>
          <legend>Step 1: Personal Info</legend>
          <input
            placeholder="First Name"
            value={state.values.firstName}
            onChange={handleChange("firstName")}
            onBlur={handleBlur("firstName")}
          />
          {state.touched.firstName && state.errors.firstName && (
            <span role="alert">{state.errors.firstName}</span>
          )}

          <input
            placeholder="Last Name"
            value={state.values.lastName}
            onChange={handleChange("lastName")}
            onBlur={handleBlur("lastName")}
          />

          <input
            placeholder="Email"
            type="email"
            value={state.values.email}
            onChange={handleChange("email")}
            onBlur={handleBlur("email")}
          />

          <button type="button" onClick={() => dispatch({ type: "NEXT_STEP" })}>
            Next
          </button>
        </fieldset>
      )}

      {state.step === 2 && (
        <fieldset>
          <legend>Step 2: Address</legend>
          <input
            placeholder="Address"
            value={state.values.address}
            onChange={handleChange("address")}
          />
          <input
            placeholder="City"
            value={state.values.city}
            onChange={handleChange("city")}
          />
          <input
            placeholder="Postcode"
            value={state.values.postcode}
            onChange={handleChange("postcode")}
          />

          <button type="button" onClick={() => dispatch({ type: "PREV_STEP" })}>
            Back
          </button>
          <button type="submit">Submit</button>
        </fieldset>
      )}

      {/* Progress indicator */}
      <div>Step {state.step} of 2</div>
    </form>
  );
}

// ─────────────────────────────────────────────
// 6. COMPARISON TABLE (Interview Answer)
// ─────────────────────────────────────────────

/**
 * ┌──────────────────────┬───────────────────────┬──────────────────────┐
 * │                      │ Controlled            │ Uncontrolled         │
 * ├──────────────────────┼───────────────────────┼──────────────────────┤
 * │ Source of truth      │ React state           │ DOM                  │
 * │ Value access         │ state variable        │ ref.current.value    │
 * │ Updates              │ onChange → setState   │ DOM handles it       │
 * │ Re-renders           │ Every keystroke       │ Only on submit       │
 * │ Validation           │ Real-time possible    │ On submit only       │
 * │ Initial value        │ value={state}         │ defaultValue={val}   │
 * │ Dynamic changes      │ Easy (setFormData)    │ Requires ref.value=  │
 * │ File inputs          │ ❌ Not possible       │ ✅ Always uncontrolled│
 * │ Testing              │ Easier (state-based)  │ Harder (DOM queries) │
 * │ Form libraries       │ React Hook Form(both) │ React Hook Form(both)│
 * │ Performance          │ More re-renders       │ Fewer re-renders     │
 * │ Complexity           │ More boilerplate      │ Less code            │
 * ├──────────────────────┼───────────────────────┼──────────────────────┤
 * │ Best for             │ Complex forms,        │ Simple forms,        │
 * │                      │ real-time validation, │ file uploads,        │
 * │                      │ dynamic UIs           │ performance-critical │
 * └──────────────────────┴───────────────────────┴──────────────────────┘
 *
 * INTERVIEW QUESTION: "What approach do you prefer and why?"
 * 
 * ANSWER: "I default to controlled components for most forms
 * because they give full control over validation, conditional
 * rendering, and are easier to test. For large forms with many
 * fields, I use React Hook Form which uses uncontrolled inputs
 * internally (refs) for performance but gives a controlled-like
 * API. For file uploads, I always use uncontrolled since React
 * can't control file inputs."
 */

export {
  ControlledForm,
  UncontrolledForm,
  FormDataExample,
  HybridForm,
  MultiStepForm,
};
