# Chapter 1: Advanced Python Fundamentals

---

# Question 1. What happens internally when a Python program executes a function call?

## Ideal Interview Answer

When a function is called, Python creates a new stack frame for that function. This frame contains local variables, function arguments, the instruction pointer, and references to global and built-in namespaces.

The frame is pushed onto the call stack, and execution begins inside that function. Every nested function call creates another stack frame. Once the function finishes or returns, its stack frame is popped from the call stack and execution resumes in the caller.

If the function creates objects, those objects are allocated on the heap, while the references to those objects are stored inside the stack frame.

Understanding stack frames is useful while debugging recursion errors, memory usage, stack traces, and exception propagation.

## Explanation

Every function call creates something similar to:

```
Call Stack

main()
 ├── process_order()
 │      ├── calculate_tax()
 │      └── generate_invoice()
```

Each function owns its own:

- Local variables
- Parameters
- Return address
- Execution state

This is why local variables of one function are inaccessible from another.

---

# Question 2. Explain how Python manages memory.

## Ideal Interview Answer

Python uses automatic memory management through reference counting and a cyclic garbage collector.

Every object maintains a reference count. Whenever a new reference points to the object, the count increases. When a reference is removed, the count decreases. Once the count becomes zero, the object's memory is immediately released.

Reference counting alone cannot clean cyclic references. Therefore, Python also runs a cyclic garbage collector periodically to identify unreachable objects that reference each other.

As developers, we usually don't manage memory manually, but we should avoid unnecessary object creation, circular references, and memory leaks caused by global caches or long-lived objects.

## Explanation

Example:

```
a = [1, 2, 3]
b = a

del a
```

Object still exists because `b` references it.

```
Reference Count = 1
```

After

```
del b
```

Reference count becomes zero.

Object is deleted.

---

# Question 3. What is the Global Interpreter Lock (GIL)? Does it affect every Python application?

## Ideal Interview Answer

The Global Interpreter Lock, or GIL, is a mutex that allows only one thread to execute Python bytecode at a time within a single process.

Because of the GIL, CPU-bound multithreaded programs do not achieve true parallel execution. However, the GIL is released during I/O operations such as database calls, HTTP requests, or file access, allowing other threads to run.

Therefore, multithreading is still very effective for I/O-bound applications like FastAPI services but is not suitable for CPU-intensive workloads such as image processing or machine learning. For CPU-bound tasks, multiprocessing is generally preferred.

## Explanation

```
CPU Bound

Thread 1 -----
               \
GIL ------------> Only one executes
               /
Thread 2 -----
```

```
IO Bound

Thread 1 ---> Waiting for DB

GIL released

Thread 2 executes
```

This is why FastAPI performs well despite Python having a GIL.

---

# Question 4. Explain mutable and immutable objects. Why is this important in backend applications?

## Ideal Interview Answer

Immutable objects cannot be modified after creation, while mutable objects can be changed in place.

Examples of immutable objects include integers, floats, strings, tuples, and frozen sets. Lists, dictionaries, sets, and most custom objects are mutable.

Understanding this distinction is important because mutable objects passed between functions or stored as shared state can introduce unexpected side effects, especially in concurrent applications like FastAPI.

For configuration objects or default values, immutable objects are generally safer.

## Explanation

Mutable:

```
numbers = [1, 2]
numbers.append(3)

print(numbers)
```

Output

```
[1, 2, 3]
```

Immutable:

```
name = "John"

name += " Doe"
```

A completely new string object is created.

---

# Question 5. Why should mutable objects never be used as default function arguments?

## Ideal Interview Answer

Default argument values are evaluated only once when the function is defined, not every time it is called.

If a mutable object like a list or dictionary is used as the default value, all future function calls share the same object. This can lead to unexpected behavior and bugs that are difficult to trace.

The recommended approach is to use `None` as the default value and create a new object inside the function.

This question is frequently asked because it demonstrates an understanding of Python's function evaluation model.

## Code Example

Incorrect:

```
def add_item(item, items=[]):
    items.append(item)
    return items

print(add_item(1))
print(add_item(2))
```

Output

```
[1]
[1, 2]
```

Correct:

```
def add_item(item, items=None):
    if items is None:
        items = []

    items.append(item)
    return items
```

