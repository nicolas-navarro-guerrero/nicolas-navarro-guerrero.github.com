var idx, data;
var searchIndexPromise;

// Load lunr and the search index only when needed (first focus of the search
// box, or the search page), so every other page visit skips ~230 KB.
function loadSearchIndex() {
  if (!searchIndexPromise) {
    searchIndexPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = '/assets/js/lunr.min.js';
      script.onload = resolve;
      script.onerror = () => reject(new Error('lunr.min.js did not load'));
      document.head.appendChild(script);
    })
      .then(() => fetch('/search_data.json'))
      .then(res => {
        if (!res.ok) {
          throw new Error(`search_data.json: HTTP ${res.status}`);
        }
        return res.json();
      })
      .then(json => {
        data = json;
        idx = lunr(function () {
          this.ref('url');
          this.field('title', { boost: 10 });
          this.field('tags');
          this.field('categories');
          this.field('content');

          // The index and the query must treat words the same way.
          this.pipeline.remove(lunr.stemmer);
          this.searchPipeline.remove(lunr.stemmer);

          data.forEach(function(doc) {
            this.add(doc);
          }, this);
        });
      })
      .catch(error => {
        searchIndexPromise = null; // allow a new attempt
        throw error;
      });
  }
  return searchIndexPromise;
}

const navbar_input = document.getElementById('navbar_search_box');
const navbar_resultsContainer =
  document.getElementById('navbar_search_results');

if (navbar_input && navbar_resultsContainer) {
  navbar_input.addEventListener('focus', () => {
    loadSearchIndex().catch(error => console.warn(error));
  });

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

      item.className = 'dropdown-item-text text-body-secondary';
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

