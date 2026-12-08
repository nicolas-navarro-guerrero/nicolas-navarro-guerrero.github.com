# A credit for a missing file would drop the attribution without a message, so stop the build instead.
Jekyll::Hooks.register :site, :post_read do |site|
  images = site.static_files.map { |file| "#{File.basename(File.dirname(file.relative_path))}/#{file.name}" }
  unknown = site.data.fetch("credits", {}).flat_map do |folder, entries|
    (entries || {}).keys.reject { |name| images.include?("#{folder}/#{name}") }
                   .map { |name| "_data/credits/#{folder}.yml: #{name}" }
  end
  raise Jekyll::Errors::FatalException, "Credits for missing images: #{unknown.join(', ')}" unless unknown.empty?
end