Now each function call receives a fresh list.

---

# Question 6. What are shallow copy and deep copy? When would you use each?

## Ideal Interview Answer

A shallow copy creates a new outer object but keeps references to nested objects. Therefore, modifying nested mutable objects affects both copies.

A deep copy recursively copies every nested object, making the new object completely independent.

Shallow copies are suitable when nested objects are intended to be shared, while deep copies are necessary when complete isolation is required, such as cloning request payloads or configuration objects before modification.

## Code Example

```
import copy

original = {
    "users": ["Alice", "Bob"]
}

shallow = copy.copy(original)
deep = copy.deepcopy(original)

original["users"].append("Charlie")

print(shallow)
print(deep)
```

Output

```
Shallow

{'users': ['Alice', 'Bob', 'Charlie']}

Deep

{'users': ['Alice', 'Bob']}
```

---

# Question 7. Explain the difference between `is` and `==`.

## Ideal Interview Answer

The `==` operator compares whether two objects have the same value, whereas the `is` operator checks whether both variables refer to the exact same object in memory.

In Python, `is` is commonly used when checking singleton objects such as `None`, while `==` is used for comparing values.

Using `is` for value comparison is incorrect and can lead to unpredictable behavior.

## Code Example

```
a = [1, 2]
b = [1, 2]

print(a == b)
print(a is b)
```

Output

```
True
False
```

Checking `None`:

```
if value is None:
    ...
```

This is the recommended approach instead of:

```
if value == None:
    ...
```

---

These seven questions cover some of the most frequently asked advanced Python fundamentals in senior backend interviews. The next section will dive into advanced Python features such as decorators, generators, iterators, closures, context managers, and comprehensions.

# Question 8. What are decorators? How are they used in real backend applications?

## Ideal Interview Answer

A decorator is a higher-order function that takes another function as input, adds additional behavior, and returns a new function without modifying the original function's code.

Decorators are widely used in backend applications to implement cross-cutting concerns such as logging, authentication, authorization, caching, rate limiting, transaction management, retry logic, and execution time measurement.

FastAPI itself relies heavily on decorators. For example, `@app.get()` registers a function as an HTTP endpoint.

Decorators help keep business logic clean by separating reusable concerns from the core functionality.

## Explanation

Without decorators:

```
Authentication
↓
Logging
↓
Validation
↓
Business Logic
```

Business logic becomes cluttered.

With decorators:

```
@authenticate
@log_request
@validate

Business Logic
```

Each concern is handled independently.

## Code Example

```
from functools import wraps

def log_execution(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        print(f"Executing {func.__name__}")
        result = func(*args, **kwargs)
        print("Completed")
        return result
    return wrapper


@log_execution
def create_user():
    print("Creating user...")

create_user()
```

---

# Question 9. Explain closures in Python. Where are they useful?

## Ideal Interview Answer

A closure is a function that remembers variables from its enclosing scope even after the outer function has finished execution.

Closures are useful when creating configurable functions without using global variables or classes. They are commonly used in decorators, callback functions, middleware, and factory functions.

Closures preserve state while keeping variables encapsulated.

## Code Example

```
def multiplier(n):

    def multiply(x):
        return x * n

    return multiply


double = multiplier(2)

print(double(10))
```

Output

```
20
```

Here, `multiply()` remembers the value of `n` even after `multiplier()` has completed.

---

# Question 10. Explain generators and why they are important for backend applications.

## Ideal Interview Answer

A generator is a special function that produces values one at a time using the `yield` keyword instead of returning all values at once.

Unlike lists, generators do not store the complete dataset in memory, making them highly memory efficient.

Generators are particularly useful for processing large datasets, streaming files, database records, API responses, and log processing where loading everything into memory would be inefficient.

## Explanation

List

```
Database
      ↓
Load 10 Million Rows
      ↓
Memory Usage ↑↑↑
```

Generator

```
Database
      ↓
One Row
      ↓
Process
      ↓
Next Row
```

Memory usage remains almost constant.

## Code Example

```
def numbers():

    for i in range(5):
        yield i


for num in numbers():
    print(num)
```

---

# Question 11. What is the difference between an iterator and a generator?

## Ideal Interview Answer

An iterator is an object that implements the `__iter__()` and `__next__()` methods, allowing sequential access to elements.

