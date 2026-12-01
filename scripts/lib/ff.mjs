import { spawnSync } from 'node:child_process';

export const ff = (argv, { allowFailure = false } = {}) => {
  const result = spawnSync('ffmpeg', argv, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (result.status !== 0 && !allowFailure) {
    throw new Error(result.stderr || `ffmpeg exited with ${result.status}`);
  }
  return { stdout: result.stdout ?? '', stderr: result.stderr ?? '' };
};

export const ffprobeDuration = (file) => {
  const result = spawnSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', file],
    { encoding: 'utf8' },
  );
  return Number.parseFloat(result.stdout.trim());
};
