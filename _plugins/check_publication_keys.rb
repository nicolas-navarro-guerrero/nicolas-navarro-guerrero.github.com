# An unknown key drops the entry from the page without a message, so stop the build instead.
Jekyll::Hooks.register :site, :post_read do |site|
  keys = lambda do |field, *collections|
    collections.flat_map { |name| site.collections.fetch(name).docs.map { |doc| doc.data.dig("citation", field) } }
  end
  known = {
    "relatedpapers" => keys.call("bibtex", "publications", "pub-collaborations"),
    "relatedmedia" => keys.call("id", "media")
  }

  check = lambda do |item, field, valid|
    (Array(item.data[field]) - valid).map { |key| "#{item.relative_path} (#{field}: #{key})" }
  end
  unknown = (site.pages + site.documents).flat_map do |item|
    known.flat_map { |field, valid| check.call(item, field, valid) }
  end
  # Videos name their papers in `bibtex`. In publications that field holds the URL of a .bib file.
  unknown += site.collections.fetch("videos").docs.flat_map { |doc| check.call(doc, "bibtex", known["relatedpapers"]) }
  raise Jekyll::Errors::FatalException, "Unknown publication or media keys: #{unknown.join(', ')}" unless unknown.empty?
end
