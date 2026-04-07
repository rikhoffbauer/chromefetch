import { mkdtemp, readFile, rm, stat, copyFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn } from 'node:child_process';

export async function fileExists(path: string): Promise<boolean> {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

export async function withTemporaryCopy<T>(sourcePath: string, run: (tempPath: string) => Promise<T>): Promise<T> {
  const tempDir = await mkdtemp(join(tmpdir(), 'chrome-profile-fetch-'));
  const tempPath = join(tempDir, basename(sourcePath));
  await copyFile(sourcePath, tempPath);
  try {
    return await run(tempPath);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}

export async function execFileText(command: string, args: string[], input?: string): Promise<string> {
  return await new Promise<string>((resolve, reject) => {
    const child = spawn(command, args, {
      stdio: ['pipe', 'pipe', 'pipe']
    });

    const stdout: Buffer[] = [];
    const stderr: Buffer[] = [];

    child.stdout.on('data', (chunk) => stdout.push(typeof chunk === 'string' ? Buffer.from(chunk, 'utf8') : Buffer.from(chunk)));
    child.stderr.on('data', (chunk) => stderr.push(typeof chunk === 'string' ? Buffer.from(chunk, 'utf8') : Buffer.from(chunk)));
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) {
        resolve(Buffer.concat(stdout).toString('utf8'));
        return;
      }

      reject(
        new Error(
          `${command} ${args.join(' ')} exited with code ${code}: ${Buffer.concat(stderr).toString('utf8').trim()}`
        )
      );
    });

    if (input) {
      child.stdin.write(input);
    }
    child.stdin.end();
  });
}

export function chromeTimeToDate(value: number | string | null | undefined): Date | null {
  if (value === null || value === undefined || value === '' || Number(value) <= 0) {
    return null;
  }

  const numeric = Number(value);
  const unixMs = numeric / 1000 - 11644473600000;
  if (!Number.isFinite(unixMs) || unixMs <= 0) {
    return null;
  }

  return new Date(unixMs);
}

export function normalizeHost(host: string): string {
  return host.trim().toLowerCase().replace(/\.$/, '');
}

export function stripLeadingDot(host: string): string {
  return host.startsWith('.') ? host.slice(1) : host;
}

export async function readUtf8(path: string): Promise<string> {
  return await readFile(path, 'utf8');
}
