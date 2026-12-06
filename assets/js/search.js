var idx, data;
var searchIndexRequested = false;

// Load lunr and the search index only when needed (first focus of the search
// box, or the search page), so every other page visit skips ~230 KB.
function loadSearchIndex() {
  if (searchIndexRequested) {
    return;
  }
  searchIndexRequested = true;

  const script = document.createElement('script');
  script.src = '/assets/js/lunr.min.js';
  script.onload = () => {
    fetch('/search_data.json')
      .then(res => res.json())
      .then(json => {
        data = json;
        idx = lunr(function () {
          this.ref('url');
          this.field('title', { boost: 10 });
          this.field('tags');
          this.field('categories');
          this.field('content');

          this.pipeline.remove(lunr.stemmer);

          data.forEach(function(doc) {
            this.add(doc);
          }, this);
        });
      });
  };
  document.head.appendChild(script);
}

const navbar_input = document.getElementById('navbar_search_box');
const navbar_resultsContainer =
  document.getElementById('navbar_search_results');

if (navbar_input && navbar_resultsContainer) {
  navbar_input.addEventListener('focus', loadSearchIndex, { once: true });

  navbar_input.addEventListener('input', () => {
    const query = navbar_input.value.trim();

    navbar_resultsContainer.innerHTML = '';
    navbar_resultsContainer.classList.remove('show');

    // The index may still be loading. Do not search empty input.
    if (!idx || !query) {
      return;
    }

    let results;

    try {
      results = idx.search(`${query}*`);
    } catch (error) {
      console.warn('Unable to parse search query:', error);
      return;
    }

    if (results.length > 0) {
      results.slice(0, 5).forEach(r => {
      const match = data.find(d => d.url === r.ref);
      if (!match) return;

      const item = document.createElement('li');
      const link = document.createElement('a');
      link.className = 'dropdown-item';
      link.href = match.url;
      link.textContent = match.title;

      const snippet = document.createElement('small');
      snippet.className = 'dropdown-item-text text-muted d-block';
      //snippet.textContent = (match.content || '').slice(0, 80) + '…';

      item.appendChild(link);
      //item.appendChild(snippet);
      navbar_resultsContainer.appendChild(item);
      });
    } else {
      const item = document.createElement('li');

      item.className = 'dropdown-item disabled';
      item.textContent = 'No results found.';

      navbar_resultsContainer.appendChild(item);
    }

    navbar_resultsContainer.classList.add('show');
  });

  // Register once, not on every input event.
  document.addEventListener('click', event => {
    const clickedInput = navbar_input.contains(event.target);
    const clickedResults =
      navbar_resultsContainer.contains(event.target);

    if (!clickedInput && !clickedResults) {
      navbar_resultsContainer.classList.remove('show');
    }
  });

  // Register once, independently of the input handler.
  navbar_input.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing) {
      return;
    }

    event.preventDefault();

    const query = navbar_input.value.trim();

    if (query) {
      window.location.href = `/search/?${encodeURIComponent(query)}`;
    }
  });
}


// The search page needs the index straight away.
if (document.getElementById('search_box')) {
  loadSearchIndex();
}