A generator is a simpler way to create an iterator using the `yield` keyword. Python automatically implements the iterator protocol for generators.

Every generator is an iterator, but not every iterator is a generator.

Generators require significantly less code and are generally preferred unless custom iteration behavior is needed.

## Explanation

Iterator

```
class Counter:

    def __iter__(self):
        return self

    def __next__(self):
        ...
```

Generator

```
def counter():

    yield 1
    yield 2
    yield 3
```

The generator is much simpler.

---

# Question 12. What are context managers? Why are they preferred over try-finally?

## Ideal Interview Answer

A context manager is an object that automatically manages resource acquisition and release using the `with` statement.

It ensures that resources such as files, database connections, locks, or network sockets are released correctly even if an exception occurs.

Although similar behavior can be implemented using `try-finally`, context managers provide cleaner, reusable, and less error-prone code.

They implement the `__enter__()` and `__exit__()` methods internally.

## Code Example

Without context manager

```
file = open("sample.txt")

try:
    data = file.read()

finally:
    file.close()
```

With context manager

```
with open("sample.txt") as file:
    data = file.read()
```

The file is closed automatically.

---

# Question 13. Explain \*args and \*\*kwargs. When would you use them?

## Ideal Interview Answer

`*args` allows a function to accept any number of positional arguments, while `**kwargs` accepts any number of keyword arguments.

They are commonly used when building reusable libraries, decorators, middleware, wrapper functions, plugin systems, and APIs where the number of arguments is not known in advance.

They make functions flexible without requiring multiple overloaded versions.

## Code Example

```
def display(*args, **kwargs):

    print(args)
    print(kwargs)


display(
    1,
    2,
    name="Alice",
    age=30
)
```

Output

```
(1, 2)

{
'name': 'Alice',
'age': 30
}
```

---

# Question 14. Explain list comprehension. When should it be avoided?

## Ideal Interview Answer

List comprehension provides a concise way to create lists by combining iteration and optional filtering into a single expression.

It improves readability for simple transformations but should be avoided when the logic becomes too complex or involves multiple nested conditions, as readability suffers.

For large datasets where all values are not required immediately, generator expressions are preferred because they consume much less memory.

## Code Example

Normal

```
squares = []

for i in range(10):
    squares.append(i * i)
```

List comprehension

```
squares = [i * i for i in range(10)]
```

Generator expression

```
squares = (i * i for i in range(10))
```

---

# Question 15. Explain Python namespaces and variable lookup (LEGB Rule).

## Ideal Interview Answer

Python resolves variable names using the LEGB rule:

- Local
- Enclosing
- Global
- Built-in

It first searches the local scope, then any enclosing function scopes, followed by the global module scope, and finally the built-in namespace.

Understanding the LEGB rule helps prevent bugs related to variable shadowing and scope resolution, especially when working with nested functions and closures.

## Explanation

```
Built-in

↓

Global

↓

Enclosing

↓

Local
```

Python searches in this order until it finds the variable.

## Code Example

```
x = 100


def outer():

    x = 50

    def inner():

        x = 20
        print(x)

    inner()


outer()
```

Output

```
20
```

Python finds the variable in the local scope first.

---

## Interview Tip

Questions on **Decorators, Generators, Context Managers, Closures, and the LEGB rule** are among the most common advanced Python questions because they assess whether a candidate understands Python beyond basic syntax. Interviewers often follow up by asking **how these concepts are applied in real backend systems**, so it's important to relate them to practical use cases such as logging, authentication, middleware, streaming large datasets, and resource management rather than explaining only the definitions.

# Question 16. Explain Python's object model. Everything in Python is an object—what does that actually mean?

## Ideal Interview Answer

In Python, everything is an object, including integers, strings, functions, classes, and modules. Every object has three important characteristics:

- **Identity**: A unique memory address (`id()`).
- **Type**: Defines the object's behavior (`type()`).
- **Value**: The actual data stored.

Since functions and classes are also objects, they can be passed as arguments, returned from other functions, assigned to variables, and stored in collections. This flexibility enables powerful features like decorators, callbacks, and dependency injection frameworks such as FastAPI.

## Explanation

```
x = 10

print(id(x))
print(type(x))
print(x)
```

