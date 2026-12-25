import type { ChallengeChecks } from '../../challenge.model';
import { expectThat, type LabPage } from '../../engine/lab-page';

function expectLinked(page: LabPage): void {
  expectThat(/linkedSignal/.test(page.source), 'Use linkedSignal() for the city.');
  expectThat(!/\beffect\(/.test(page.source), 'No effect() is needed here.');
}

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'The user can choose a city',
      async run(page) {
        page.sees('Travel to Tokyo, Japan');
        await page.click('Osaka');
        page.sees('Travel to Osaka, Japan');
        expectLinked(page);
      },
    },
    {
      name: 'A new country goes to its first city',
      async run(page) {
        await page.click('Kyoto');
        await page.type('Country', 'India');
        page.sees('Travel to Pune, India');
        await page.click('Delhi');
        page.sees('Travel to Delhi, India');
        await page.type('Country', 'Japan');
        page.sees('Travel to Tokyo, Japan');
      },
    },
    {
      name: 'It uses linkedSignal() and no effect()',
      run: expectLinked,
    },
  ],
};

export default challenge;
