import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  effect,
  inject,
  signal,
  viewChildren,
} from '@angular/core';
import { SettingsStore } from '../../service/settings.store';
import { localizedText } from '../../service/localized-text';

import textEn from '../../../assets/strings/en/toolbar.json';
import textDe from '../../../assets/strings/de/toolbar.json';

export const SECTION_IDS = ['experience', 'projects', 'technologies', 'contact'] as const;
export type SectionId = (typeof SECTION_IDS)[number];

// A section is active once its top edge is this close to the viewport top (just below the toolbar).
const ACTIVE_LINE_PX = 120;
const BOTTOM_TOLERANCE_PX = 4;
const MOVE_TOLERANCE_PX = 4;
/** A jump is over when no scroll event came for this long. */
const SETTLE_MS = 200;

/**
 * Picks the active section from the top edges of the sections (viewport relative, px).
 * The last section above the line wins; at the bottom of the page, contact wins.
 */
export function activeSection(tops: Record<SectionId, number>, atBottom: boolean): SectionId | null {
  if (atBottom) {
    return 'contact';
  }
  let active: SectionId | null = null;
  for (const id of SECTION_IDS) {
    if (tops[id] <= ACTIVE_LINE_PX) {
      active = id;
    }
  }
  return active;
}

@Component({
    selector: 'app-toolbar',
    templateUrl: './toolbar.component.html',
})
export class ToolbarComponent {
  private settingsStore = inject(SettingsStore);
  private injector = inject(Injector);
  private destroyRef = inject(DestroyRef);
  private linkRefs = viewChildren<ElementRef<HTMLAnchorElement>>('sectionLink');

  sectionIds = SECTION_IDS;
  languages = ['DE', 'EN'];
  language = this.settingsStore.language;
  text = localizedText(this.settingsStore.language, textEn, textDe);

  active = signal<SectionId | null>(null);
  // Set by a jump to a section; kept until the page scrolls away from where the jump ended.
  pinned = signal<SectionId | null>(null);
  highlight = signal({ left: 0, width: 0 });

  // Where the page came to rest after a jump; null while it still scrolls.
  private restY: number | null = null;
  private settleTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    // Link labels change width with the language, so measure after they are rendered.
    effect(() => {
      this.language();
      afterNextRender(() => this.measure(), { injector: this.injector });
    });
    afterNextRender(() => {
      this.followHash();
      this.onScroll();
    });
    document.fonts.ready.then(() => this.measure());

    this.listen('scroll', () => this.onScroll(), { passive: true });
    this.listen('resize', () => this.measure());
    // Back, forward and edited addresses jump like a click does.
    this.listen('hashchange', () => this.followHash());
    // The user interrupts a running jump.
    this.listen('wheel', () => this.releasePin(), { passive: true });
    this.listen('touchmove', () => this.releasePin(), { passive: true });
    this.destroyRef.onDestroy(() => clearTimeout(this.settleTimer));
  }

  toggleLanguage() {
    this.settingsStore.toggleLanguage();
  }

  /** A click that opens the link elsewhere (new tab or window) does not move this page. */
  onLinkClick(event: MouseEvent, id: SectionId | null) {
    if (event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    this.pin(id);
  }

  private pin(id: SectionId | null) {
    this.pinned.set(id);
    this.setActive(id);
    this.restY = null;
    this.settleSoon();
  }

  private followHash() {
    const id = SECTION_IDS.find((section) => location.hash === `#${section}`);
    if (id) {
      this.pin(id);
    } else {
      this.releasePin();
    }
  }

  private settleSoon() {
    clearTimeout(this.settleTimer);
    this.settleTimer = setTimeout(() => (this.restY = window.scrollY), SETTLE_MS);
  }

  private listen<K extends keyof WindowEventMap>(
    type: K,
    handler: (event: WindowEventMap[K]) => void,
    options?: AddEventListenerOptions
  ) {
    window.addEventListener(type, handler, options);
    this.destroyRef.onDestroy(() => window.removeEventListener(type, handler, options));
  }

  private onScroll() {
    if (this.pinned() === null) {
      this.setActive(this.sectionInView());
    } else if (this.restY === null) {
      this.settleSoon();
    } else if (Math.abs(window.scrollY - this.restY) > MOVE_TOLERANCE_PX) {
      this.releasePin();
    }
  }

  private releasePin() {
    if (this.pinned() !== null) {
      this.pinned.set(null);
      this.setActive(this.sectionInView());
    }
  }

  private sectionInView(): SectionId | null {
    const tops = {} as Record<SectionId, number>;
    for (const id of SECTION_IDS) {
      tops[id] = document.getElementById(id)?.getBoundingClientRect().top ?? Infinity;
    }
    const atBottom =
      window.scrollY > 0 &&
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - BOTTOM_TOLERANCE_PX;
    return activeSection(tops, atBottom);
  }

  private setActive(id: SectionId | null) {
    if (id !== this.active()) {
      this.active.set(id);
      this.measure();
    }
  }

  // Moves the highlight behind the active link; it keeps its place while hidden.
  private measure() {
    const id = this.active();
    if (!id) {
      return;
    }
    const link = this.linkRefs().find((ref) => ref.nativeElement.getAttribute('href') === `#${id}`);
    if (link) {
      this.highlight.set({ left: link.nativeElement.offsetLeft, width: link.nativeElement.offsetWidth });
    }
  }
}
