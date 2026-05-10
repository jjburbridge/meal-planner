import { PortableText, type PortableTextComponents } from "@portabletext/react";
import type { PortableTextBlock } from "@portabletext/types";

const components: PortableTextComponents = {
  block: {
    h2: ({ children }) => (
      <h2 className="mt-6 text-lg font-semibold tracking-tight">{children}</h2>
    ),
    h3: ({ children }) => (
      <h3 className="mt-4 text-base font-semibold tracking-tight">{children}</h3>
    ),
    blockquote: ({ children }) => (
      <blockquote className="my-3 border-l-2 border-zinc-300 pl-3 italic text-zinc-600 dark:border-zinc-600 dark:text-zinc-400">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="my-2 list-disc space-y-1 pl-5 text-sm">{children}</ul>
    ),
    number: ({ children }) => (
      <ol className="my-2 list-decimal space-y-1 pl-5 text-sm">{children}</ol>
    ),
  },
  marks: {
    code: ({ children }) => (
      <code className="rounded bg-zinc-100 px-1 py-0.5 font-mono text-[0.9em] dark:bg-zinc-900">
        {children}
      </code>
    ),
  },
};

export function RecipeBody({ value }: { value: PortableTextBlock[] }) {
  return (
    <div className="prose prose-zinc dark:prose-invert max-w-none prose-p:my-2 prose-p:text-sm">
      <PortableText value={value} components={components} />
    </div>
  );
}
