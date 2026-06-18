import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { Underline } from '@tiptap/extension-underline';
import { TextAlign } from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import Link from '@tiptap/extension-link';
import { Extension } from '@tiptap/core';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Link as LinkIcon,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Palette,
  Undo2,
  Redo2,
  RemoveFormatting,
} from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { isRichTextHtml } from '@/lib/richText';

function getScrollParent(node: HTMLElement | null): HTMLElement | null {
  if (node == null) {
    return null;
  }

  if (node.scrollHeight > node.clientHeight) {
    const overflowY = window.getComputedStyle(node).overflowY;
    if (overflowY === 'auto' || overflowY === 'scroll') {
      return node;
    }
  }

  return getScrollParent(node.parentElement);
}

const FontSize = Extension.create({
  name: 'fontSize',
  addGlobalAttributes() {
    return [
      {
        types: ['textStyle'],
        attributes: {
          fontSize: {
            default: null,
            parseHTML: element => element.style.fontSize,
            renderHTML: attributes => {
              if (!attributes.fontSize) {
                return {};
              }
              return {
                style: `font-size: ${attributes.fontSize}`,
              };
            },
          },
        },
      },
    ];
  },
});

const highlightState = {
  active: false,
};

const SelectionHighlight = Extension.create({
  name: 'selectionHighlight',
  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: new PluginKey('selectionHighlight'),
        props: {
          decorations(state) {
            if (!highlightState.active) {
              return DecorationSet.empty;
            }
            const { from, to } = state.selection;
            if (from === to) {
              return DecorationSet.empty;
            }
            const deco = Decoration.inline(from, to, {
              style: 'background-color: rgba(59, 130, 246, 0.25); border-bottom: 2.5px dashed rgba(59, 130, 246, 0.6);',
              class: 'temp-selection-highlight',
            });
            return DecorationSet.create(state.doc, [deco]);
          },
        },
      }),
    ];
  },
});

type RichTextEditorProps = {
  id?: string;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  className?: string;
};

function ToolbarButton({
  onClick,
  active,
  title,
  children,
  disabled,
}: {
  onClick: () => void;
  active?: boolean;
  title: string;
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={cn(
        'h-8 w-8 shrink-0 text-foreground transition-colors',
        'hover:bg-accent hover:text-white',
        active && 'bg-accent text-white hover:bg-accent hover:text-white',
        disabled && 'opacity-40 pointer-events-none'
      )}
      onClick={onClick}
      title={title}
      disabled={disabled}
    >
      {children}
    </Button>
  );
}

