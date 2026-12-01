import { getQueue, getStats } from '#lib/server/content';

export const load = () => ({
  queue: getQueue(),
  stats: getStats(),
});
