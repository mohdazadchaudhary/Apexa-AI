import { describe, expect, it } from "vitest";

import { extractProfileFromResumeText } from "@/lib/profile/import";

describe("extractProfileFromResumeText", () => {
  it("extracts name, email, phone and socials", () => {
    const text = [
      "Mohd Azad Chaudhary",
      "Android Engineer",
      "Email: azad@example.com",
      "Phone: +91 98765 43210",
      "LinkedIn: linkedin.com/in/mohdazadchaudhary5",
      "GitHub: github.com/mohdazadchaudhary",
      "Stack Overflow: stackoverflow.com/users/123/azad",
      "Instagram: instagram.com/azad.dev",
      "X: x.com/azad_dev",
      "Portfolio: https://azad.dev",
    ].join("\n");

    const fields = extractProfileFromResumeText(text);
    expect(fields.fullName).toBe("Mohd Azad Chaudhary");
    expect(fields.email).toBe("azad@example.com");
    expect(fields.phone).toContain("98765");
    expect(fields.links.linkedin).toBe("https://linkedin.com/in/mohdazadchaudhary5");
    expect(fields.links.github).toBe("https://github.com/mohdazadchaudhary");
    expect(fields.links.stackoverflow).toBe("https://stackoverflow.com/users/123/azad");
    expect(fields.links.instagram).toBe("https://instagram.com/azad.dev");
    expect(fields.links.x).toBe("https://x.com/azad_dev");
    expect(fields.links.website).toBe("https://azad.dev");
  });

  it("accepts twitter.com as X", () => {
    const fields = extractProfileFromResumeText("Jane Doe\ntwitter.com/janedoe");
    expect(fields.links.x).toBe("https://twitter.com/janedoe");
  });

  it("does not mistake a role title for the name", () => {
    const fields = extractProfileFromResumeText("Backend Developer\nSkills: Java, SQL");
    expect(fields.fullName).toBeUndefined();
  });

  it("reads a labelled location", () => {
    const fields = extractProfileFromResumeText("Jane Doe\nLocation: Pune, Maharashtra");
    expect(fields.location).toBe("Pune, Maharashtra");
  });

  it("returns empty links for empty text", () => {
    expect(extractProfileFromResumeText("").links).toEqual({});
  });
});
