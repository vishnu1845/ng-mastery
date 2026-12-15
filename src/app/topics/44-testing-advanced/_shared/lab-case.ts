import { Case } from '../../18-rxjs-subjects/_shared/case-list';
import { loadAdvancedLab } from '../../43-testing-basics/_shared/lab';

export type AdvancedLab = Awaited<ReturnType<typeof loadAdvancedLab>>;

/** A "Measured" case that runs inside the testing lab bundle. */
export const labCase = (code: string, run: (lab: AdvancedLab) => unknown): Case => ({
  code,
  run: async () => String(await run(await loadAdvancedLab())),
});

export { loadAdvancedLab };