export function RichTextEditor({
  id,
  value,
  onChange,
  placeholder = 'Write product description…',
  className,
}: RichTextEditorProps) {
  const colorInputRef = useRef<HTMLInputElement>(null);
  const [fontSizeInput, setFontSizeInput] = useState('16');
  const [isSticky, setIsSticky] = useState(false);
  const [stickyTop, setStickyTop] = useState(0);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const scrollParent = getScrollParent(sentinel) || document.documentElement;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const sticky = !entry.isIntersecting;
        setIsSticky(sticky);
        if (sticky) {
          let offset = 0;
          if (scrollParent && scrollParent !== document.documentElement) {
            const style = window.getComputedStyle(scrollParent);
            const paddingTop = parseFloat(style.paddingTop) || 0;
            offset = -paddingTop;
          } else {
            // Check for sticky mobile header (height 57px) in the layout
            const mobileHeader = document.querySelector('.lg\\:hidden.sticky.top-0');
            if (mobileHeader && window.getComputedStyle(mobileHeader).display !== 'none') {
              offset = mobileHeader.getBoundingClientRect().height || 57;
            }
          }
          setStickyTop(offset);
        } else {
          setStickyTop(0);
        }
      },
      {
        root: scrollParent === document.documentElement ? null : scrollParent,
        threshold: [0],
        rootMargin: '0px 0px 0px 0px',
      }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Placeholder.configure({ placeholder }),
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      TextStyle,
      Color,
      FontSize,
      SelectionHighlight,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-accent underline cursor-pointer hover:text-accent/80 transition-colors',
        },
      }),
    ],
    content: value || '',
    editorProps: {
      attributes: {
        id: id ?? undefined,
        class:
          'rich-text-editor-body min-h-[160px] px-3 py-3 focus:outline-none max-w-none text-foreground text-base leading-relaxed [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_ul]:space-y-1 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-4 [&_ol]:space-y-1 [&_li]:list-item [&_li>p]:my-0 [&_a]:text-accent [&_a]:underline [&_a]:underline-offset-4 [&_a]:cursor-pointer hover:[&_a]:text-accent/80 [&_a]:transition-colors',
      },
    },
    onUpdate: ({ editor: ed }) => {
      const html = ed.isEmpty ? '' : ed.getHTML();
      onChange(html);
    },
  });

  const adjustFontSize = (delta: number) => {
    if (!editor) return;
    const currentSizeStr = editor.getAttributes('textStyle').fontSize || '16px';
    const currentSize = parseInt(currentSizeStr, 10) || 16;
    const newSize = Math.max(12, Math.min(48, currentSize + delta));
    editor.chain().focus().setMark('textStyle', { fontSize: `${newSize}px` }).run();
    setFontSizeInput(String(newSize));
  };

  const [isLinkPopoverOpen, setIsLinkPopoverOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkText, setLinkText] = useState('');

  const handlePopoverOpenChange = (open: boolean) => {
    setIsLinkPopoverOpen(open);
    if (!editor) return;
    if (open) {
      const currentUrl = editor.getAttributes('link').href || '';
      const { from, to } = editor.state.selection;
      const currentSelectedText = editor.state.doc.textBetween(from, to, ' ');
      setLinkUrl(currentUrl);
      setLinkText(currentSelectedText);

      highlightState.active = true;
      editor.view.dispatch(editor.state.tr);
    } else {
      highlightState.active = false;
      editor.view.dispatch(editor.state.tr);
    }
  };

  const applyLink = () => {
    if (!editor) return;

    if (!linkUrl.trim()) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      setIsLinkPopoverOpen(false);
      return;
    }

    let formattedUrl = linkUrl.trim();
    if (
      !formattedUrl.startsWith('http://') &&
      !formattedUrl.startsWith('https://') &&
      !formattedUrl.startsWith('/') &&
      !formattedUrl.startsWith('#') &&
      !formattedUrl.startsWith('mailto:') &&
      !formattedUrl.startsWith('tel:')
    ) {
      formattedUrl = `https://${formattedUrl}`;
    }

    const { from, to } = editor.state.selection;
    const currentSelectedText = editor.state.doc.textBetween(from, to, ' ');

    if (from === to) {
      const textToInsert = linkText.trim() || formattedUrl;
      editor
        .chain()
        .focus()
        .insertContent(`<a href="${formattedUrl}">${textToInsert}</a>`)
        .run();
    } else {
      if (!linkText.trim() || linkText.trim() === currentSelectedText) {
        editor
          .chain()
          .focus()
          .extendMarkRange('link')
          .setLink({ href: formattedUrl })
          .run();
      } else {
        editor
          .chain()
          .focus()
          .extendMarkRange('link')
          .insertContent(`<a href="${formattedUrl}">${linkText.trim()}</a>`)
          .run();
      }
    }

    setIsLinkPopoverOpen(false);
  };

  const removeLink = () => {
    if (!editor) return;
    editor.chain().focus().extendMarkRange('link').unsetLink().run();
    setIsLinkPopoverOpen(false);
  };

  useEffect(() => {
    if (!editor) return;
    const updateHandler = () => {
      const currentSizeStr = editor.getAttributes('textStyle').fontSize || '16px';
      const size = parseInt(currentSizeStr, 10) || 16;
      setFontSizeInput(String(size));
    };
    editor.on('selectionUpdate', updateHandler);
    editor.on('transaction', updateHandler);
    return () => {
      editor.off('selectionUpdate', updateHandler);
      editor.off('transaction', updateHandler);
    };
  }, [editor]);

  useEffect(() => {
    if (!editor) return;
    const current = editor.isEmpty ? '' : editor.getHTML();
    const incoming = value || '';
    if (current === incoming) return;

    if (!incoming) {
      editor.commands.clearContent(true);
      return;
    }

    const setOpts = { emitUpdate: false as const };

    if (!isRichTextHtml(incoming) && editor.isEmpty) {
      editor.commands.setContent(`<p>${incoming.replace(/\n/g, '<br>')}</p>`, setOpts);
      return;
    }

    editor.commands.setContent(incoming, setOpts);
  }, [editor, value]);

  if (!editor) return null;

  return (
    <div
      className={cn(
        'rounded-md border bg-background ring-offset-background transition-all duration-300',
        isSticky
          ? 'border-primary/50 shadow-lg ring-2 ring-primary/10'
          : 'border-input focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2',
        className
      )}
    >
      <div ref={sentinelRef} className="h-0 w-0 pointer-events-none" />
      <div
        className={cn(
          'sticky z-10 flex flex-wrap items-center gap-0.5 border-b border-border bg-background px-1 py-1 transition-all duration-300',
          isSticky && 'shadow-sm border-b-primary/30'
        )}
        style={{ top: `${stickyTop}px` }}
      >
        {/* Font size adjustments */}
        <ToolbarButton
          onClick={() => adjustFontSize(-2)}
          title="Decrease font size"
        >
          <span className="text-xs font-bold">A-</span>
        </ToolbarButton>
        <div className="flex items-center gap-0.5 px-1">
          <input
            type="number"
            min={10}
            max={72}
            value={fontSizeInput}
            onChange={(e) => {
              const valStr = e.target.value;
              setFontSizeInput(valStr);
              const val = parseInt(valStr, 10);
              if (!isNaN(val) && val >= 10 && val <= 72) {
                editor.chain().setMark('textStyle', { fontSize: `${val}px` }).run();
              }
            }}
            onFocus={() => {
              highlightState.active = true;
              editor.view.dispatch(editor.state.tr);
            }}
            onBlur={() => {
              highlightState.active = false;
              editor.view.dispatch(editor.state.tr);
              const currentSizeStr = editor.getAttributes('textStyle').fontSize || '16px';
              const size = parseInt(currentSizeStr, 10) || 16;
              setFontSizeInput(String(size));
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                editor.commands.focus();
              }
            }}
            className="w-10 h-7 text-center bg-transparent border border-input rounded text-xs focus:outline-none focus:ring-1 focus:ring-ring font-medium [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            title="Font Size (px)"
          />
          <span className="text-[10px] text-muted-foreground select-none">px</span>
        </div>
        <ToolbarButton
          onClick={() => adjustFontSize(2)}
          title="Increase font size"
        >
          <span className="text-xs font-bold">A+</span>
        </ToolbarButton>
        <div className="mx-1 h-5 w-px bg-border" />

        {/* Basic formatting */}
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          active={editor.isActive('bold')}
          title="Bold"
        >
          <Bold className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          active={editor.isActive('italic')}
          title="Italic"
        >
          <Italic className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          active={editor.isActive('underline')}
          title="Underline"
        >
          <UnderlineIcon className="h-4 w-4" />
        </ToolbarButton>

        <Popover open={isLinkPopoverOpen} onOpenChange={handlePopoverOpenChange}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn(
                'h-8 w-8 shrink-0 text-foreground transition-colors',
                'hover:bg-accent hover:text-white',
                editor.isActive('link') && 'bg-accent text-white hover:bg-accent hover:text-white'
              )}
              title="Insert link"
            >
              <LinkIcon className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent 
            className="w-80 p-4" 
            align="start"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                e.stopPropagation();
                applyLink();
              }
            }}
          >
            <div className="space-y-3">
              <h4 className="font-semibold text-sm leading-none">Insert Link</h4>
              <div className="space-y-2">
                <div className="grid gap-1">
                  <span className="text-[11px] font-medium text-muted-foreground">Link Text (Anchor)</span>
                  <Input
                    placeholder="Anchor text"
                    value={linkText}
                    onChange={(e) => setLinkText(e.target.value)}
                    className="h-8 text-xs"
                    onFocus={() => {
                      highlightState.active = true;
                      editor.view.dispatch(editor.state.tr);
                    }}
                  />
                </div>
                <div className="grid gap-1">
                  <span className="text-[11px] font-medium text-muted-foreground">URL</span>
                  <Input
                    placeholder="https://example.com"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    className="h-8 text-xs"
                    onFocus={() => {
                      highlightState.active = true;
                      editor.view.dispatch(editor.state.tr);
                    }}
                    autoFocus
                  />
                </div>
              </div>
              <div className="flex items-center justify-between pt-1">
                {editor.isActive('link') ? (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={removeLink}
                    className="h-7 px-2 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive shrink-0"
                  >
                    Remove
                  </Button>
                ) : (
                  <div />
                )}
                <div className="flex gap-1.5 justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setIsLinkPopoverOpen(false)}
                    className="h-7 px-2 text-xs"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    onClick={applyLink}
                    className="h-7 px-2 text-xs bg-accent hover:bg-accent/90 text-white"
                  >
                    Apply
                  </Button>
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>
        <div className="mx-1 h-5 w-px bg-border" />

        {/* Alignments */}
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
          active={editor.isActive({ textAlign: 'left' })}
          title="Align Left"
        >
          <AlignLeft className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
          active={editor.isActive({ textAlign: 'center' })}
          title="Align Center"
        >
          <AlignCenter className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
          active={editor.isActive({ textAlign: 'right' })}
          title="Align Right"
        >
          <AlignRight className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign('justify').run()}
          active={editor.isActive({ textAlign: 'justify' })}
          title="Justify"
        >
          <AlignJustify className="h-4 w-4" />
        </ToolbarButton>
        <div className="mx-1 h-5 w-px bg-border" />

        {/* Lists */}
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          active={editor.isActive('bulletList')}
          title="Bullet list"
        >
          <List className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          active={editor.isActive('orderedList')}
          title="Numbered list"
        >
          <ListOrdered className="h-4 w-4" />
        </ToolbarButton>
        <div className="mx-1 h-5 w-px bg-border" />

        {/* Color Picker */}
        <ToolbarButton
          onClick={() => colorInputRef.current?.click()}
          title="Text Color"
        >
          <Palette className="h-4 w-4" />
          <input
            ref={colorInputRef}
            type="color"
            value={editor.getAttributes('textStyle').color || '#000000'}
            onChange={(e) => editor.chain().focus().setColor(e.target.value).run()}
            className="sr-only"
          />
        </ToolbarButton>
        <div className="mx-1 h-5 w-px bg-border" />

        {/* History / Clear */}
        <ToolbarButton
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          title="Undo"
        >
          <Undo2 className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          title="Redo"
        >
          <Redo2 className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()}
          title="Clear formatting"
        >
          <RemoveFormatting className="h-4 w-4" />
        </ToolbarButton>
      </div>
      <EditorContent editor={editor} />
      <style dangerouslySetInnerHTML={{ __html: `
        .temp-selection-highlight {
          background-color: rgba(59, 130, 246, 0.3) !important;
          border-bottom: 2.5px dashed rgba(59, 130, 246, 0.6) !important;
          color: inherit !important;
        }
      `}} />
    </div>
  );
}
