import { getList } from '#lib/server/content';

export const load = () => ({
  list: getList(),
});
