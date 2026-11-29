import { test, expect } from '@playwright/test';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import JSZip from 'jszip';
import { serveDist } from '../../scripts/server.ts';
import { readContent } from '../support/content.ts';

const normalize = (text: string) => text.replace(/\s+/g, ' ').trim();
const monthYear = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const dateLabel = (value: string) => value === 'Present' ? value : monthYear.format(new Date(`${value}-01`));

// Prevent recipients downloading incomplete/wrong profiles, stale facts, or hidden content.
for (const scenario of [
  { name: 'published', input: 'src/content/resume.yml', directory: 'dist' },
  { name: 'sample', input: 'tests/fixtures/resume.yml', directory: 'work/fixture-site' },
  { name: 'visibility', input: 'work/fixtures/visibility.yml', directory: 'work/visibility-site' },
]) test(`${scenario.name} pages and downloaded documents contain the intended career content`, async ({ page, request }) => {
  const data = readContent(scenario.input);
  const server = await serveDist(0, scenario.directory);
  const enabled = (id: string) => data.sections.some((section) => section.id === id && section.visible !== false);
  const documentTitle = data.profile.document?.title ?? data.profile.title;
  const documentSummary = data.profile.document?.summary ?? data.profile.summary;
  const selectedCertifications = enabled('certifications') ? data.certifications.filter((item) => item.includeInDocuments !== false) : [];
  try {
    await page.goto(server.url + '/');
    for (const section of data.sections) if (section.visible === false) await expect(page.locator(`#${section.id}`)).toHaveCount(0);
    if (enabled('certifications')) {
      for (const credential of data.certifications) {
        await expect(page.locator('#certifications').getByRole('heading', { name: credential.name, exact: true })).toBeVisible();
      }
    }
    for (const work of data.work.filter((work) => work.visible === false)) {
      await expect(page.getByRole('main')).not.toContainText(work.title);
      if (work.slug) expect((await request.get(server.url + '/' + work.slug + '/')).status()).toBe(404);
    }
    if (scenario.name === 'visibility') {
      await expect(page.getByRole('button', { name: 'Airflow', exact: true })).toHaveCount(0);
      await expect(page.getByRole('button', { name: 'TypeScript', exact: true })).toHaveCount(0);
    }
    for (const profile of data.exports.profiles) {
      const filename = data.profile.documentName + (profile.id === data.exports.default ? '' : `-${profile.id}`);
      const headings = [
        enabled('experience') && data.experience.length ? 'Professional Experience' : '',
        enabled('selected') && profile.workIds.length ? 'Selected Work' : '',
        enabled('expertise') && data.expertise.length ? 'Technical Skills' : '',
        selectedCertifications.length ? 'Certifications' : '',
        enabled('education') && data.education.length ? 'Education' : '',
      ].filter(Boolean);
      for (const extension of ['pdf', 'docx']) {
        // The default profile is downloaded through the actual document-view link.
        await page.goto(server.url + '/resume/');
        const href = profile.id === data.exports.default
          ? await page.getByRole('link', { name: extension === 'pdf' ? 'PDF ↓' : 'Word ↓', exact: true }).getAttribute('href')
          : `/resume/downloads/${filename}.${extension}`;
        expect(href).toBe(`/resume/downloads/${filename}.${extension}`);
        const response = await request.get(new URL(href!, server.url).href);
        expect(response.ok(), href!).toBeTruthy();
        expect(response.headers()['content-type']).toContain(extension === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
        const bytes = await response.body();
        let text: string;
        if (extension === 'pdf') {
          const task = getDocument({ data: new Uint8Array(bytes), useSystemFonts: true });
          try {
            const pdf = await task.promise;
            const pages: string[] = [];
            const linkTargets: string[] = [];
            if (scenario.name === 'published' && profile.id === data.exports.default) {
              expect(pdf.numPages).toBe(1);
              const [, , width, height] = (await pdf.getPage(1)).view;
              expect(width).toBeCloseTo(595, 0);
              expect(height).toBeCloseTo(842, 0);
            }
            for (let index = 1; index <= pdf.numPages; index++) {
              const pdfPage = await pdf.getPage(index);
              pages.push((await pdfPage.getTextContent()).items.map((item) => 'str' in item ? item.str : '').join(' '));
              for (const annotation of await pdfPage.getAnnotations()) {
                if (annotation.subtype === 'Link' && annotation.url) linkTargets.push(annotation.url);
              }
            }
            text = normalize(pages.join(' '));
            expect(linkTargets).toContain(`mailto:${data.profile.email}`);
            const profileLinks: string[] = [];
            for (const link of data.profile.links) {
              const destination = new URL(link.url);
              if (link.includeInDocuments === false) {
                expect(linkTargets).not.toContain(destination.href);
              } else {
                expect(linkTargets).toContain(destination.href);
                profileLinks.push(`${destination.host.replace(/^www\./, '')}${destination.pathname}`.replace(/\/$/, '') + destination.search + destination.hash);
              }
            }
            for (const credential of data.certifications) {
              if (!credential.credentialUrl) continue;
              const destination = new URL(credential.credentialUrl).href;
              if (selectedCertifications.includes(credential)) expect(linkTargets).toContain(destination);
              else expect(linkTargets).not.toContain(destination);
            }
            const orderedText = [
              data.profile.name,
              documentTitle,
              data.profile.email,
              ...profileLinks,
              ...(enabled('experience') && data.experience.length ? ['Professional Experience', ...data.experience.flatMap((job) => [
                job.company,
                ...job.roles.map((role) => `${role.title} ${dateLabel(role.start)} - ${dateLabel(role.end)}`),
              ])] : []),
            ];
            let cursor = 0;
            for (const item of orderedText) {
              const next = text.indexOf(normalize(item), cursor);
              expect(next, `Missing or out of reading order in ${filename}.pdf: ${item}`).toBeGreaterThanOrEqual(cursor);
              cursor = next + normalize(item).length;
            }
          } finally { await task.destroy(); }
        } else {
          const zip = await JSZip.loadAsync(bytes);
          const xml = await zip.file('word/document.xml')!.async('text');
          text = normalize(await page.evaluate((xml) => {
            const document = new DOMParser().parseFromString(xml, 'application/xml');
            return [...document.getElementsByTagNameNS('*', 'p')].map((paragraph) => [...paragraph.getElementsByTagNameNS('*', 't')].map((run) => run.textContent).join('')).join(' ');
          }, xml));
          const relationships = await zip.file('word/_rels/document.xml.rels')!.async('text');
          for (const credential of data.certifications) {
            if (!credential.credentialUrl) continue;
            const destination = credential.credentialUrl.replaceAll('&', '&amp;');
            if (selectedCertifications.includes(credential)) expect(relationships).toContain(destination);
            else expect(relationships).not.toContain(destination);
          }
          for (const link of data.profile.links) {
            if (link.includeInDocuments === false) expect(text).not.toContain(link.url);
            else expect(text).toContain(link.url);
          }
        }
        expect(text).toContain(normalize(`${data.profile.name} ${documentTitle} ${data.profile.email}`));
        if (documentSummary) expect(text).toContain(normalize(documentSummary));
        else expect(text).not.toContain(normalize(data.profile.summary));
        if (!selectedCertifications.length) expect(text).not.toContain('Certifications');
        expect(text.includes('SAMPLE RESUME')).toBe(data.sample);
        for (const heading of headings) expect(text).toContain(heading);
        for (let index = 1; index < headings.length; index++) expect(text.indexOf(headings[index - 1]!)).toBeLessThan(text.indexOf(headings[index]!));
        for (const job of data.experience) {
          if (enabled('experience')) {
            expect(text).toContain(normalize(job.company));
            for (const role of job.roles) expect(text).toContain(normalize(role.title));
          } else expect(text).not.toContain(normalize(job.company));
          for (const role of job.roles) for (const highlight of role.highlights ?? []) {
            const selected = enabled('experience') && profile.highlightIds.includes(highlight.id);
            if (selected) expect(text).toContain(normalize(highlight.text));
            else expect(text).not.toContain(normalize(highlight.text));
          }
        }
        for (const work of data.work) {
          if (enabled('selected') && profile.workIds.includes(work.id)) expect(text).toContain(normalize(work.title));
          else expect(text).not.toContain(normalize(work.title));
        }
        for (const credential of data.certifications) {
          if (selectedCertifications.includes(credential)) {
            expect(text).toContain(normalize(credential.name));
            expect(text).toContain(normalize(credential.issuer));
          } else expect(text).not.toContain(normalize(credential.name));
        }
        for (const education of data.education) {
          if (enabled('education')) {
            expect(text).toContain(normalize(education.institution));
            if (education.honors) expect(text).toContain(normalize(education.honors));
            for (const highlight of education.highlights ?? []) expect(text).toContain(normalize(highlight));
          } else expect(text).not.toContain(normalize(education.institution));
        }
      }
    }
  } finally { await server.close(); }
});
