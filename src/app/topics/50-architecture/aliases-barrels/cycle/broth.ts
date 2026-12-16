// Imports from its own folder's barrel, which re-exports this file first: a cycle
import { brothBase } from './index';

export const brothPrice = brothBase + 200;
