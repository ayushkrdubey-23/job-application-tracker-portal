import { describe, it, expect } from "vitest";
import { setAccessToken, getAccessToken } from "../services/api-client";

describe("apiClient", () => {
  it("should set and get access token", () => {
    setAccessToken("test-token");
    expect(getAccessToken()).toBe("test-token");
  });

  it("should clear access token", () => {
    setAccessToken("test-token");
    setAccessToken(null);
    expect(getAccessToken()).toBeNull();
  });
});
