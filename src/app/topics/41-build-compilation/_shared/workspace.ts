/** The parts of this site's angular.json the build lessons read. */
export interface Workspace {
  build: {
    builder: string;
    defaultConfiguration?: string;
    options: Record<string, unknown>;
    configurations: Record<string, Record<string, unknown>>;
  };
  serve: {
    builder: string;
    defaultConfiguration?: string;
    configurations?: Record<string, Record<string, unknown>>;
  };
}

/** This site's real angular.json (copied into the build as /code/angular.json). */
export async function workspace(): Promise<Workspace> {
  const config = await (await fetch('/code/angular.json', { cache: 'no-store' })).json();
  return config.projects['ng-mastery'].architect as Workspace;
}
