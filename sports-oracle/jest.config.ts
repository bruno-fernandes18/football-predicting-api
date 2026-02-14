import type { Config } from "jest";

const config: Config = {
  moduleFileExtensions: ["js", "json", "ts"],
  rootDir             : "src",
  testRegex           : ".*\\.spec\\.ts$",
  transform           : { "^.+\\.(t|j)s$": "ts-jest",},
  collectCoverageFrom : ["**/*.(service|controller|repository).ts"],
  coverageDirectory   : "../coverage",
  coverageThreshold: {
    global: {
      branches  : 70,
      functions : 80,
      lines     : 80,
      statements: 80,
    },
  },
  testEnvironment: "node",
  moduleNameMapper: {
    "^@modules/(.*)$": "<rootDir>/modules/$1",
    "^@common/(.*)$": "<rootDir>/common/$1",
    "^@config/(.*)$": "<rootDir>/config/$1",
    "^@external/(.*)$": "<rootDir>/external/$1",
  },
};

export default config;