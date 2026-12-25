import type {
  AbsoluteFsPath,
  FileStats,
  FileSystem,
  PathSegment,
  PathString,
} from '@angular/compiler-cli';
import { basename, dirname, extname, isAbsolute, join, normalize, relative, resolve } from 'path';

/**
 * The files the compiler sees: Angular's types and the reader's own file, all in memory.
 * Angular's compiler reads and writes through this interface instead of a real disk.
 */
export class MemoryFileSystem implements FileSystem {
  private readonly folders = new Set<string>(['/']);

  constructor(private readonly files: Map<string, string>) {
    for (const path of files.keys()) this.addFolders(path);
  }

  private addFolders(path: string): void {
    let folder = dirname(path);
    while (!this.folders.has(folder)) {
      this.folders.add(folder);
      folder = dirname(folder);
    }
  }

  exists = (path: string) => this.files.has(path) || this.folders.has(path);
  readFile(path: string): string {
    const text = this.files.get(path);
    if (text === undefined) throw new Error(`File not found: ${path}`);
    return text;
  }
  readFileBuffer = (path: string) => new TextEncoder().encode(this.readFile(path));
  writeFile(path: string, data: string | Uint8Array): void {
    this.addFolders(path);
    this.files.set(path, typeof data === 'string' ? data : new TextDecoder().decode(data));
  }
  readdir = (path: string) => {
    const prefix = path === '/' ? '/' : `${path}/`;
    const names = [...this.files.keys(), ...this.folders]
      .filter((item) => item.startsWith(prefix) && item !== path)
      .map((item) => item.slice(prefix.length).split('/')[0]);
    return [...new Set(names)] as PathSegment[];
  };
  stat = (path: string): FileStats => ({
    isFile: () => this.files.has(path),
    isDirectory: () => this.folders.has(path),
    isSymbolicLink: () => false,
  });
  lstat = this.stat;

  pwd = () => '/' as AbsoluteFsPath;
  chdir = () => undefined;
  isCaseSensitive = () => true;
  isRoot = (path: string) => path === '/';
  isRooted = (path: string) => isAbsolute(path);
  realpath = (path: AbsoluteFsPath) => path;
  getDefaultLibLocation = () => '/lib' as AbsoluteFsPath;
  extname = (path: string) => extname(path);
  resolve = (...paths: string[]) => resolve('/', ...paths) as AbsoluteFsPath;
  dirname = <T extends PathString>(file: T) => dirname(file) as T;
  join = <T extends PathString>(base: T, ...paths: string[]) => join(base, ...paths) as T;
  relative = (from: string, to: string) => relative(from, to) as PathSegment;
  basename = (path: string, extension?: string) => basename(path, extension) as PathSegment;
  normalize = <T extends PathString>(path: T) => normalize(path) as T;

  // The compiler never does these for one component
  readonly symlink = notNeeded;
  readonly copyFile = notNeeded;
  readonly moveFile = notNeeded;
  readonly ensureDir = notNeeded;
  readonly removeFile = notNeeded;
  readonly removeDeep = notNeeded;
}

function notNeeded(): never {
  throw new Error('Not available in the browser compiler');
}
