## Definition

To upgrade an old app, we go **one major version at a time** with [[ng-update|ng update]]: v14 → v15 → … → v22. Each step updates the `@angular/*` packages together, then runs the **update migrations** that ship with that version, which rewrite code so it keeps its old behaviour. The guide at **update.angular.dev** lists the manual steps for each jump (Node and [[typescript|TypeScript]] versions, removed APIs).

## Example

```bash
# a clean git tree, then one step per major
ng update @angular/core@19 @angular/cli@19
npm run build && npm test     # fix what broke
git commit -am "Update to Angular 19"

ng update @angular/core@20 @angular/cli@20
# … and so on up to 22

ng update                      # with no names: lists what can be updated
ng update @angular/core --migrate-only --from=21 --to=22  # rerun one version's migrations
```

## Key points

- **Measured in the demo** (the installed `@angular/cli` and `@angular/core` 22.2.3, and their real migrations run on an app written for v21):

| Measured                                                 | Result                                                                                                                                                                                         |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ng update @angular/core@22` from v18                    | refused: "Updating multiple major versions of '@angular/core' at once is not supported" + "Run 'ng update @angular/core@19'"                                                                   |
| `ng update` flags                                        | `--force --next --migrate-only --name --from --to --allow-dirty --verbose --create-commits`                                                                                                    |
| Update migrations in `@angular/core` for v22             | 8: change-detection-eager, http-xhr-backend, strict-templates-default, can-match-snapshot-required, incremental-hydration, strict-safe-navigation-narrow, model-output, safe-optional-chaining |
| `change-detection-eager` on a component with no line     | adds `changeDetection: ChangeDetectionStrategy.Eager` and its import                                                                                                                           |
| `strict-templates-default` on a tsconfig with no setting | adds `"strictTemplates": false` to `tsconfig.app.json`                                                                                                                                         |
| What v22 needs                                           | TypeScript `>=6.0 <6.1`, Node `^22.22.3 \|\| ^24.15.0 \|\| >=26.0.0`, rxjs `^6.5.3 \|\| ^7.4.0`, zone.js optional                                                                              |
| `@angular/core` peer `@angular/compiler`                 | exactly `22.2.3`: every `@angular/*` package moves together                                                                                                                                    |

- **Why one major at a time:** each version's migrations expect the code of the version before. The CLI checks it: a jump of more than one major stops with the error above.
- **Update migrations keep behaviour, they don't modernise.** v22 made [[onpush|OnPush]] the default, so `ng update` writes [[eager-change-detection|`ChangeDetectionStrategy.Eager`]] into every [[component|component]] that had no line: the app behaves exactly as before. Moving to OnPush, [[signal|signals]] or the new [[control-flow|control flow]] is a separate, optional step (the code migrations).
- **Before each step:** a clean git tree (otherwise: "Repository is not clean. Please commit or stash any changes before updating.", unless `--allow-dirty`), green tests, and third-party libraries that support the target version (`ng update` lists them; [[angular-material|Angular Material]] updates together with `ng update @angular/material@N`).
- **Check the other tools too:** Node and TypeScript ranges change with almost every major, and so does the minimum [[zone-js|zone.js]] version for apps that still use it.
- **`--create-commits` (`-C`)** makes one git commit per package update and per migration, so each change can be reviewed or reverted on its own.
- **AngularJS (1.x) is different:** it is a separate [[framework|framework]], so moving off it is a rewrite (or a hybrid app during the move), not an `ng update`.
- **Interview answer for "How do you upgrade from v14 to v22?":** eight `ng update` steps, each with build, tests and a commit, using update.angular.dev for the manual parts; then modernise with the code migrations.

## Say it like this

"I upgrade one major version at a time with ng update, never several at once, and the CLI actually refuses a bigger jump. Each step updates all Angular packages together and runs that version's migrations, which keep the old behaviour. Then I build, run the tests and commit before the next step, and I check update.angular.dev for manual changes like Node and TypeScript versions. In the demo, the version twenty-two update wrote ChangeDetectionStrategy Eager into an old component and added strictTemplates false to its tsconfig."
