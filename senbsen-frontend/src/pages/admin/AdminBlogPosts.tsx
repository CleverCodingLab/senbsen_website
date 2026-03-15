import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, MoreHorizontal, Edit, Trash2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { format } from 'date-fns/format';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import ConfirmDialog from '@/components/ui/confirm-dialog';
import { ADMIN_API_URL } from '@/lib/config';

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  section: string;
  category: string;
  author: string;
  readTime: string;
  dateLabel: string;
  imageUrl: string | null;
  images: string[];
  content: string[];
  isFeatured: boolean;
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
}

const emptyPost: Partial<BlogPost> = {
  title: '',
  slug: '',
  excerpt: '',
  section: 'company',
  category: 'Company News',
  author: 'Senbsen Team',
  readTime: '6 min read',
  dateLabel: '',
  imageUrl: '',
  images: [],
  content: [],
  isFeatured: false,
  isActive: true,
  displayOrder: 0,
};

export default function AdminBlogPosts() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Partial<BlogPost> | null>(null);
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);
  const [contentText, setContentText] = useState('');
  const [selectedFontSize, setSelectedFontSize] = useState(18);
  const lastFontSizeRef = useRef(16);
  const [activeFormats, setActiveFormats] = useState({
    bold: false,
    italic: false,
    underline: false,
  });
  const contentEditorRef = useRef<HTMLDivElement | null>(null);
  const [mainImageFile, setMainImageFile] = useState<File | null>(null);
  const [mainImagePreview, setMainImagePreview] = useState<string | null>(null);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [galleryPreviews, setGalleryPreviews] = useState<string[]>([]);
  const [formError, setFormError] = useState('');
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const dropdownItemClass = 'hover:bg-accent hover:!text-white focus:bg-accent focus:!text-white data-[highlighted]:bg-accent data-[highlighted]:!text-white';
  const IST_TIMEZONE = 'Asia/Kolkata';
  const formatDateLabel = (value: Date) =>
    value.toLocaleDateString('en-US', {
      timeZone: IST_TIMEZONE,
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
  const formatDateInput = (value: Date) => {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: IST_TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(value);
    const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
    return `${map.year}-${map.month}-${map.day}`;
  };
  const toDateInputValue = (value?: string | null) => {
    if (!value) return '';
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return '';
    return formatDateInput(parsed);
  };
  const applyCommand = (command: string, value?: string) => {
    const selection = window.getSelection();
    const editor = contentEditorRef.current;
    if (!editor || !selection || selection.rangeCount === 0) {
      return;
    }
    const range = selection.getRangeAt(0);
    const blocks = Array.from(editor.querySelectorAll('p, div, li, blockquote')).filter((el) =>
      range.intersectsNode(el)
    );
    if (blocks.length > 1 && ['bold', 'italic', 'underline'].includes(command)) {
      const tag = command === 'bold' ? 'strong' : command === 'italic' ? 'em' : 'u';
      blocks.forEach((block) => {
        const wrapper = document.createElement(tag);
        while (block.firstChild) {
          wrapper.appendChild(block.firstChild);
        }
        block.appendChild(wrapper);
      });
      const newRange = document.createRange();
      newRange.setStartBefore(blocks[0]);
      newRange.setEndAfter(blocks[blocks.length - 1]);
      selection.removeAllRanges();
      selection.addRange(newRange);
      setContentText(contentEditorRef.current?.innerHTML ?? '');
    } else {
      editor.focus();
      document.execCommand(command, false, value);
      setContentText(contentEditorRef.current?.innerHTML ?? '');
    }
    setActiveFormats({
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
    });
  };
  const clearFormatting = () => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      applyCommand('removeFormat');
      setSelectedFontSize(16);
      lastFontSizeRef.current = 16;
      return;
    }
    const range = selection.getRangeAt(0);
    if (range.collapsed) {
      const anchor =
        (selection.anchorNode?.nodeType === Node.ELEMENT_NODE
          ? (selection.anchorNode as HTMLElement)
          : selection.anchorNode?.parentElement) || null;
      if (anchor) {
        const styled = anchor.closest('span[style*="font-size"], strong, b, em, i, u, font');
        if (styled) {
          const parent = styled.parentNode;
          if (parent) {
            while (styled.firstChild) {
              parent.insertBefore(styled.firstChild, styled);
            }
            parent.removeChild(styled);
            setContentText(contentEditorRef.current?.innerHTML ?? '');
            setActiveFormats({ bold: false, italic: false, underline: false });
            setSelectedFontSize(16);
            lastFontSizeRef.current = 16;
            return;
          }
        }
      }
      applyCommand('removeFormat');
      setSelectedFontSize(16);
      lastFontSizeRef.current = 16;
      return;
    }
    const container = document.createElement('div');
    container.appendChild(range.cloneContents());
    container.querySelectorAll('span, strong, b, em, i, u, font').forEach((el) => {
      const parent = el.parentNode;
      if (!parent) return;
      while (el.firstChild) {
        parent.insertBefore(el.firstChild, el);
      }
      parent.removeChild(el);
    });
    container.querySelectorAll<HTMLElement>('*').forEach((el) => {
      if (el.style?.fontSize) el.style.fontSize = '';
      if (el.getAttribute('style') === '') el.removeAttribute('style');
    });
    container.querySelectorAll('p').forEach((p, index) => {
      const parent = p.parentNode;
      if (!parent) return;
      const frag = document.createDocumentFragment();
      while (p.firstChild) {
        frag.appendChild(p.firstChild);
      }
      if (index > 0) {
        frag.insertBefore(document.createElement('br'), frag.firstChild);
        frag.insertBefore(document.createElement('br'), frag.firstChild);
      }
      parent.insertBefore(frag, p);
      parent.removeChild(p);
    });
    const fragment = document.createDocumentFragment();
    Array.from(container.childNodes).forEach((node) => fragment.appendChild(node));
    range.deleteContents();
    range.insertNode(fragment);
    selection.removeAllRanges();
    const newRange = document.createRange();
    newRange.setStart(range.startContainer, range.startOffset);
    newRange.collapse(true);
    selection.addRange(newRange);
    setContentText(contentEditorRef.current?.innerHTML ?? '');
    setActiveFormats({ bold: false, italic: false, underline: false });
    setSelectedFontSize(16);
    lastFontSizeRef.current = 16;
  };
  const wrapSelectionWithSpan = (style: string) => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || selection.toString().length === 0) return;
    const range = selection.getRangeAt(0);
    const span = document.createElement('span');
    span.setAttribute('style', style);
    span.appendChild(range.extractContents());
    range.insertNode(span);
    const newRange = document.createRange();
    newRange.selectNodeContents(span);
    selection.removeAllRanges();
    selection.addRange(newRange);
    setContentText(contentEditorRef.current?.innerHTML ?? '');
  };
  const getSelectionFontSize = () => {
    const selection = window.getSelection();
    const editor = contentEditorRef.current;
    if (!selection || selection.rangeCount === 0) return lastFontSizeRef.current;
    if (editor && selection.anchorNode && !editor.contains(selection.anchorNode)) {
      return lastFontSizeRef.current;
    }
    if (editor && selection.anchorNode === editor) {
      return lastFontSizeRef.current;
    }
    const node = selection.focusNode;
    if (!node) return lastFontSizeRef.current;
    const element =
      node.nodeType === Node.ELEMENT_NODE ? (node as HTMLElement) : node.parentElement;
    if (!element) return lastFontSizeRef.current;
    if (element.tagName?.toLowerCase() === 'span' && element.style?.fontSize) {
      const parsed = parseFloat(element.style.fontSize);
      if (Number.isFinite(parsed)) return parsed;
    }
    const parentSpan = element.closest('span[style*="font-size"]') as HTMLElement | null;
    if (parentSpan?.style?.fontSize) {
      const parsed = parseFloat(parentSpan.style.fontSize);
      if (Number.isFinite(parsed)) return parsed;
    }
    if (editor && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const walker = document.createTreeWalker(editor, NodeFilter.SHOW_ELEMENT, {
        acceptNode: (n) => {
          if (!(n instanceof HTMLElement)) return NodeFilter.FILTER_REJECT;
          if (n.tagName.toLowerCase() !== 'span') return NodeFilter.FILTER_REJECT;
          if (!n.style?.fontSize) return NodeFilter.FILTER_REJECT;
          return range.intersectsNode(n) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
        },
      });
      const span = walker.nextNode() as HTMLElement | null;
      if (span?.style?.fontSize) {
        const parsed = parseFloat(span.style.fontSize);
        if (Number.isFinite(parsed)) return parsed;
      }
    }
    const block = element.closest('p, div, li, blockquote') as HTMLElement | null;
    if (block) {
      const span = block.querySelector<HTMLElement>('span[style*="font-size"]');
      if (span?.style?.fontSize) {
        const parsed = parseFloat(span.style.fontSize);
        if (Number.isFinite(parsed)) return parsed;
      }
    }
    let cursor: HTMLElement | null = element;
    while (cursor) {
      const inlineSize = cursor.style?.fontSize;
      if (inlineSize) {
        const parsed = parseFloat(inlineSize);
        if (Number.isFinite(parsed)) return parsed;
      }
      cursor = cursor.parentElement;
    }
    const size = parseFloat(window.getComputedStyle(element).fontSize || '16');
    return Number.isFinite(size) ? size : lastFontSizeRef.current;
  };
  const setFontSize = (size: number) => {
    const clamped = Math.max(16, Math.min(24, size));
    setSelectedFontSize(clamped);
    lastFontSizeRef.current = clamped;
    wrapSelectionWithSpan(`font-size: ${clamped}px;`);
  };
  const adjustFontSize = (delta: number) => {
    const base = getSelectionFontSize();
    const selection = window.getSelection();
    const editor = contentEditorRef.current;
    if (!selection || !editor || selection.rangeCount === 0) {
      return;
    }
    const range = selection.getRangeAt(0);
    if (range.collapsed) {
      return;
    }
    const clamped = Math.max(16, Math.min(24, base + delta));
    const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) => {
        if (!node.textContent || !node.textContent.trim()) return NodeFilter.FILTER_REJECT;
        return range.intersectsNode(node) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      },
    });
    const textNodes: Text[] = [];
    while (walker.nextNode()) {
      textNodes.push(walker.currentNode as Text);
    }
    if (!textNodes.length) return;
    const updatedSpans: HTMLElement[] = [];
    textNodes.forEach((textNode) => {
      const nodeRange = document.createRange();
      nodeRange.selectNodeContents(textNode);
      if (nodeRange.compareBoundaryPoints(Range.START_TO_START, range) < 0) {
        nodeRange.setStart(range.startContainer, range.startOffset);
      }
      if (nodeRange.compareBoundaryPoints(Range.END_TO_END, range) > 0) {
        nodeRange.setEnd(range.endContainer, range.endOffset);
      }
      const existing = (textNode.parentElement && textNode.parentElement.closest('span[style*="font-size"]')) as HTMLElement | null;
      if (existing) {
        existing.style.fontSize = `${clamped}px`;
        updatedSpans.push(existing);
        return;
      }
      const span = document.createElement('span');
      span.setAttribute('style', `font-size: ${clamped}px;`);
      try {
        nodeRange.surroundContents(span);
      } catch {
        const extracted = nodeRange.extractContents();
        span.appendChild(extracted);
        nodeRange.insertNode(span);
      }
      updatedSpans.push(span);
    });
    const newRange = document.createRange();
    const startSpan = updatedSpans[0];
    const endSpan = updatedSpans[updatedSpans.length - 1];
    if (startSpan && endSpan) {
      newRange.setStartBefore(startSpan);
      newRange.setEndAfter(endSpan);
    } else {
      newRange.setStart(range.startContainer, range.startOffset);
      newRange.setEnd(range.endContainer, range.endOffset);
    }
    selection.removeAllRanges();
    selection.addRange(newRange);
    setSelectedFontSize(clamped);
    lastFontSizeRef.current = clamped;
    setContentText(contentEditorRef.current?.innerHTML ?? '');
  };
  const toHtmlFromContentArray = (paragraphs: string[]) =>
    paragraphs
      .map((p) => {
        if (/<\/?[a-z][\s\S]*>/i.test(p)) {
          return p.trim();
        }
        const escaped = p
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;')
          .replace(/\n/g, '<br />');
        return `<p>${escaped}</p>`;
      })
      .join('');
  const parseContentToBlocks = (html: string) => {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = html;
    const blocks: string[] = [];
    const blockTags = new Set(['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'UL', 'OL', 'BLOCKQUOTE']);
    const cleanInlineStyles = (el: HTMLElement) => {
      el.querySelectorAll<HTMLElement>('span, strong, b, em, i, u, font').forEach((node) => {
        const text = node.textContent?.replace(/\u00A0/g, ' ').trim() || '';
        if (!text) {
          node.remove();
        }
      });
      el.querySelectorAll<HTMLElement>('*').forEach((node) => {
        if (node.getAttribute('style') === '') node.removeAttribute('style');
      });
    };
    const splitParagraphHtml = (html: string) =>
      html
        .split(/<br\s*\/?>\s*<br\s*\/?>/i)
        .map((part) => part.trim())
        .filter((part) => part.length > 0);
    wrapper.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent?.trim();
        if (text) {
          blocks.push(text);
        }
        return;
      }
      if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as HTMLElement;
        const tag = el.tagName.toUpperCase();
        if (blockTags.has(tag)) {
          const clone = el.cloneNode(true) as HTMLElement;
          cleanInlineStyles(clone);
          const innerHtml = clone.innerHTML.trim();
          const parts = splitParagraphHtml(innerHtml);
          if (parts.length) {
            parts.forEach((part) => {
              const text = part.replace(/<[^>]*>/g, '').replace(/\u00A0/g, ' ').trim();
              if (text) blocks.push(`<p>${part}</p>`);
            });
          }
        } else if (tag === 'BR') {
          // ignore standalone breaks
        } else {
          const clone = el.cloneNode(true) as HTMLElement;
          cleanInlineStyles(clone);
          const innerHtml = clone.outerHTML.trim();
          const parts = splitParagraphHtml(innerHtml);
          if (parts.length) {
            parts.forEach((part) => {
              const text = part.replace(/<[^>]*>/g, '').replace(/\u00A0/g, ' ').trim();
              if (text) blocks.push(`<p>${part}</p>`);
            });
          }
        }
      }
    });
    return blocks.filter((b) => b.trim().length > 0);
  };
  const normalizeContentHtml = (html: string) => {
    if (!html) return '';
    const wrapper = document.createElement('div');
    wrapper.innerHTML = html;
    wrapper.querySelectorAll<HTMLElement>('*').forEach((el) => {
      if (el.style?.textAlign === 'right') el.style.textAlign = 'left';
      if (el.getAttribute('dir') === 'rtl') el.setAttribute('dir', 'ltr');
    });
    return wrapper.innerHTML;
  };
  const cleanupContentHtml = (html: string) => {
    if (!html) return '';
    const wrapper = document.createElement('div');
    wrapper.innerHTML = html;
    wrapper.querySelectorAll<HTMLElement>('span, strong, b, em, i, u, font').forEach((node) => {
      const text = node.textContent?.replace(/\u00A0/g, ' ').trim() || '';
      if (!text) node.remove();
    });
    wrapper.querySelectorAll<HTMLElement>('p').forEach((p) => {
      const text = p.textContent?.replace(/\u00A0/g, ' ').trim() || '';
      if (!text) p.remove();
    });
    wrapper.querySelectorAll<HTMLElement>('span').forEach((span) => {
      const parent = span.parentElement;
      if (!parent || parent.tagName.toLowerCase() !== 'span') return;
      const spanStyle = span.getAttribute('style') || '';
      const parentStyle = parent.getAttribute('style') || '';
      if (spanStyle === parentStyle) {
        while (span.firstChild) {
          parent.insertBefore(span.firstChild, span);
        }
        span.remove();
      }
    });
    wrapper.querySelectorAll<HTMLElement>('span').forEach((span) => {
      if (!span.getAttribute('style')) {
        const parent = span.parentNode;
        if (!parent) return;
        while (span.firstChild) {
          parent.insertBefore(span.firstChild, span);
        }
        parent.removeChild(span);
      }
    });
    return wrapper.innerHTML;
  };
  const syncEditorHtml = (html: string) => {
    if (contentEditorRef.current) {
      contentEditorRef.current.innerHTML = html;
    }
    setContentText(html);
  };

  useEffect(() => {
    if (!isDialogOpen) return;
    const sync = () => {
      const editor = contentEditorRef.current;
      if (!editor) return;
      const nextHtml = contentText || '';
      if (editor.innerHTML !== nextHtml) {
        editor.innerHTML = nextHtml;
      }
    };
    const raf = requestAnimationFrame(sync);
    return () => cancelAnimationFrame(raf);
  }, [isDialogOpen, contentText]);
  useEffect(() => {
    if (!isDialogOpen) return;
    const updateFormats = () => {
      setActiveFormats({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
      });
      setSelectedFontSize(getSelectionFontSize());
      lastFontSizeRef.current = getSelectionFontSize();
    };
    document.addEventListener('selectionchange', updateFormats);
    contentEditorRef.current?.addEventListener('keyup', updateFormats);
    contentEditorRef.current?.addEventListener('mouseup', updateFormats);
    updateFormats();
    return () => {
      document.removeEventListener('selectionchange', updateFormats);
      contentEditorRef.current?.removeEventListener('keyup', updateFormats);
      contentEditorRef.current?.removeEventListener('mouseup', updateFormats);
    };
  }, [isDialogOpen]);

  const slugify = (value: string) =>
    value
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

  const uploadImage = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('image', file);
    const res = await fetch(`${ADMIN_API_URL}/uploads/blog/image`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      body: formData,
    });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json?.error || 'Failed to upload image');
    }
    return json.data?.url || json.url;
  };

  const { data: postsData = [], isLoading } = useQuery({
    queryKey: ['admin-blog-posts'],
    queryFn: async () => {
      const res = await fetch(`${ADMIN_API_URL}/blog-posts`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (!res.ok) throw new Error('Failed to fetch blog posts');
      const json = await res.json();
      return json.data || [];
    },
  });

  const filteredPosts = useMemo(() => {
    if (!search) return postsData;
    const s = search.toLowerCase();
    return postsData.filter((p: BlogPost) =>
      [p.title, p.slug, p.section, p.category, p.author].some((field) =>
        String(field || '').toLowerCase().includes(s)
      )
    );
  }, [postsData, search]);

  const saveMutation = useMutation({
    mutationFn: async (post: Partial<BlogPost>) => {
      const method = post.id ? 'PUT' : 'POST';
      const url = post.id ? `${ADMIN_API_URL}/blog-posts/${post.id}` : `${ADMIN_API_URL}/blog-posts`;
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(post),
      });
      if (!res.ok) throw new Error('Failed to save blog post');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-blog-posts'] });
      setIsDialogOpen(false);
      setEditingPost(null);
      toast({ title: editingPost?.id ? 'Blog post updated' : 'Blog post created' });
    },
    onError: (e: Error) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`${ADMIN_API_URL}/blog-posts/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (!res.ok) throw new Error('Failed to delete blog post');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-blog-posts'] });
      toast({ title: 'Blog post deleted' });
    },
    onError: (e: Error) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  });
  const openConfirm = (id: string) => setConfirmId(id);
  const closeConfirm = () => setConfirmId(null);

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const res = await fetch(`${ADMIN_API_URL}/blog-posts/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ isActive }),
      });
      if (!res.ok) throw new Error('Failed to update status');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-blog-posts'] });
      toast({ title: 'Blog post status updated' });
    },
  });

  const openNewDialog = () => {
    setEditingPost({ ...emptyPost, dateLabel: formatDateLabel(new Date()) });
    setIsSlugManuallyEdited(false);
    syncEditorHtml('');
    setFormError('');
    setMainImageFile(null);
    setMainImagePreview(null);
    setGalleryFiles([]);
    setGalleryPreviews([]);
    setIsDialogOpen(true);
  };

  const openEditDialog = (post: BlogPost) => {
    setEditingPost({
      ...post,
      images: post.images || [],
      content: post.content || [],
    });
    setIsSlugManuallyEdited(true);
    const contentHtml = toHtmlFromContentArray(post.content || []);
    syncEditorHtml(contentHtml);
    setFormError('');
    setMainImageFile(null);
    setMainImagePreview(null);
    setGalleryFiles([]);
    setGalleryPreviews([]);
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost) return;
    const missing: string[] = [];
    if (!editingPost.title?.trim()) missing.push('Title');
    if (!contentText.replace(/<[^>]*>/g, '').trim()) missing.push('Content');
    if (!editingPost.excerpt?.trim()) missing.push('Excerpt');
    if (missing.length) {
      const message = `Please fill all required input fields: ${missing.join(', ')}.`;
      setFormError(message);
      toast({ title: 'Missing required fields', description: message, variant: 'destructive' });
      return;
    }
    setFormError('');
    try {
      const slug =
        editingPost.slug ||
        editingPost.title
          ?.toLowerCase()
          .replace(/\s+/g, '-')
          .replace(/[^a-z0-9-]/g, '');

      let images: string[] = Array.isArray(editingPost.images) ? [...editingPost.images] : [];

      if (galleryFiles.length) {
        const uploaded: string[] = [];
        for (const file of galleryFiles) {
          const url = await uploadImage(file);
          uploaded.push(url);
        }
        images = uploaded;
      }

      let imageUrl: string | null = editingPost.imageUrl || (images.length ? images[0] : null);
      if (mainImageFile) {
        imageUrl = await uploadImage(mainImageFile);
      }

      const rawHtml = contentEditorRef.current?.innerHTML ?? contentText;
      const contentHtml = cleanupContentHtml(normalizeContentHtml(rawHtml));
      const content = parseContentToBlocks(contentHtml);

      const postToSave = {
        ...editingPost,
        slug,
        imageUrl,
        images,
        content,
        isActive: editingPost.isActive ?? true,
        isFeatured: editingPost.isFeatured ?? false,
        displayOrder: editingPost.displayOrder || 0,
      };

      saveMutation.mutate(postToSave);
    } catch (error) {
      toast({
        title: 'Error uploading images',
        description: (error as Error).message,
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Blog Posts</h1>
          <p className="text-muted-foreground">Manage blog content, images, and visibility</p>
        </div>
        <Button onClick={openNewDialog}>
          <Plus className="w-4 h-4 mr-2" />
          Add Post
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search posts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Post</TableHead>
                    <TableHead>Section</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Featured</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPosts.map((post: BlogPost) => (
                    <TableRow key={post.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          {post.imageUrl && (
                            <img
                              src={post.imageUrl}
                              alt={post.title}
                              className="w-10 h-10 object-cover rounded"
                            />
                          )}
                          <div>
                            <p className="font-medium">{post.title}</p>
                            <p className="text-sm text-muted-foreground">{post.slug}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{post.section}</TableCell>
                      <TableCell>
                        <span className={`inline-flex text-xs px-2 py-1 rounded-full ${post.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                          {post.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </TableCell>
                      <TableCell>
                        {post.isFeatured && (
                          <span className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full">
                            Featured
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {post.dateLabel || (post.createdAt ? format(new Date(post.createdAt), 'MMM d, yyyy') : '-')}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-muted-foreground hover:bg-accent hover:text-white data-[state=open]:bg-accent data-[state=open]:text-white"
                            >
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem className={dropdownItemClass} onClick={() => openEditDialog(post)}>
                              <Edit className="w-4 h-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className={dropdownItemClass}
                              onClick={() => toggleActiveMutation.mutate({ id: post.id, isActive: !post.isActive })}
                            >
                              {post.isActive ? (
                                <>
                                  <EyeOff className="w-4 h-4 mr-2" />
                                  Deactivate
                                </>
                              ) : (
                                <>
                                  <Eye className="w-4 h-4 mr-2" />
                                  Activate
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className={`text-destructive ${dropdownItemClass}`}
                              onClick={() => openConfirm(post.id)}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                  {!filteredPosts.length && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No blog posts found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingPost?.id ? 'Edit Blog Post' : 'Add Blog Post'}</DialogTitle>
            <DialogDescription>Manage blog content, images, and metadata.</DialogDescription>
          </DialogHeader>
          {editingPost && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 sm:col-span-1">
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={editingPost.title || ''}
                    onChange={(e) => {
                      const next = e.target.value;
                      setEditingPost({
                        ...editingPost,
                        title: next,
                        slug: isSlugManuallyEdited ? editingPost.slug : slugify(next),
                      });
                    }}
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <Label htmlFor="slug">Slug</Label>
                  <Input
                    id="slug"
                    value={editingPost.slug || ''}
                    onChange={(e) => {
                      setIsSlugManuallyEdited(true);
                      setEditingPost({ ...editingPost, slug: slugify(e.target.value) });
                    }}
                    placeholder="auto-generated if empty"
                  />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="excerpt">Excerpt</Label>
                  <Textarea
                    id="excerpt"
                    value={editingPost.excerpt || ''}
                    onChange={(e) => setEditingPost({ ...editingPost, excerpt: e.target.value })}
                    rows={2}
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <Label htmlFor="section">Section</Label>
                  <Select
                    value={editingPost.section || 'company'}
                    onValueChange={(value) => setEditingPost({ ...editingPost, section: value })}
                  >
                    <SelectTrigger id="section">
                      <SelectValue placeholder="Select section" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="company" className={dropdownItemClass}>company</SelectItem>
                      <SelectItem value="product" className={dropdownItemClass}>product</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={editingPost.category || 'Company News'}
                    onValueChange={(value) => setEditingPost({ ...editingPost, category: value })}
                  >
                    <SelectTrigger id="category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Company News" className={dropdownItemClass}>Company News</SelectItem>
                      <SelectItem value="Product Details" className={dropdownItemClass}>Product Details</SelectItem>
                      <SelectItem value="Featured" className={dropdownItemClass}>Featured</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <Label htmlFor="author">Author</Label>
                  <Select
                    value={editingPost.author || 'Senbsen Team'}
                    onValueChange={(value) => setEditingPost({ ...editingPost, author: value })}
                  >
                    <SelectTrigger id="author">
                      <SelectValue placeholder="Select author" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Senbsen Team" className={dropdownItemClass}>Senbsen Team</SelectItem>
                      <SelectItem value="Product Team" className={dropdownItemClass}>Product Team</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <Label htmlFor="readTime">Read Time</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="readTime"
                      type="number"
                      min={1}
                      value={editingPost.readTime?.replace(/\D/g, '') || ''}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '');
                        setEditingPost({
                          ...editingPost,
                          readTime: value ? `${value} min read` : '',
                        });
                      }}
                    />
                    <span className="text-xs text-muted-foreground whitespace-nowrap">min read</span>
                  </div>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <Label htmlFor="dateLabel">Date Label</Label>
                  <Input
                    id="dateLabel"
                    type="date"
                    value={toDateInputValue(editingPost.dateLabel)}
                    onChange={(e) => {
                      const nextDate = e.target.value ? new Date(e.target.value) : null;
                      const next = nextDate ? formatDateLabel(nextDate) : '';
                      setEditingPost({ ...editingPost, dateLabel: next });
                    }}
                    max={formatDateInput(new Date())}
                  />
                  <div className="text-xs text-muted-foreground mt-1">
                    {editingPost.dateLabel || formatDateLabel(new Date())}
                  </div>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <Label htmlFor="imageUrl">Main Image URL</Label>
                  <Input
                    id="imageUrl"
                    value={editingPost.imageUrl || ''}
                    onChange={(e) => setEditingPost({ ...editingPost, imageUrl: e.target.value })}
                  />
                  <div className="mt-2 space-y-2">
                    <Label htmlFor="mainImageFile" className="text-xs text-muted-foreground">
                      Or upload main image
                    </Label>
                    <Input
                      id="mainImageFile"
                      type="file"
                      accept="image/*"
                      className="cursor-pointer file:cursor-pointer"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) {
                          setMainImageFile(null);
                          setMainImagePreview(null);
                          return;
                        }
                        setMainImageFile(file);
                        setMainImagePreview(URL.createObjectURL(file));
                      }}
                    />
                    {(mainImagePreview || editingPost.imageUrl) && (
                      <img
                        src={mainImagePreview || (editingPost.imageUrl as string)}
                        alt="Main preview"
                        className="mt-2 h-24 w-24 rounded object-cover border"
                      />
                    )}
                  </div>
                </div>
                <div className="col-span-2">
                  <Label htmlFor="images">Gallery image URLs (one per line)</Label>
                  <Textarea
                    id="images"
                    value={(editingPost.images || []).join('\n')}
                    onChange={(e) => setEditingPost({ ...editingPost, images: e.target.value.split('\n') })}
                    rows={2}
                  />
                  <div className="mt-2 space-y-2">
                    <Label htmlFor="galleryFiles" className="text-xs text-muted-foreground">
                      Or upload gallery images
                    </Label>
                    <Input
                      id="galleryFiles"
                      type="file"
                      accept="image/*"
                      multiple
                      className="cursor-pointer file:cursor-pointer"
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        setGalleryFiles(files);
                        setGalleryPreviews(files.map((file) => URL.createObjectURL(file)));
                      }}
                    />
                    {!!(galleryPreviews.length || (editingPost.images || []).length) && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {(galleryPreviews.length ? galleryPreviews : editingPost.images || []).map((src, idx) => (
                          <img key={`${src}-${idx}`} src={src} alt={`Preview ${idx + 1}`} className="h-16 w-16 rounded object-cover border" />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="col-span-2">
                  <Label htmlFor="content">
                    Content (select text to bold/italic/underline or resize)
                  </Label>

                  <div className="mt-2 flex flex-wrap gap-2">
                    <Button type="button" variant="outline" className={`${dropdownItemClass} ${activeFormats.bold ? 'bg-accent text-white' : ''}`} onMouseDown={(e) => e.preventDefault()} onClick={() => applyCommand('bold')}>
                      Bold
                    </Button>
                    <Button type="button" variant="outline" className={`${dropdownItemClass} ${activeFormats.italic ? 'bg-accent text-white' : ''}`} onMouseDown={(e) => e.preventDefault()} onClick={() => applyCommand('italic')}>
                      Italic
                    </Button>
                    <Button type="button" variant="outline" className={`${dropdownItemClass} ${activeFormats.underline ? 'bg-accent text-white' : ''}`} onMouseDown={(e) => e.preventDefault()} onClick={() => applyCommand('underline')}>
                      Underline
                    </Button>
                    <Button type="button" variant="outline" className={dropdownItemClass} onMouseDown={(e) => e.preventDefault()} onClick={clearFormatting}>
                      Clear
                    </Button>
                    <Button type="button" variant="outline" className={dropdownItemClass} onMouseDown={(e) => e.preventDefault()} onClick={() => adjustFontSize(-2)}>
                      A-
                    </Button>
                    <Button type="button" variant="outline" className={dropdownItemClass} onMouseDown={(e) => e.preventDefault()} onClick={() => adjustFontSize(2)}>
                      A+
                    </Button>
                    <span className="inline-flex items-center rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
                      {Math.round(selectedFontSize)}px
                    </span>
                  </div>
                  <div
                    id="content"
                    ref={contentEditorRef}
                    contentEditable
                    dir="ltr"
                    className="mt-3 min-h-[220px] rounded-md border border-input bg-background px-3 py-2 text-base leading-relaxed text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    onInput={(e) => setContentText((e.currentTarget as HTMLDivElement).innerHTML)}
                    suppressContentEditableWarning
                  />
                  {!contentText.replace(/<[^>]*>/g, '').trim() && (
                    <div className="mt-2 text-xs text-muted-foreground">
                      Start typing your content. Use the toolbar to format selected text.
                    </div>
                  )}
                  <div className="mt-4 rounded-xl border border-border bg-muted/30 p-4">
                    <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">
                      Preview
                    </div>
                    <div
                      className="text-sm text-foreground/90 [&_p]:mb-4 [&_p:last-child]:mb-0 [&_strong]:font-semibold [&_u]:underline [&_em]:italic"
                      dangerouslySetInnerHTML={{ __html: contentText || '' }}
                    />
                  </div>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <Label htmlFor="displayOrder">Display Order</Label>
                  <Input
                    id="displayOrder"
                    type="number"
                    value={editingPost.displayOrder || 0}
                    onChange={(e) => setEditingPost({ ...editingPost, displayOrder: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div className="col-span-2 flex gap-6">
                  <div className="flex items-center gap-2">
                    <Switch
                      id="isActive"
                      checked={editingPost.isActive ?? true}
                      onCheckedChange={(checked) => setEditingPost({ ...editingPost, isActive: checked })}
                    />
                    <Label htmlFor="isActive">Active</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      id="isFeatured"
                      checked={editingPost.isFeatured ?? false}
                      onCheckedChange={(checked) => setEditingPost({ ...editingPost, isFeatured: checked })}
                    />
                    <Label htmlFor="isFeatured">Featured</Label>
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button className={dropdownItemClass} type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saveMutation.isPending} className="bg-accent hover:bg-accent/90">
                  {saveMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save'
                  )}
                </Button>
              </div>
              {formError && (
                <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  {formError}
                </div>
              )}
            </form>
          )}
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={!!confirmId}
        title="Delete blog post?"
        description="This will permanently remove the blog post and its content."
        onCancel={closeConfirm}
        onConfirm={() => {
          if (confirmId) {
            deleteMutation.mutate(confirmId);
          }
          closeConfirm();
        }}
      />
    </div>
  );
}
