import "@testing-library/jest-dom";
import { TextEncoder, TextDecoder } from "util";
import i18n from "./i18n";

if (!global.TextEncoder) {
  global.TextEncoder = TextEncoder;
}
if (!global.TextDecoder) {
  global.TextDecoder = TextDecoder;
}

// Mock centralized env config so Jest does not fail on import.meta.env
jest.mock("./config/env", () => ({
  ENV: {
    API_BASE_URL: "http://localhost:8000/api/v1",
  },
}));

beforeEach(async () => {
  await i18n.changeLanguage("es");
});
