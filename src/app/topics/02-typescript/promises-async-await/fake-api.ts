/** One request of the demo: its name and how long the fake server takes. */
export interface FakeCall {
  name: string;
  ms: number;
}

export const CALLS: FakeCall[] = [
  { name: 'profile', ms: 300 },
  { name: 'orders', ms: 500 },
  { name: 'wishlist', ms: 400 },
];

// FAKE REQUEST: a Promise that resolves after `ms`, or rejects like a server error
export function fakeRequest(call: FakeCall, fail = false): Promise<string> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (fail) {
        reject(new Error(`${call.name}: 500 Server Error`));
      } else {
        resolve(`${call.name} loaded`);
      }
    }, call.ms);
  });
}
