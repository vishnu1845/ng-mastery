import { Component, inject, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import { APP_LINKS } from '@core/app-links';
import { SnowStore } from '@core/snow/snow-store';
import { Logo } from '../logo/logo';
import { ThemeMenu } from '../theme-menu/theme-menu';

@Component({
  imports: [RouterLink, NgIcon, Logo, ThemeMenu],
  selector: 'app-topbar',
  styleUrl: './topbar.scss',
  templateUrl: './topbar.html',
})
export class Topbar {
  protected readonly snow = inject(SnowStore);

  readonly menuClick = output<void>();
  readonly searchClick = output<void>();

  // the source when it is public, else the author's GitHub profile
  protected readonly repoUrl = APP_LINKS.repoIsPublic ? APP_LINKS.repo : APP_LINKS.github;
  protected readonly repoLabel = APP_LINKS.repoIsPublic
    ? 'Source code on GitHub'
    : 'Vishnu on GitHub';
}
