import { wajibLogin } from "$lib/guards";

export const load = () => {
  wajibLogin();
};
