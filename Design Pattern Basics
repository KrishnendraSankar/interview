# Design Pattern Basics

Design patterns provide reusable solutions to common software design problems. They help developers write cleaner, maintainable, and scalable applications.

---

## 1. Creational Design Patterns
*Focus: Controlling how and when objects are instantiated to make systems independent of how their objects are created.*

* **Singleton:** Ensures a class has only one instance and provides a global point of access to it. It is commonly used for shared resources like database connections.
    * **Example:** A `ConfigurationManager` that loads settings once and shares them across the entire app.
* **Factory Method:** Defines an interface for creating an object but lets subclasses decide which class to instantiate. This decouples the client code from the specific concrete classes.
    * **Example:** A `Logistics` app where a `createTransport()` method returns either a `Truck` or a `Ship`.
* **Abstract Factory:** Provides an interface for creating families of related or dependent objects without specifying their concrete classes. It’s essentially a "factory of factories."
    * **Example:** A UI toolkit that creates Windows-style buttons in one factory and Mac-style ones in another.
* **Builder:** Separates the construction of a complex object from its representation, allowing the same construction process to create different representations. It is ideal for objects with many optional parameters.
    * **Example:** A `PizzaBuilder` where you step-by-step add `cheese()`, `pepperoni()`, and `crustType()`.
* **Prototype:** Creates new objects by copying an existing object (a prototype) rather than creating them from scratch. This is useful when object creation is "expensive."
    * **Example:** Cloning a pre-configured `GameLevel` object instead of rebuilding all assets.
* **Object Pool:** Manages a cache of objects that are kept ready for use rather than being created and destroyed on demand. This improves performance for resource-intensive objects.
    * **Example:** A `DatabaseConnectionPool` that reuses existing connections for every query.
* **Lazy Initialization:** Delays the creation of an object or the calculation of a value until the first time it is actually needed. It saves memory and startup time.
    * **Example:** Loading a high-resolution image only when the user scrolls it into view.

---

## 2. Structural Design Patterns
*Focus: How classes and objects are combined to form larger, more flexible structures.*

* **Adapter:** Allows incompatible interfaces to work together by acting as a bridge. It wraps an existing class with a new interface to make it compatible with a client's needs.
    * **Example:** Using a `PowerAdapter` to plug a US-style laptop charger into a European wall outlet.
* **Decorator:** Dynamically adds new behaviors to an object without altering its structure. It provides a flexible alternative to sub-classing for extending functionality.
    * **Example:** Adding `Milk` and `Sugar` wrappers to a basic `Coffee` object.
* **Facade:** Provides a simplified, high-level interface to a complex set of classes or a library. It hides the "messy" inner workings from the user.
    * **Example:** A `HomeTheaterFacade` with a `watchMovie()` method that turns on the lights, projector, and sound system at once.
* **Composite:** Lets you treat individual objects and compositions of objects uniformly. It organizes objects into tree structures to represent part-whole hierarchies.
    * **Example:** A file system where `File` and `Folder` (which contains files) both respond to a `getSize()` command.
* **Proxy:** Provides a placeholder for another object to control access to it. It can be used for lazy loading, security, or logging.
    * **Example:** A `CreditCard` acting as a proxy for the actual cash in a bank account.
* **Bridge:** Decouples an abstraction from its implementation so that the two can vary independently. It avoids a permanent binding between an abstraction and its implementation.
    * **Example:** A `RemoteControl` (abstraction) that can work with any `Device` (implementation), like a TV or Radio.
* **Flyweight:** Minimizes memory usage by sharing as much data as possible with similar objects. It stores common data externally to save space.
    * **Example:** Sharing the same `TreeModel` data for thousands of individual tree instances in a game forest.

---

## 3. Behavioral Design Patterns
*Focus: How objects communicate, distribute responsibilities, and manage workflows.*

