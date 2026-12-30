import { TestBed } from '@angular/core/testing';

import { RichTextComponent, splitEmphasis } from './rich-text.component';

describe('RichTextComponent', () => {
  function render(text: string): HTMLElement {
    const fixture = TestBed.createComponent(RichTextComponent);
    fixture.componentRef.setInput('text', text);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  it('shows marked words bold and keeps the spacing around them', () => {
    const element = render('Mit **Java**, **Spring Boot** und mehr.');
    expect(element.textContent).toBe('Mit Java, Spring Boot und mehr.');
    expect(Array.from(element.querySelectorAll('strong')).map((strong) => strong.textContent)).toEqual(['Java', 'Spring Boot']);
  });

  it('leaves text without marks alone and does not interpret HTML', () => {
    const element = render('a <b>b</b>');
    expect(element.textContent).toBe('a <b>b</b>');
    expect(element.querySelector('strong, b')).toBeNull();
  });

  it('drops empty parts', () => {
    expect(splitEmphasis('**a**')).toEqual([{ text: 'a', strong: true }]);
  });
});
