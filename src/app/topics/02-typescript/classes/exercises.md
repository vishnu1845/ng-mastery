# Predict: Is private really private?

What happens when you run this?

## Code

```ts
class Vault {
  private code = 1234;
  #real = 5678;

  peek() {
    return this.#real;
  }
}

const vault = new Vault();
console.log(Object.keys(vault).join(), vault.peek());

export {};
```

## Answers

- [ ] The console shows no names, and 5678
- [x] The console shows the name `code`, and 5678
- [ ] The compiler stops: `code` is private

## Checks

- log "code 5678"

## Why

`private` is a rule for the **compiler** only: in the running JavaScript, `code` is a normal field. `#real` is private in the browser too, and nothing outside the class can see it.
