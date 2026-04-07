declare module 'node:fs/promises' {
  export function mkdtemp(prefix: string): Promise<string>;
  export function readFile(path: string | URL, encoding: 'utf8'): Promise<string>;
  export function rm(path: string, options?: { recursive?: boolean; force?: boolean }): Promise<void>;
  export function stat(path: string): Promise<{ isFile(): boolean; mtimeMs: number }>;
  export function copyFile(src: string, dest: string): Promise<void>;
}

declare module 'node:path' {
  export function basename(path: string): string;
  export function join(...paths: string[]): string;
}

declare module 'node:os' {
  export function tmpdir(): string;
}

declare module 'node:child_process' {
  export interface SpawnedProcess {
    stdout: {
      on(event: 'data', listener: (chunk: Uint8Array | string) => void): void;
    };
    stderr: {
      on(event: 'data', listener: (chunk: Uint8Array | string) => void): void;
    };
    stdin: {
      write(chunk: string): void;
      end(): void;
    };
    on(event: 'error', listener: (error: Error) => void): void;
    on(event: 'close', listener: (code: number | null) => void): void;
  }
  export function spawn(command: string, args?: string[], options?: { stdio?: string[] }): SpawnedProcess;
}

declare module 'node:crypto' {
  export function createDecipheriv(algorithm: string, key: Uint8Array, iv: Uint8Array): {
    update(data: Uint8Array): Buffer;
    final(): Buffer;
  };
  export function createHash(algorithm: string): {
    update(data: string | Uint8Array): { digest(): Buffer };
    digest(): Buffer;
  };
  export function pbkdf2Sync(
    password: string,
    salt: string,
    iterations: number,
    keylen: number,
    digest: string
  ): Buffer;
}

declare class Buffer extends Uint8Array {
  static alloc(size: number, fill?: number): Buffer;
  static from(data: string, encoding?: string): Buffer;
  static from(data: Uint8Array | ArrayBuffer): Buffer;
  static concat(chunks: readonly Uint8Array[]): Buffer;
  toString(encoding?: string): string;
  subarray(start?: number, end?: number): Buffer;
  equals(otherBuffer: Uint8Array): boolean;
}
