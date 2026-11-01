/** First focusable element: lets keyboard users jump past the header. */
export function SkipLink() {
  return (
    <a
      href="#conteudo"
      className="sr-only rounded-md bg-surface-2 px-4 py-2 text-sm text-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center"
    >
      Pular para o conteúdo
    </a>
  )
}
