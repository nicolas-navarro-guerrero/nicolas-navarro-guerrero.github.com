# frozen_string_literal: true

# Adds loading="lazy" to every <img> and <iframe> in the rendered HTML that does
# not set `loading` itself. This covers templates, Markdown and raw HTML in
# content, so new pages are lazy by default. To opt out (for example the
# above-the-fold portrait), write loading="eager" on the tag.
Jekyll::Hooks.register %i[pages documents], :post_render do |item|
  next unless item.output_ext == ".html"

  item.output = item.output.gsub(/<(img|iframe)\b(?![^>]*\sloading=)/i, '<\1 loading="lazy"')
end