Similarly, a function is also an object:

```
def greet():
    print("Hello")

print(type(greet))
```

Output:

```
<class 'function'>
```

This is why decorators work—they receive a function object and return another function object.

---

# Question 17. Explain the difference between `__new__()` and `__init__()`.

## Ideal Interview Answer

`__new__()` is responsible for creating and returning a new object instance, whereas `__init__()` initializes that object after it has been created.

`__new__()` is called before `__init__()` and is mainly used when working with immutable objects or implementing design patterns like Singleton.

In everyday backend development, `__init__()` is used frequently, while `__new__()` is rarely overridden unless object creation needs to be customized.

## Explanation

Execution flow:

```
Class()

↓

__new__()

↓

Object Created

↓

__init__()

↓

Object Initialized
```

## Code Example

```
class Employee:

    def __new__(cls):
        print("Creating object")
        return super().__new__(cls)

    def __init__(self):
        print("Initializing object")


Employee()
```

Output

```
Creating object
Initializing object
```

---

# Question 18. What is monkey patching? Would you recommend using it?

## Ideal Interview Answer

Monkey patching is the practice of modifying or replacing classes, methods, or functions at runtime without changing the original source code.

Although Python allows this because everything is dynamic, it should generally be avoided in production code as it makes debugging difficult and can introduce unexpected side effects.

A better approach is to use dependency injection, inheritance, or composition. Monkey patching is mainly used in testing, mocking, or temporary fixes.

## Code Example

```
class User:

    def greet(self):
        print("Hello")


def new_greet(self):
    print("Hi")


User.greet = new_greet

User().greet()
```

Output

```
Hi
```

---

# Question 19. What are first-class functions in Python?

## Ideal Interview Answer

Python treats functions as first-class objects, meaning they can be assigned to variables, passed as arguments, returned from other functions, and stored in data structures.

This capability forms the foundation of decorators, callbacks, event handlers, middleware, and dependency injection.

FastAPI internally relies on first-class functions when registering routes and dependencies.

## Code Example

```
def greet():
    print("Hello")


message = greet

message()
```

Output

```
Hello
```

Functions behave just like any other object.

---

# Question 20. Explain `*`, `**`, and unpacking in Python.

## Ideal Interview Answer

The `*` operator is used for unpacking positional arguments or iterable objects, while `**` is used for unpacking keyword arguments from dictionaries.

Unpacking improves code readability and is frequently used in API development, configuration management, decorators, and forwarding arguments to other functions.

## Code Example

List unpacking

```
numbers = [1, 2, 3]

print(*numbers)
```

Output

```
1 2 3
```

Dictionary unpacking

```
user = {
    "name": "John",
    "age": 30
}

print(**user)
```

This would raise an error because `print()` does not accept arbitrary keyword arguments.

A practical example:

```
def create_user(name, age):
    print(name, age)

user = {
    "name": "John",
    "age": 30
}

create_user(**user)
```

Output

```
John 30
```

---

# Question 21. What is duck typing? Why is it useful?

## Ideal Interview Answer

Duck typing means Python focuses on an object's behavior rather than its type. If an object provides the required methods or attributes, it can be used regardless of its class.

This makes Python highly flexible and supports polymorphism without requiring explicit interfaces.

Duck typing is useful when designing reusable libraries, frameworks, and plugins, where objects from different classes can be processed as long as they expose the expected behavior.

## Code Example

```
class Dog:

    def speak(self):
        print("Woof")


class Cat:

    def speak(self):
        print("Meow")


def make_sound(animal):
    animal.speak()


make_sound(Dog())
make_sound(Cat())
```

Both objects work because they implement the expected method.

---

# Question 22. Explain EAFP vs LBYL. Which approach does Python encourage?

## Ideal Interview Answer

Python encourages the **EAFP (Easier to Ask Forgiveness than Permission)** approach. Instead of checking every condition beforehand, you attempt the operation and handle exceptions if they occur.

The alternative is **LBYL (Look Before You Leap)**, where you validate conditions before performing the operation.

EAFP is generally preferred because it results in cleaner code and avoids race conditions in scenarios where the state can change between the check and the operation.

## Explanation

LBYL

```
if key in data:
    print(data[key])
```

EAFP

```
try:
    print(data[key])
except KeyError:
    print("Key not found")
```

