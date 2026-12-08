# search_data.json reads item.content, which holds raw Liquid until that page is rendered.
# Jekyll renders pages in file-name order, so move the index to the end.
Jekyll::Hooks.register :site, :pre_render do |site|
  index, others = site.pages.partition { |page| page.name == "search_data.json" }
  site.pages.replace(others + index)
end
