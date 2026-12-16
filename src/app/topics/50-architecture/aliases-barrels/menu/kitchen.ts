import { moduleLog } from '../module-log';

// Top-level code: it runs as soon as anything imports this file, even through a barrel
moduleLog.push('kitchen.ts');

export function openKitchen(): string {
  return 'Kitchen open';
}
