import { computed, Signal } from '@angular/core';
import { TimelineItemType, TimelineObject } from '../models/object/timeline-object';

import itemsEn from '../../assets/strings/en/timeline-items.json';
import itemsDe from '../../assets/strings/de/timeline-items.json';

// The JSON types `type` as plain string: cast once, here.
const ITEMS_EN = itemsEn as TimelineObject[];
const ITEMS_DE = itemsDe as TimelineObject[];

/**
 * Timeline entries of the current language, filtered by type: newest first,
 * ongoing entries leading. The filter copies the list, the JSON stays untouched.
 */
export function timelineItems(
  language: Signal<string>,
  types: Signal<readonly TimelineItemType[]>
): Signal<TimelineObject[]> {
  return computed(() => {
    const items = language() === 'EN' ? ITEMS_EN : ITEMS_DE;
    return items
      .filter((item) => types().includes(item.type))
      .sort((a, b) => Number(b.ongoing) - Number(a.ongoing) || b.dateStart.localeCompare(a.dateStart));
  });
}
