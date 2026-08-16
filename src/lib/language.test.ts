import { describe, it, expect } from "vitest";
import { getLanguageConfig, DEFAULT_LANGUAGE, LANGUAGES, isKnownLanguage } from "./language.js";

describe("getLanguageConfig", () => {
    it("returns the Greek config for 'el'", () => {
        expect(getLanguageConfig("el").scribeCode).toBe("ell");
        expect(getLanguageConfig("el").outputDirective).toBe("");
    });

    it("returns the French config for 'fr'", () => {
        const fr = getLanguageConfig("fr");
        expect(fr.scribeCode).toBe("fra");
        expect(fr.promptName).toBe("French");
        expect(fr.outputDirective).not.toBe("");
        expect(fr.defaultAdministrativeBodyName).toBe("Conseil Municipal");
    });

    it("returns the Serbian config for 'sr'", () => {
        const sr = getLanguageConfig("sr");
        expect(sr.scribeCode).toBe("srp");
        expect(sr.promptName).toBe("Serbian");
        expect(sr.outputDirective).not.toBe("");
        expect(sr.defaultAdministrativeBodyName).toBe("Скупштина града");
    });

    it("defaults to Greek when the language is undefined (older clients)", () => {
        expect(getLanguageConfig(undefined)).toBe(LANGUAGES[DEFAULT_LANGUAGE]);
        expect(getLanguageConfig(undefined).scribeCode).toBe("ell");
    });

    it("returns an English config with the eng Scribe code", () => {
        const en = getLanguageConfig("en");
        expect(en.scribeCode).toBe("eng");
        expect(en.outputDirective.toLowerCase()).toContain("english");
    });
});

describe("isKnownLanguage", () => {
    it("accepts known languages, including 'en'", () => {
        expect(isKnownLanguage("en")).toBe(true);
        expect(isKnownLanguage("el")).toBe(true);
    });

    it("rejects an unrecognized value", () => {
        expect(isKnownLanguage("xx")).toBe(false);
    });

    it("rejects inherited Object.prototype property names", () => {
        expect(isKnownLanguage("toString")).toBe(false);
        expect(isKnownLanguage("constructor")).toBe(false);
        expect(isKnownLanguage("hasOwnProperty")).toBe(false);
    });
});
