import { wajibMahasiswa } from "$lib/guards";

export const load = () => {
  wajibMahasiswa();
};
