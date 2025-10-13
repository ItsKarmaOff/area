import { before, describe } from "node:test";
import { initServer } from "../server";

before(async () => {
  return initServer();
});

const InitTest = describe("Init test", () => {});

export default InitTest;