EAFP is more Pythonic and often safer in concurrent environments.

---

# Question 23. Explain the difference between `@staticmethod`, `@classmethod`, and instance methods.

## Ideal Interview Answer

An **instance method** operates on a specific object and receives `self` as its first parameter.

A **class method** operates on the class itself and receives `cls`. It is commonly used for alternative constructors or operations related to the class rather than individual objects.

A **static method** does not receive either `self` or `cls`. It behaves like a regular function placed inside the class for organizational purposes.

Choosing the appropriate method type improves code organization and communicates intent clearly.

## Code Example

```
class User:

    def instance_method(self):
        print("Instance")

    @classmethod
    def class_method(cls):
        print("Class")

    @staticmethod
    def static_method():
        print("Static")
```

---

# Question 24. Explain method resolution order (MRO). Why is it important in multiple inheritance?

## Ideal Interview Answer

Method Resolution Order (MRO) defines the sequence in which Python searches for methods and attributes in an inheritance hierarchy.

Python uses the **C3 Linearization Algorithm** to produce a consistent and predictable lookup order, even with multiple inheritance.

Understanding MRO is important because it determines which implementation is executed when multiple parent classes define the same method. This knowledge is particularly useful when working with framework mixins and complex inheritance structures.

## Code Example

```
class A:
    pass


class B(A):
    pass


class C(A):
    pass


class D(B, C):
    pass


print(D.mro())
```

Output

```
[D, B, C, A, object]
```

Python searches methods in this exact order.

---

## Interview Tip

For experienced Python backend interviews, questions around the object model, `__new__` vs `__init__`, EAFP, MRO, class methods, and first-class functions are common because they reveal how well you understand Python's design philosophy. When answering, go beyond definitions—explain where you've used these concepts in backend development, such as decorators, dependency injection, factory methods, or framework internals.

# Chapter 2: Object-Oriented Programming (OOP) & Design Patterns

> **Note:** For senior Python backend interviews, interviewers rarely ask basic OOP definitions like "What is a class?" or "What is inheritance?". Instead, they focus on how OOP is applied in designing scalable, maintainable backend systems. The following questions reflect that expectation.

---

# Question 25. How do you apply the SOLID principles in Python backend applications?

## Ideal Interview Answer

SOLID is a set of design principles that helps build maintainable, extensible, and loosely coupled applications.

- **Single Responsibility Principle (SRP):** A class should have only one reason to change. For example, an `OrderService` should handle business logic, while email notifications should be delegated to a separate `NotificationService`.
- **Open/Closed Principle (OCP):** Classes should be open for extension but closed for modification. This is commonly achieved using inheritance or composition.
- **Liskov Substitution Principle (LSP):** Child classes should be replaceable for their parent classes without breaking behavior.
- **Interface Segregation Principle (ISP):** Instead of large interfaces, prefer smaller, focused abstractions.
- **Dependency Inversion Principle (DIP):** High-level modules should depend on abstractions rather than concrete implementations. FastAPI's dependency injection is a good example of DIP.

Applying SOLID results in code that is easier to test, extend, and maintain.

## Explanation

Instead of:

```
UserService

├── Database
├── Email
├── SMS
├── Payment
├── Logging
└── Authentication
```

Use:

```
UserService
     │
     ├── UserRepository
     ├── NotificationService
     ├── PaymentService
     ├── Logger
     └── AuthService
```

Each class has a single responsibility.

---

# Question 26. Why is composition generally preferred over inheritance?

## Ideal Interview Answer

Composition allows objects to gain functionality by combining smaller components rather than inheriting from large parent classes.

It results in loose coupling, greater flexibility, and easier testing. Changes to one component usually don't affect others.

Inheritance should model an **"is-a"** relationship, while composition models a **"has-a"** relationship.

In backend applications, services often use repositories, cache managers, and notification services through composition instead of inheriting from them.

## Explanation

Inheritance

```
Employee

↓

Manager

↓

SeniorManager

↓

RegionalManager
```

Large inheritance hierarchies become difficult to maintain.

Composition

```
OrderService

├── Repository
├── Logger
├── Cache
└── PaymentGateway
```

Each component can be replaced independently.

---

# Question 27. Explain Dependency Injection (DI). Why is it heavily used in FastAPI?

