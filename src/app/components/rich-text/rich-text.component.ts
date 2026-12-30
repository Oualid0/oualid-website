import { Component, computed, input } from '@angular/core';

/** Splits "a **b** c" into its plain and its emphasized parts. */
export function splitEmphasis(text: string): { text: string; strong: boolean }[] {
  return text
    .split('**')
    .map((part, index) => ({ text: part, strong: index % 2 === 1 }))
    .filter((part) => part.text !== '');
}

/** Text from the string files in which `**words**` are shown bold. */
@Component({
  selector: 'app-rich-text',
  template: `@for (part of parts(); track $index) {@if (part.strong) {<strong class="font-bold text-on-surface">{{part.text}}</strong>} @else {{{part.text}}}}`,
})
export class RichTextComponent {
  readonly text = input.required<string>();
  readonly parts = computed(() => splitEmphasis(this.text()));
}
