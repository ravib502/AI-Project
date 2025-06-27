import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'stripHtml',
  standalone: true
})
export class StripHtmlPipe implements PipeTransform {
  transform(value: string): string {
    if (!value) return '';
    // Remove <style>...</style> and <script>...</script> blocks
    value = value.replace(/<style[\s\S]*?<\/style>/gi, '');
    value = value.replace(/<script[\s\S]*?<\/script>/gi, '');
    // Remove all other HTML tags
    return value.replace(/<[^>]+>/g, '');
  }
}
