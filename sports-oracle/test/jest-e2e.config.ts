import type { Config } from "jest";

const config: Config = {
  moduleFileExtensions: ["js", "json", "ts"],
  rootDir             : ".",
  testRegex           : ".e2e-spec.ts$",
  transform: {
    "^.+\\.(t|j)s$": "ts-jest",
  },
  testEnvironment: "node",
  moduleNameMapper: {
    "^@modules/(.*)$" : "<rootDir>/../src/modules/$1",
    "^@common/(.*)$"  : "<rootDir>/../src/common/$1",
    "^@config/(.*)$"  : "<rootDir>/../src/config/$1",
    "^@external/(.*)$": "<rootDir>/../src/external/$1",
  },
};

export default config;