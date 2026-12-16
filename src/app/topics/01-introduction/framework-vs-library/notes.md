## Definition

- **Library**: a collection of modules/classes used to achieve a **specific task** (e.g., Chart.js, PrimeNG).
- **Framework**: a collection of libraries/packages at a single point, with **its own rules and structure** to build complete web apps.

## Key distinction: who is in control?

We call a library when we need it. A framework calls our code. This is called **Inversion of Control**.

|           | Library                  | Framework                                     |
| --------- | ------------------------ | --------------------------------------------- |
| Control   | We call it               | It calls our code                             |
| Scope     | One specific task        | Complete application                          |
| Structure | We decide                | The framework decides (rules and conventions) |
| Examples  | Chart.js, PrimeNG, React | Angular                                       |

## Angular vs React

|                                | Angular                                     | React                                  |
| ------------------------------ | ------------------------------------------- | -------------------------------------- |
| Type                           | Full framework                              | UI library                             |
| Language                       | [[typescript\|TypeScript]] by default       | JavaScript / JSX (TypeScript optional) |
| Built in                       | Router, forms, HttpClient, DI, testing, CLI | Only the UI layer                      |
| [[data-binding\|Data binding]] | One-way and two-way                         | One-way                                |
| Reactivity                     | Signals                                     | State and hooks                        |
| Maintained by                  | Google                                      | Meta                                   |

## Say it like this

**Q: What is the difference between a framework and a library?**

"The difference is who is in control. I call a library when I need it, like Chart.js for charts. A framework calls my code and gives the whole structure. Angular is a framework because routing, forms, HTTP and dependency injection are built in. React is a UI library."