## Ideal Interview Answer

Dependency Injection is a design pattern where an object receives its dependencies from an external source rather than creating them internally.

This reduces coupling, improves testability, and makes components easier to replace or mock.

FastAPI has built-in support for dependency injection through the `Depends()` function. It is commonly used for database sessions, authentication, configuration, logging, and reusable business services.

Using DI also aligns with the Dependency Inversion Principle from SOLID.

## Code Example

Without DI

```
class UserService:

    def __init__(self):
        self.db = Database()
```

The service is tightly coupled to the database implementation.

With DI

```
class UserService:

    def __init__(self, db):
        self.db = db
```

FastAPI

```
from fastapi import Depends

@app.get("/users")
def get_users(db=Depends(get_db)):
    ...
```

Now the database implementation can easily be replaced during testing.

---

# Question 28. What is Inversion of Control (IoC)? How is it different from Dependency Injection?

## Ideal Interview Answer

Inversion of Control is a broader design principle where the control of object creation and execution is transferred from the application to a framework or container.

Dependency Injection is one technique used to implement IoC.

In FastAPI, the framework decides when to create dependencies, execute them, and inject them into endpoints. The application only declares what it needs.

In short, IoC is the principle, while DI is one implementation of that principle.

## Explanation

Without IoC

```
Application

↓

Create Database

↓

Create Logger

↓

Create Service
```

With IoC

```
FastAPI

↓

Creates Dependencies

↓

Injects Them

↓

Calls Endpoint
```

---

# Question 29. Which design patterns have you used in backend applications?

## Ideal Interview Answer

In backend development, I commonly use several design patterns:

- **Factory Pattern** for creating objects based on runtime configuration.
- **Singleton Pattern** for shared resources like configuration managers.
- **Repository Pattern** to separate database access from business logic.
- **Strategy Pattern** for selecting different business algorithms, such as payment methods.
- **Adapter Pattern** when integrating third-party APIs with different interfaces.
- **Builder Pattern** for constructing complex request or response objects.

Rather than applying patterns everywhere, I use them where they simplify maintenance and improve extensibility.

## Explanation

Example

```
PaymentService

↓

Credit Card Strategy

UPI Strategy

PayPal Strategy

Stripe Strategy
```

Each payment method implements the same interface.

---

# Question 30. Explain the Repository Pattern. Why is it useful?

## Ideal Interview Answer

The Repository Pattern abstracts database operations behind a dedicated class, separating persistence logic from business logic.

Instead of writing SQL queries directly inside service classes, repositories handle CRUD operations while services focus on business rules.

This improves code organization, testability, and maintainability. It also makes it easier to switch ORMs or database implementations with minimal changes.

## Explanation

Without Repository

```
UserService

↓

SQL Query

↓

Business Logic

↓

SQL Query

↓

Commit
```

Business logic and database access become tightly coupled.

With Repository

```
UserService

↓

UserRepository

↓

Database
```

Responsibilities are clearly separated.

## Code Example

```
class UserRepository:

    def get_by_id(self, user_id):
        ...


class UserService:

    def __init__(self, repository):
        self.repository = repository

    def get_user(self, user_id):
        return self.repository.get_by_id(user_id)
```

---

# Question 31. Have you implemented the Singleton Pattern? When should it be avoided?

## Ideal Interview Answer

The Singleton Pattern ensures that only one instance of a class exists throughout the application's lifecycle.

It is useful for shared resources such as configuration managers, logging services, or connection pools.

However, excessive use of Singleton introduces global state, making applications harder to test and increasing coupling between components.

In modern Python applications, dependency injection is often preferred over Singletons because it provides similar benefits while remaining more flexible and testable.

## Code Example

```
class Config:

    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
```

---

# Question 32. Explain the Strategy Pattern with a real backend example.

## Ideal Interview Answer

The Strategy Pattern defines a family of interchangeable algorithms and selects one at runtime.

Instead of using multiple `if-else` conditions, each algorithm is encapsulated in its own class implementing a common interface.

A common backend example is a payment system where different payment methods such as Credit Card, UPI, or PayPal implement the same payment interface. The application selects the appropriate strategy based on the user's choice.

This makes the system easier to extend because new strategies can be added without modifying existing code.

