/** One row of the roster table. */
export interface Ninja {
  name: string;
  village: string;
  missions: number;
}

export const NINJAS: Ninja[] = [
  { name: 'Naruto', village: 'Leaf', missions: 42 },
  { name: 'Sasuke', village: 'Leaf', missions: 38 },
  { name: 'Sakura', village: 'Leaf', missions: 40 },
  { name: 'Kakashi', village: 'Leaf', missions: 1141 },
  { name: 'Gaara', village: 'Sand', missions: 87 },
  { name: 'Shikamaru', village: 'Leaf', missions: 53 },
  { name: 'Rock Lee', village: 'Leaf', missions: 31 },
  { name: 'Itachi', village: 'Leaf', missions: 9 },
  { name: 'Temari', village: 'Sand', missions: 66 },
];
