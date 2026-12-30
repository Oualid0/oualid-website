import { signal } from '@angular/core';

import { timelineItems } from './timeline-items';
import itemsEn from '../../assets/strings/en/timeline-items.json';
import itemsDe from '../../assets/strings/de/timeline-items.json';

describe('timelineItems', () => {
  const ALL_TYPES = signal(['SideProject', 'CustomerProject', 'Certificate', 'Apprenticeship'] as const);

  it('returns the EN entries newest first with the ongoing entry leading', () => {
    const items = timelineItems(signal('EN'), ALL_TYPES)();
    expect(items.map((item) => item.name)).toEqual([
      'Finance platform – full stack',
      'Claude Mods',
      'Personal website',
      'AWS Certified: Cloud Practitioner',
      'Automotive platform – full stack',
      'Apprenticeship at Randstad Digital',
    ]);
  });

  it('lists the non-ongoing entries by start date, newest first', () => {
    const items = timelineItems(signal('EN'), ALL_TYPES)();
    expect(items[0].ongoing).toBeTrue();
    const dates = items.slice(1).map((item) => item.dateStart);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it('filters by the given types', () => {
    const customers = timelineItems(signal('EN'), signal(['CustomerProject'] as const))();
    expect(customers.map((item) => item.type)).toEqual(['CustomerProject', 'CustomerProject']);

    const education = timelineItems(signal('EN'), signal(['Certificate', 'Apprenticeship'] as const))();
    expect(education.map((item) => item.name)).toEqual([
      'AWS Certified: Cloud Practitioner',
      'Apprenticeship at Randstad Digital',
    ]);

    const projects = timelineItems(signal('EN'), signal(['SideProject'] as const))();
    expect(projects.map((item) => item.name)).toEqual(['Claude Mods', 'Personal website']);
  });

  it('switches to the DE entries with the language', () => {
    const language = signal('EN');
    const items = timelineItems(language, ALL_TYPES);
    expect(items().length).toBe(itemsEn.length);

    language.set('DE');
    expect(items().length).toBe(itemsDe.length);
    expect(items()[0].name).toBe(itemsDe.find((item) => item.ongoing)!.name);
  });

  it('does not mutate the JSON source', () => {
    const before = structuredClone(itemsEn);
    timelineItems(signal('EN'), ALL_TYPES)();
    expect(itemsEn).toEqual(before);
  });
});
