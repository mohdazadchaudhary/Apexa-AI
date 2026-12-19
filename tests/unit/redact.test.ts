import { describe, expect, it } from "vitest";

import { redactPersonalData } from "@/lib/redact";

describe("redactPersonalData", () => {
  it("removes email addresses", () => {
    const { text, removed } = redactPersonalData("Contact: azad.chaudhary@example.com for details");
    expect(text).toBe("Contact: [EMAIL] for details");
    expect(removed.emails).toBe(1);
  });

  it("removes phone numbers in common formats", () => {
    for (const phone of ["+91 98765 43210", "98765-43210", "(022) 1234 5678"]) {
      const { text, removed } = redactPersonalData(`Call me on ${phone} please`);
      expect(text, phone).toBe("Call me on [PHONE] please");
      expect(removed.phones, phone).toBe(1);
    }
  });

  it("keeps years, dates and CGPA intact", () => {
    const input = "CGPA: 8.75 | Worked 2019 - 2023 | 4 years of experience";
    const { text, removed } = redactPersonalData(input);
    expect(text).toBe(input);
    expect(removed.phones).toBe(0);
  });

  it("removes the candidate name from the header", () => {
    const input = "Mohd Azad Chaudhary\nBackend Developer\nazad@example.com";
    const { text, removed } = redactPersonalData(input);
    expect(text.split("\n")[0]).toBe("[NAME]");
    expect(text).toContain("Backend Developer");
    expect(removed.names).toBe(1);
  });

  it("does not mistake a role title for a name", () => {
    const input = "Backend Developer\nSkills: Java, SQL";
    const { text } = redactPersonalData(input);
    expect(text).toContain("Backend Developer");
  });

  it("removes a name given with an explicit label", () => {
    const { text } = redactPersonalData("Name: Mohd Azad\nRole: Developer");
    expect(text).toContain("Name: [NAME]");
  });

  it("keeps skills and tech names untouched", () => {
    const input = "Skills: React, Node.js, TypeScript, PostgreSQL, Docker";
    const { text } = redactPersonalData(input);
    expect(text).toBe(input);
  });

  it("removes an address line with a PIN code", () => {
    const { text, removed } = redactPersonalData("12 MG Road, Andheri, Mumbai 400001");
    expect(text).toBe("[ADDRESS]");
    expect(removed.addresses).toBe(1);
  });

  it("removes an explicit address label", () => {
    const { text } = redactPersonalData("Address: somewhere in the city");
    expect(text).toBe("Address: [ADDRESS]");
  });
});
