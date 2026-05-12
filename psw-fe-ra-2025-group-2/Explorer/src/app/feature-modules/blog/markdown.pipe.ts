import { Component, Input, OnInit } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { marked } from 'marked';
import * as DOMPurify from 'dompurify';

@Component({
  selector: 'app-blog-item',
  templateUrl: './blog-item.component.html'
})
export class BlogItemComponent implements OnInit {
  @Input() markdown: string = '';
  htmlContent!: SafeHtml;

  constructor(private sanitizer: DomSanitizer) {}

  ngOnInit(): void {
    this.renderMarkdown();
  }

  private async renderMarkdown() {
    const html = await marked.parse(this.markdown);
    const clean = DOMPurify.sanitize(html);
    this.htmlContent = this.sanitizer.bypassSecurityTrustHtml(clean);
  }
}
