import type { Config } from "jest";

const config: Config = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/src"],
  testMatch: ["**/*.spec.ts"],
  moduleFileExtensions: ["ts", "js", "json"],
  transform: {
    "^.+\\.(ts|tsx)$": [
      "ts-jest",
      {
        tsconfig: "<rootDir>/tsconfig.json",
        isolatedModules: true,
        useESM: true,
      },
    ],
  },
  extensionsToTreatAsEsm: [".ts"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    "^\\.\\./prisma/prisma\\.service\\.ts$": "<rootDir>/src/__mocks__/prisma.service.mock.ts",
    "^\\.\\./prisma/prisma\\.service\\.js$": "<rootDir>/src/__mocks__/prisma.service.mock.ts",
    "^\\.\\./generated/prisma/(.+)\\.js$": "<rootDir>/src/generated/prisma/$1.ts",
    "^\\./internal/(.+)\\.js$": "<rootDir>/src/generated/prisma/internal/$1.ts",
  },
  extensionsToTreatAsEsm: [".ts"],
  clearMocks: true,
  restoreMocks: true,
};

export default config;