## Explanation

```
PaymentService

↓

Payment Strategy

├── Credit Card
├── UPI
├── PayPal
└── Wallet
```

Adding a new payment method requires creating a new strategy class rather than changing existing logic.

---

## Interview Tip

At the senior level, interviewers are less interested in textbook definitions of OOP and more interested in **how you design maintainable backend systems**. Whenever discussing SOLID principles, dependency injection, repositories, or design patterns, relate them to real-world backend scenarios such as API services, database access, payment processing, authentication, or third-party integrations. Demonstrating practical application leaves a stronger impression than simply naming the patterns.

# Chapter 3: Python Memory Management & Internals

For a senior Python backend interview, the important areas here are **reference counting, garbage collection, object lifecycle, memory leaks, interning, and performance implications**. These are more relevant than low-level CPython implementation trivia.

---

# Question 33. How does Python's reference counting work?

## Ideal Interview Answer

Python primarily uses reference counting to manage object lifetime. Every object keeps track of how many references point to it.

When a reference is created, the count increases. When a reference is removed, the count decreases. When the count reaches zero, CPython can immediately deallocate the object.

However, reference counting cannot handle reference cycles by itself. That's why Python also has a cyclic garbage collector that detects unreachable cycles and cleans them up.

In backend applications, understanding this is useful when investigating unexpected memory growth or long-lived objects.

## Code Example

```
a = {"name": "John"}
b = a

del a
```

The dictionary is still alive because `b` references it.

```
del b
```

Now there are no references to the dictionary, so CPython can release it.

---

# Question 34. What is garbage collection in Python, and why is reference counting alone not enough?

## Ideal Interview Answer

Reference counting immediately handles objects whose reference count reaches zero, but it cannot clean objects that reference each other.

For example, two objects can reference each other while nothing outside the cycle references either object. Their reference counts remain non-zero even though they are unreachable.

Python's cyclic garbage collector detects such unreachable reference cycles and eventually collects them.

So, CPython uses **reference counting for immediate cleanup** and **cyclic garbage collection for unreachable cycles**.

## Code Example

```
class Node:
    pass


a = Node()
b = Node()

a.other = b
b.other = a

del a
del b
```

`a` and `b` reference each other, so their reference counts don't immediately reach zero.

The cyclic garbage collector can identify that the objects are no longer reachable from the application and reclaim them.

---

# Question 35. Can Python applications have memory leaks even with garbage collection?

## Ideal Interview Answer

Yes. Garbage collection only removes objects that are no longer reachable. If the application still holds a reference to an object, Python considers that object reachable and won't remove it.

Common causes include unbounded caches, global collections, long-lived background tasks, event handlers, closures retaining objects, and application-level references that continuously grow.

For a production service, I would investigate memory growth using tools such as `tracemalloc`, heap profiling, and application metrics rather than assuming that garbage collection will solve it.

## Example

```
cache = {}

def add_to_cache(key, value):
    cache[key] = value
```

If unique keys continue to be added indefinitely, the dictionary continuously grows.

Garbage collection won't remove those entries because `cache` still references them.

A bounded cache or expiration policy would be required.

---

# Question 36. What is the difference between shallow memory usage and retained memory?

## Ideal Interview Answer

The memory directly occupied by an object is different from the total memory retained through references from that object.

For example, a dictionary itself may be relatively small, but if it references thousands of large objects, the total memory retained by that dictionary can be significant.

When diagnosing memory problems, I therefore don't look only at the size of individual objects. I also investigate object ownership and reference relationships to identify which long-lived objects are retaining large amounts of memory.

---

# Question 37. What is object interning in Python?

## Ideal Interview Answer

Interning is an optimization where Python reuses certain immutable objects instead of creating separate objects with the same value.

Small integers and some strings may be interned, allowing multiple references to point to the same object.

However, developers should not depend on interning when comparing values. Value comparison should use `==`, while identity comparison with `is` should generally be reserved for cases such as checking `None`.

## Code Example

```
a = 10
b = 10

print(a == b)
print(a is b)
```

Both may be `True` because small integers are commonly interned by CPython.

But this is **not** a reason to use:

```
a is b
```

for value comparison.

Use:

```
a == b
```

---

# Question 38. How would you investigate a Python application whose memory usage continuously increases?

