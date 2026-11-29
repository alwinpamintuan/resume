import { resolve, join, sep } from 'node:path';
import { mkdir, writeFile, rm, rename } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, ExternalHyperlink } from 'docx';
import { loadContent, resumeBlocks, resumeDocumentIdentity } from '../src/lib/content.ts';
import { serveDist } from './server.ts';

const data = loadContent();
const identity = resumeDocumentIdentity(data.profile);
const requested = process.argv.find((arg) => arg.startsWith('--profile='))?.split('=')[1];
if (requested && !data.exports.profiles.some((profile) => profile.id === requested)) throw new Error(`Unknown profile: ${requested}`);
const profiles = requested ? data.exports.profiles.filter((profile) => profile.id === requested) : data.exports.profiles;

const distDir = resolve(process.argv.find((arg) => arg.startsWith('--dist-dir='))?.slice('--dist-dir='.length) ?? 'dist');
const staging = join(distDir, '.exports-temp');
const downloads = join(distDir, 'downloads');
// All recursive removals are fixed children of the explicitly selected artifact root.
if (![staging, downloads].every((path) => path.startsWith(distDir + sep))) throw new Error('Invalid export directory');
await rm(staging, { recursive: true, force: true });
await mkdir(staging, { recursive: true });
const server = await serveDist(0, distDir);
let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined;
try {
  browser = await chromium.launch();
  const page = await browser.newPage();
  await page.emulateMedia({ media: 'print' });
  for (const profile of profiles) {
    const response = await page.goto(`${server.url}/resume/`);
    if (!response?.ok()) throw new Error('Build the site before exporting: /resume/ was not found.');

    const isDefault = profile.id === data.exports.default;
    const article = page.locator('.resume-document');
    if (!isDefault) {
      const replaced = await article.evaluate((element, id) => {
        const template = document.querySelector<HTMLTemplateElement>(`template[data-export-profile="${id}"]`);
        if (!template) return false;
        element.replaceWith(template.content.cloneNode(true));
        return true;
      }, profile.id);
      if (!replaced) throw new Error(`Rebuild the site before exporting: profile ${profile.id} was not found.`);
    }
    if (await article.getAttribute('data-document-profile') !== profile.id) {
      throw new Error(`Rebuild the site before exporting: expected profile ${profile.id}.`);
    }
    await page.evaluate(() => document.fonts.ready);

    const filename = `${data.profile.documentName}${isDefault ? '' : `-${profile.id}`}`;
    await page.pdf({ path: `${staging}/${filename}.pdf`, format: 'A4', preferCSSPageSize: true, printBackground: false, tagged: true });
    const paragraphs: Paragraph[] = [];
    if (data.sample) paragraphs.push(new Paragraph({ children: [new TextRun({ text: 'SAMPLE RESUME - Fictional career details and results. Not for job applications.', bold: true, size: 16 })], spacing: { after: 160 } }));
    paragraphs.push(new Paragraph({ heading: HeadingLevel.TITLE, text: data.profile.name }), new Paragraph({ text: identity.title }));
    paragraphs.push(new Paragraph({ text: `${data.profile.email}${data.profile.location ? ` | ${data.profile.location}` : ''}`, spacing: { after: 40 } }));
    for (const link of identity.links) paragraphs.push(new Paragraph({ children: [new TextRun({ text: `${link.label}: ${link.url}`, size: 18 })], spacing: { after: 30 } }));
    if (identity.summary) paragraphs.push(new Paragraph({ text: identity.summary, spacing: { before: 140, after: 120 } }));
    for (const block of resumeBlocks(data, profile)) {
      paragraphs.push(new Paragraph({ heading: HeadingLevel.HEADING_1, text: block.heading }));
      for (const item of block.paragraphs) paragraphs.push(new Paragraph({
        children: [item.href
          ? new ExternalHyperlink({ link: item.href, children: [new TextRun({ text: item.text, bold: item.strong ?? false, color: '111111' })] })
          : new TextRun({ text: item.text, bold: item.strong ?? false })],
        ...(item.bullet ? { bullet: { level: 0 } } : {}),
        keepNext: item.strong ?? false, spacing: { before: item.strong ? 110 : 0, after: 70 }
      }));
    }
    const doc = new Document({ creator: data.profile.name, title: `${data.profile.name} Resume`,
      styles: { default: {
        document: { run: { font: 'Arial', size: 21, color: '111111' }, paragraph: { spacing: { line: 270 } } },
        title: { run: { font: 'Arial', size: 44, bold: true, color: '111111' }, paragraph: { spacing: { after: 100 } } },
        heading1: { run: { font: 'Arial', size: 24, bold: true, color: '111111' }, paragraph: { spacing: { before: 200, after: 100 }, keepNext: true } }
      } },
      sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 907, right: 907, bottom: 907, left: 907 } } }, children: paragraphs }]
    });
    await writeFile(`${staging}/${filename}.docx`, await Packer.toBuffer(doc));
    console.log(`Exported ${filename}.pdf and .docx`);
  }
  if (!requested) {
    await rm(downloads, { recursive: true, force: true });
    await rename(staging, downloads);
  } else {
    await mkdir(downloads, { recursive: true });
    const profile = profiles[0]!;
    const filename = `${data.profile.documentName}${profile.id === data.exports.default ? '' : `-${profile.id}`}`;
    for (const ext of ['pdf', 'docx']) await rename(`${staging}/${filename}.${ext}`, `${downloads}/${filename}.${ext}`);
  }
} finally {
  await browser?.close();
  await server.close();
  await rm(staging, { recursive: true, force: true });
}
