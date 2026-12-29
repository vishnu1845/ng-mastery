# Fix: Two waits where one is enough

Hero and quest don't need each other, but the code loads them one after the other. Load both **at the same time**.

## Code

```ts
const load = async (name: string) => {
  console.log('start', name);
  await new Promise((resolve) => setTimeout(resolve, 50));
  console.log('end', name);
  return name;
};

const hero = await load('hero');
const quest = await load('quest');
console.log(hero, quest);

export {};
```

## Solution

```ts
const load = async (name: string) => {
  console.log('start', name);
  await new Promise((resolve) => setTimeout(resolve, 50));
  console.log('end', name);
  return name;
};

const [hero, quest] = await Promise.all([load('hero'), load('quest')]);
console.log(hero, quest);

export {};
```

## Checks

- Both start before one ends | wait 400 | log "start hero, start quest, end hero, end quest, hero quest"

## Hint

`await Promise.all([…])` waits for several promises, and gives their results in the same order.

## Why

Every `await` stops the function. Start both first, and wait once: the time is that of the slowest, not the sum. When one fails, `Promise.all` fails; `Promise.allSettled` gives you all results.

# Predict: The order of the logs

What does the console show?

## Code

```ts
async function train() {
  console.log('A');
  await null;
  console.log('B');
}

train();
console.log('C');

export {};
```

## Answers

- [ ] A, B, C
- [x] A, C, B
- [ ] C, A, B

## Checks

- log "A, C, B"

## Why

An `async` function runs like a normal one until its first `await`. There it steps aside, and the code after the call goes on. "B" comes in the next microtask, even when there is nothing to wait for.
