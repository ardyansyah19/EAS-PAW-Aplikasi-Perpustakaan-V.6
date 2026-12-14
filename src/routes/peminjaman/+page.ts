import { wajibAdmin } from "$lib/guards";

export const load = () => {
  wajibAdmin();
};
