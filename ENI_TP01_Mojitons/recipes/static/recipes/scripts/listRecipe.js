(function () {
  const form = document.getElementById("search-form");
  const searchInput = document.getElementById("search-input");
  const categorySelect = document.getElementById("category-select");
  const results = document.getElementById("recipes-results");

  if (!form || !searchInput || !categorySelect || !results) {
    return;
  }

  let timer;
  let requestCounter = 0;

  function buildQuery() {
    const params = new URLSearchParams(new FormData(form));
    return params.toString();
  }

  async function refreshResults() {
    const query = buildQuery();
    const requestId = ++requestCounter;
    const url = query ? `${window.location.pathname}?${query}` : window.location.pathname;

    const response = await fetch(url, {
      headers: {
        "X-Requested-With": "XMLHttpRequest",
      },
    });

    if (!response.ok) {
      return;
    }

    const html = await response.text();
    if (requestId !== requestCounter) {
      return;
    }

    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");
    const newResults = doc.getElementById("recipes-results");

    if (!newResults) {
      return;
    }

    results.innerHTML = newResults.innerHTML;
    window.history.replaceState({}, "", url);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    refreshResults();
  });

  searchInput.addEventListener("input", function () {
    clearTimeout(timer);
    timer = setTimeout(function () {
      refreshResults();
    }, 250);
  });

  categorySelect.addEventListener("change", function () {
    refreshResults();
  });
})();
