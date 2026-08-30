import { describe, expect, it } from "vitest";
import {
  validateUploadFile,
  formatFileSize,
  isAcceptedFile,
} from "@/lib/validation/files";

describe("file validation", () => {
  it("accepts supported mime types", () => {
    const file = new File(["content"], "test.pdf", {
      type: "application/pdf",
    });
    expect(isAcceptedFile(file)).toBe(true);
    expect(validateUploadFile(file)).toBeNull();
  });

  it("rejects unsupported types", () => {
    const file = new File(["content"], "test.docx", {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
    expect(validateUploadFile(file)).toMatch(/Unsupported/);
  });

  it("rejects oversized files", () => {
    const big = new Uint8Array(11 * 1024 * 1024);
    const file = new File([big], "big.pdf", { type: "application/pdf" });
    expect(validateUploadFile(file)).toMatch(/10MB/);
  });

  it("formats file sizes", () => {
    expect(formatFileSize(512)).toBe("512 B");
    expect(formatFileSize(2048)).toBe("2 KB");
    expect(formatFileSize(2 * 1024 * 1024)).toBe("2.0 MB");
  });
});
