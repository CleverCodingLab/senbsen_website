import DOMPurify from 'dompurify';
import { cn } from '@/lib/utils';
import { isRichTextHtml, plainTextToHtml } from '@/lib/richText';

const SANITIZE_OPTIONS: DOMPurify.Config = {
  ALLOWED_TAGS: [
    'p',
    'br',
    'strong',
    'b',
    'em',
    'i',
    'u',
    'ul',
    'ol',
    'li',
    'h2',
    'h3',
    'blockquote',
    'a',
    'span',
  ],
  ALLOWED_ATTR: ['href', 'target', 'rel', 'class', 'style'],
};

type RichTextContentProps = {
  content: string;
  className?: string;
  /** Tighter paragraph rhythm for admin; product page uses looser spacing */
  variant?: 'default' | 'product';
};

export function RichTextContent({
  content,
  className,
  variant = 'default',
}: RichTextContentProps) {
  if (!content?.trim()) return null;

  const html = isRichTextHtml(content) ? content : plainTextToHtml(content);
  const sanitized = DOMPurify.sanitize(html, SANITIZE_OPTIONS);

  return (
    <div
      className={cn(
        variant === 'product'
          ? 'rich-text-editor-body text-foreground text-base leading-relaxed [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_ul]:space-y-1 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-4 [&_ol]:space-y-1 [&_li]:list-item [&_li>p]:my-0 [&_a]:text-accent [&_a]:underline [&_a]:underline-offset-4 [&_a]:cursor-pointer hover:[&_a]:text-accent/80 [&_a]:transition-colors'
          : cn(
              'prose prose-sm md:prose-base max-w-none',
              'text-muted-foreground leading-relaxed',
              'prose-headings:font-display prose-headings:text-foreground prose-headings:font-semibold',
              'prose-strong:text-foreground prose-strong:font-semibold',
              'prose-a:text-accent prose-a:underline hover:prose-a:text-accent/80 hover:cursor-pointer transition-colors',
              '[&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:list-item',
              'prose-ul:my-3 prose-ol:my-3 prose-li:my-1 prose-p:my-3 first:prose-p:mt-0 last:prose-p:mb-0'
            ),
        className
      )}
      dangerouslySetInnerHTML={{ __html: sanitized }}
    />
  );
}
