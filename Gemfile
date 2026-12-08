source "https://rubygems.org"

# Built with GitHub Actions (.github/workflows/pages.yml), not the classic
# github-pages gem, so the site can use Jekyll 4.4 or newer.

# No Gemfile.lock: plain `jekyll serve` loads the newest installed gems, and a lock file goes stale.
# Older Bundler versions do not know the setting. CI keeps the lock file, because
# ruby/setup-ruby reads it for its cache and fails if Bundler 4 writes none.
lockfile false if respond_to?(:lockfile) && !ENV["CI"]

gem "jekyll", ">= 4.4.1"

group :jekyll_plugins do
  gem "jekyll-sitemap"
end
