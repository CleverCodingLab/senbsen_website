import { useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import {
  isRichTextHtml,
  plainTextToHtml,
  splitHtmlIntoBlocks,
  joinHtmlBlocks,
} from '@/lib/richText';

const LG_BREAKPOINT = 1024;

function prepareHtml(content: string): string {
  return isRichTextHtml(content) ? content : plainTextToHtml(content);
}

export function useProductDescriptionSplit(
  content: string,
  galleryRef: RefObject<HTMLElement | null>,
  headerRef: RefObject<HTMLElement | null>,
  measureWidthRef: RefObject<HTMLElement | null>
) {
  const measureHostRef = useRef<HTMLDivElement>(null);
  const [splitAt, setSplitAt] = useState<number | null>(null);

  const blocks = useMemo(
    () => splitHtmlIntoBlocks(prepareHtml(content)),
    [content]
  );

  useLayoutEffect(() => {
    const measure = () => {
      if (window.innerWidth < LG_BREAKPOINT) {
        setSplitAt(null);
        return;
      }

      const galleryEl = galleryRef.current;
      const headerEl = headerRef.current;
      const widthEl = measureWidthRef.current;
      const host = measureHostRef.current;
      if (!galleryEl || !headerEl || !widthEl || !host || blocks.length === 0) {
        setSplitAt(null);
        return;
      }

      const budget = galleryEl.offsetHeight - headerEl.offsetHeight;
      if (budget <= 40) {
        setSplitAt(0);
        return;
      }

      host.style.width = `${widthEl.clientWidth}px`;
      host.innerHTML = '';

      let used = 0;
      let splitIndex: number | null = null;

      for (let i = 0; i < blocks.length; i++) {
        const block = document.createElement('div');
        block.className =
          'product-description-flow text-lg text-muted-foreground leading-relaxed';
        block.innerHTML = blocks[i];
        host.appendChild(block);
        const blockHeight = block.offsetHeight;
        host.removeChild(block);

        if (used + blockHeight > budget) {
          splitIndex = i === 0 ? 0 : i;
          break;
        }
        used += blockHeight;
      }

      setSplitAt(splitIndex);
      host.innerHTML = '';
    };

    measure();

    const ro = new ResizeObserver(measure);
    if (galleryRef.current) ro.observe(galleryRef.current);
    if (headerRef.current) ro.observe(headerRef.current);
    if (measureWidthRef.current) ro.observe(measureWidthRef.current);

    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [blocks, galleryRef, headerRef, measureWidthRef]);

  const rightBlocks =
    splitAt === null ? blocks : splitAt === 0 ? [] : blocks.slice(0, splitAt);
  const belowBlocks =
    splitAt === null ? [] : splitAt === 0 ? blocks : blocks.slice(splitAt);

  return {
    measureHostRef,
    rightHtml: joinHtmlBlocks(rightBlocks),
    belowHtml: joinHtmlBlocks(belowBlocks),
    isSplit: belowBlocks.length > 0,
  };
}
