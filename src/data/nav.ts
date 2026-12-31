import { getSetting } from "./settings";

export const getNav = async () => ({
  order: (await getSetting<string[]>("nav:order")) ?? [],
  deenName: (await getSetting<string>("nav:deenName")) ?? "",
});