* **Observer:** Defines a one-to-many dependency where when one object changes state, all its dependents are notified automatically.
    * **Example:** A `YouTubeChannel` notifying all its `Subscribers` when a new video is uploaded.
* **Strategy:** Defines a family of algorithms, encapsulates each one, and makes them interchangeable at runtime.
    * **Example:** A `NavigationApp` that switches between `Walking`, `Driving`, and `Cycling` routes.
* **Command:** Encapsulates a request as an object, letting you parameterize clients with different requests and support undoable operations.
    * **Example:** A `RemoteButton` object that stores a specific command like `LightOnCommand`.
* **Chain of Responsibility:** Passes a request along a chain of handlers, where each handler decides to process the request or pass it to the next.
    * **Example:** An automated `SupportSystem` that routes a ticket from `Level1` to `Level2` if it can't be solved.
* **Template Method:** Defines the skeleton of an algorithm in a base class but lets subclasses override specific steps without changing the overall structure.
    * **Example:** A `DataMiner` class where subclasses define how to specifically extract data from CSV vs. PDF.
* **Iterator:** Provides a way to access elements of a collection sequentially without exposing its underlying representation.
    * **Example:** A `Playlist` iterator that lets you click "Next" without knowing if the songs are in an Array or Linked List.
* **State:** Allows an object to alter its behavior when its internal state changes, appearing as if the object changed its class.
    * **Example:** A `VendingMachine` behaving differently in a `HasCoin` state vs. an `OutOfStock` state.
* **Mediator:** Restricts direct communications between objects and forces them to collaborate only via a mediator object.
    * **Example:** An `AirTrafficControl` tower coordinating communication between planes.
* **Memento:** Captures and externalizes an object's internal state so it can be restored later without violating encapsulation.
    * **Example:** The "Undo" (`Ctrl+Z`) feature in a text editor.
* **Visitor:** Separates algorithms from the objects on which they operate. It adds new operations to existing structures without modifying them.
    * **Example:** A `TaxVisitor` that calculates tax for different `Product` types without changing the Product classes.

---

## 4. Advanced Design Patterns & Principles
*Focus: Architectural principles and system-design concepts for enterprise-level software.*

* **SOLID Principles:** Five design principles (Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion) to make software more understandable and flexible.
    * **Example:** A `Report` class that only handles formatting, while a `Database` class handles saving it.
* **Dependency Injection:** A technique where an object receives its dependencies from an external source rather than creating them itself.
    * **Example:** Passing a `MockDatabase` into a `UserService` during testing instead of a real connection.
* **Composition Vs Inheritance:** The principle that achieving polymorphic behavior is often better done by containing objects (composition) than by sub-classing (inheritance).
    * **Example:** A `Robot` having a `Weapon` object rather than a `RobotWithGun` inheriting from `Robot`.
* **Event-Driven Architecture:** A pattern where the flow of the program is determined by events like user actions or sensor outputs.
    * **Example:** An `OrderPlaced` event triggering the `Inventory`, `Shipping`, and `Email` services simultaneously.
* **CQRS (Command Query Responsibility Segregation):** Separates the models for reading data (Queries) from the models for updating data (Commands).
    

[Image of CQRS architecture diagram]

    * **Example:** Using a fast NoSQL database for reads and a relational database for complex writes.
* **Event Sourcing Patterns:** Instead of storing just the current state, this stores a sequence of all events that have ever happened to that data.
    * **Example:** A bank account storing every `Deposit` and `Withdrawal` transaction instead of just the current `Balance`.
* **CQRS Vs Event Sourcing Patterns:** CQRS splits the path of data (read vs. write), while Event Sourcing changes how that data is persisted (state vs. events).
    * **Example:** Using Event Sourcing for history and CQRS to provide a flattened "read-only" view for the UI.
* **Repository Pattern:** Mediates between the domain and data layers using a collection-like interface, hiding the details of data retrieval.
    * **Example:** Calling `userRepository.getById(5)` without knowing if the data comes from SQL or a Web API.
