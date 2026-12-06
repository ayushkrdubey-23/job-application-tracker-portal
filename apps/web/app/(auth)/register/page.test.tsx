import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import RegisterPage from "./page";

describe("RegisterPage", () => {
  it("renders registration form", () => {
    render(<RegisterPage />);
    expect(screen.getByRole("heading", { name: /create account/i })).toBeDefined();
    expect(screen.getByRole("button", { name: /create account/i })).toBeDefined();
    const inputs = screen.getAllByRole("textbox");
    expect(inputs.length).toBeGreaterThanOrEqual(3);
  });

  it("shows link to login page", () => {
    render(<RegisterPage />);
    expect(screen.getByText("Sign in")).toBeDefined();
  });
});
