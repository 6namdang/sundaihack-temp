import { PDFDocument } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import type { PastOrder } from "./store";
import { reflectionRows } from "./reflection-record";

export function selectedReflections(records: PastOrder[], ids: string[]) {
  return records.filter((record) => ids.includes(record.session.id) && record.session.reflection?.completed && !record.session.reflection.skipped);
}

export async function createReflectionPdf(records: PastOrder[], fontBytes: ArrayBuffer): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const font = await doc.embedFont(fontBytes, { subset: true });
  doc.setTitle("Zikelato — Private reflections");
  doc.setSubject("Personal reflection history; no overall score");
  const width = 595.28, height = 841.89, margin = 48;
  let page = doc.addPage([width, height]);
  let y = height - margin;
  const newPage = () => { page = doc.addPage([width, height]); y = height - margin; };
  const lines = (text: string, size: number) => {
    const output: string[] = [];
    for (const paragraph of text.replace(/\r/g, "").split("\n")) {
      let line = "";
      for (const char of paragraph) {
        if (font.widthOfTextAtSize(line + char, size) > width - margin * 2 && line) { output.push(line); line = ""; }
        line += char;
      }
      output.push(line);
    }
    return output;
  };
  const write = (text: string, size = 11) => {
    for (const line of lines(text, size)) {
      if (y < margin + 24) newPage();
      if (line) page.drawText(line, { x: margin, y, size, font });
      y -= size * 1.5;
    }
  };
  write("Zikelato · Private reflections", 20);
  write("For your own keeping. Generated in your browser; answers are not sent.", 10);
  write(`${records.length} selected reflection${records.length === 1 ? "" : "s"}`, 10);
  y -= 18;
  records.forEach((entry, index) => {
    const reflection = entry.session.reflection;
    if (!reflection) return;
    if (index > 0) newPage();
    write(entry.order.idea.trim() || "Open exploration", 16);
    write(`Session: ${new Date(entry.session.createdAt).toLocaleDateString()} · Questionnaire version ${reflection.version}`, 10);
    y -= 12;
    for (const row of reflectionRows(reflection)) {
      const [label = "", value = ""] = row;
      const needed = (lines(label, 11).length + Math.min(lines(value, 11).length, 3)) * 16.5 + 12;
      if (y - needed < margin + 24) newPage();
      write(label); write(value); y -= 12;
    }
  });
  doc.getPages().forEach((p, index) => p.drawText(`${index + 1} / ${doc.getPageCount()} · Private personal copy`, { x: margin, y: 25, size: 9, font }));
  return doc.save();
}

export async function deliverReflectionPdf(blob: Blob) {
  const filename = "zikelato-private-reflections.pdf";
  const file = new File([blob], filename, { type: "application/pdf" });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: "Private reflections" }); return; }
    catch (error) { if ((error as DOMException).name === "AbortError") return; }
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url; link.download = filename;
  document.body.appendChild(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}