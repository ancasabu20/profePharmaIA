module.exports = {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/src/setupTests.js"],
  transform: {
    "^.+\\.(js|jsx)$": "babel-jest",
  },
  moduleNameMapper: {
    "\\.(css|less|scss|sass)$": "identity-obj-proxy",
    "\\.(jpg|jpeg|png|gif|webp|svg)$": "<rootDir>/src/__mocks__/fileMock.js",
  },
  testMatch: ["<rootDir>/src/__tests__/**/*.test.{js,jsx}"],
  collectCoverageFrom: [
    "src/features/**/*.{js,jsx}",
    "src/shared/**/*.{js,jsx}",
    "!src/main.jsx",
  ],
};
