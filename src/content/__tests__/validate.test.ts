import courseBundle from '../course.json';
import { ContentValidationError, assertValidContent, collectContentIssues } from '../validate';

/** A deep clone, so each test can corrupt its own copy. */
function bundleCopy(): Record<string, unknown> {
  return JSON.parse(JSON.stringify(courseBundle));
}

describe('the shipped bundle', () => {
  it('passes validation', () => {
    expect(collectContentIssues(courseBundle)).toEqual([]);
  });

  it('does not throw', () => {
    expect(() => assertValidContent(courseBundle)).not.toThrow();
  });
});

describe('structural failures', () => {
  it('rejects a non-object', () => {
    expect(collectContentIssues(null)).toContain('bundle is not an object');
    expect(collectContentIssues('nope')).toContain('bundle is not an object');
  });

  it('rejects a bundle with no course', () => {
    expect(collectContentIssues({ schemaVersion: 1 })).toContain('course is missing');
  });

  it('rejects an empty unit list', () => {
    const bundle = bundleCopy();
    (bundle.course as { units: unknown[] }).units = [];
    expect(collectContentIssues(bundle)).toContain('course.units is missing or empty');
  });
});

describe('id integrity', () => {
  it('catches a duplicate lesson id', () => {
    const bundle = bundleCopy();
    const units = (bundle.course as { units: { lessons: { id: string }[] }[] }).units;
    const firstLessonId = units[0]!.lessons[0]!.id;
    // Point a second lesson at the first one's id.
    units[0]!.lessons.push({ ...units[0]!.lessons[0]!, id: firstLessonId });

    expect(collectContentIssues(bundle).join('\n')).toContain('duplicate lesson id');
  });

  it('catches a lesson filed under the wrong unit', () => {
    // This one silently misfiles a learner's progress, since lesson_progress
    // stores the unit id the lesson claims.
    const bundle = bundleCopy();
    const units = (bundle.course as { units: { lessons: { unitId: string }[] }[] }).units;
    units[0]!.lessons[0]!.unitId = 'ch99';

    expect(collectContentIssues(bundle).join('\n')).toContain('claims unit ch99');
  });

  it('catches a malformed id', () => {
    const bundle = bundleCopy();
    const units = (bundle.course as { units: { id: string }[] }).units;
    units[0]!.id = 'has spaces and $ymbols';

    expect(collectContentIssues(bundle).join('\n')).toContain('malformed id');
  });
});

describe('language coverage', () => {
  it('catches an example missing one of the four languages', () => {
    // The comparative exercises assume all four are present; a missing one
    // becomes an undefined sentence at generation time.
    const bundle = bundleCopy();
    const units = (
      bundle.course as {
        units: { lessons: { topics: { examples: { sentences: Record<string, unknown> }[] }[] }[] }[];
      }
    ).units;
    delete units[0]!.lessons[0]!.topics[0]!.examples[0]!.sentences.fr;

    expect(collectContentIssues(bundle).join('\n')).toContain('missing fr text');
  });

  it('catches an empty sentence', () => {
    const bundle = bundleCopy();
    const units = (
      bundle.course as {
        units: {
          lessons: { topics: { examples: { sentences: Record<string, { text: string }> }[] }[] }[];
        }[];
      }
    ).units;
    units[0]!.lessons[0]!.topics[0]!.examples[0]!.sentences.es!.text = '   ';

    expect(collectContentIssues(bundle).join('\n')).toContain('missing es text');
  });

  it('catches an unknown language code in the course header', () => {
    const bundle = bundleCopy();
    (bundle.course as { languages: { code: string }[] }).languages.push({ code: 'xx' });

    expect(collectContentIssues(bundle).join('\n')).toContain('unknown language code');
  });
});

describe('assertValidContent', () => {
  it('throws a ContentValidationError listing the problems', () => {
    expect(() => assertValidContent({ schemaVersion: 1 })).toThrow(ContentValidationError);

    try {
      assertValidContent({ schemaVersion: 1 });
    } catch (error) {
      expect((error as ContentValidationError).issues.length).toBeGreaterThan(0);
      expect((error as Error).message).toContain('failed validation');
    }
  });

  it('caps how many issues it collects', () => {
    // A wholly malformed file shouldn't produce a thousand-line error.
    const bundle = bundleCopy();
    const units = (bundle.course as { units: { id: string }[] }).units;
    for (const unit of units) unit.id = 'bad id';

    expect(collectContentIssues(bundle).length).toBeLessThanOrEqual(20);
  });
});