## Ideal Interview Answer

I would first determine whether the growth is expected or whether objects are being retained unexpectedly.

I'd monitor process memory over time and correlate the growth with application traffic and specific operations. Then I'd use tools such as `tracemalloc` to identify allocations and compare snapshots to determine which code paths are responsible.

I'd also investigate common sources such as unbounded dictionaries or caches, global variables, retained request objects, background tasks, connection management, and reference cycles.

Finally, I'd reproduce the issue under controlled load and verify that memory stabilizes after the suspected issue is fixed.

## Code Example

Python provides `tracemalloc` for allocation analysis:

```
import tracemalloc

tracemalloc.start()

# Application code

snapshot = tracemalloc.take_snapshot()

for stat in snapshot.statistics("lineno")[:10]:
    print(stat)
```

For production systems, I would normally combine this kind of investigation with process-level metrics and profiling rather than continuously running detailed tracing at full overhead.

---

# Question 39. What is the difference between `del`, garbage collection, and setting a variable to `None`?

## Ideal Interview Answer

`del` removes a reference to an object from a namespace or container. Assigning `None` replaces the existing reference with a reference to the singleton `None`.

Neither operation directly means "free this object." The object is eligible for deallocation when there are no remaining references to it, subject to Python's memory-management mechanisms.

`gc.collect()` explicitly requests a garbage-collection cycle, primarily for cyclic garbage. It should not normally be used as a solution for routine memory management.

For example:

```
data = create_large_object()

data = None
```

This removes that particular reference. If no other references exist, the object becomes eligible for cleanup.

---

# Question 40. Why can creating too many Python objects affect backend performance?

## Ideal Interview Answer

Creating objects has both CPU and memory costs. Each object requires allocation, initialization, reference management, and eventually cleanup.

In a high-throughput API, unnecessarily creating large temporary dictionaries, lists, response objects, or serialized representations for every request can increase CPU usage and memory pressure.

For performance-sensitive code, I would first measure the bottleneck and then consider techniques such as generators, streaming responses, avoiding unnecessary copies, reusing appropriate resources, and reducing unnecessary serialization.

The goal isn't to avoid objects completely, but to avoid unnecessary allocations in hot paths.

---

# Question 41. What happens to Python objects when a function returns?

## Ideal Interview Answer

When a function returns, its local execution frame is removed from the call stack. Local variables that aren't referenced elsewhere become eligible for cleanup.

However, objects created inside the function can continue to exist if something outside the function still references them.

For example, if a function returns a list, the caller now holds a reference to that list, so the list continues to exist after the function's local frame is gone.

```
def create_users():
    users = ["A", "B"]
    return users


result = create_users()
```

Here, `users` was a local variable, but the list remains alive because `result` references it.

---

# Question 42. How can a closure unintentionally cause memory retention?

## Ideal Interview Answer

A closure retains references to variables from its enclosing scope. If the closure itself has a long lifetime, objects captured by that closure can also remain alive.

This can become a memory problem when closures capture large objects and are stored in long-lived structures such as global registries, callbacks, or background task collections.

I would inspect retained references when diagnosing this type of issue rather than assuming the garbage collector is failing.

## Example

```
def create_handler():
    large_data = load_large_data()

    def handler():
        return len(large_data)

    return handler


handler = create_handler()
```

`handler` retains access to `large_data`, so `large_data` cannot be reclaimed while `handler` remains reachable.

---

## Interview Focus

For a senior backend interview, remember these distinctions:

| Concept            | Key Point                                          |
| ------------------ | -------------------------------------------------- |
| Reference counting | Handles objects whose reference count reaches zero |
| Garbage collector  | Handles unreachable reference cycles               |
| Memory leak        | Objects remain reachable when they shouldn't       |
| `del`              | Removes a reference                                |
| `None`             | Replaces a reference with`None`                    |
| `gc.collect()`     | Explicitly triggers garbage collection             |
| `tracemalloc`      | Helps identify Python memory allocations           |
| Interning          | Optimization involving reuse of immutable objects  |
| Closure            | Can retain objects through captured references     |

The next part will cover **advanced Python exception handling, custom exceptions, exception chaining, logging, and production error-handling patterns**, which are particularly important for FastAPI services.
