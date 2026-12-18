(function(){
  const STORAGE_KEYS = {
    FILTER: 'componentFilterCategory',
    FAVORITES: 'favoriteComponents'
  };

  const CATEGORY_ORDER = ['layout','navigation','form','data-display','feedback'];

  // Utility to get stored JSON array
  function getStoredArray(key){
    const raw = localStorage.getItem(key);
    if(!raw) return [];
    try{
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    }catch(e){
      return [];
    }
  }

  // Utility to set stored JSON array
  function setStoredArray(key, arr){
    localStorage.setItem(key, JSON.stringify(arr));
  }

  // Build component data from DOM
  function collectComponents(){
    const cards = document.querySelectorAll('.component-card');
    return Array.from(cards).map(card=>{
      const id = card.querySelector('.comp-id')?.textContent.trim()||'';
      const categoryRaw = card.querySelector('.comp-category')?.textContent.trim().toLowerCase()||'';
      // Normalize category (split on space or slash)
      const category = categoryRaw.split(/[\/\s]/)[0];
      return {card, id, category};
    });
  }

  // Create filter UI
  function createFilterUI(components){
    const container = document.createElement('div');
    container.style.display='flex';
    container.style.alignItems='center';
    container.style.marginBottom='1rem';
    container.style.gap='0.5rem';

    const label = document.createElement('label');
    label.textContent='Filter by Category:';
    label.setAttribute('for','component-filter-select');
    label.style.fontWeight='600';
    container.appendChild(label);

    const select = document.createElement('select');
    select.id='component-filter-select';
    select.style.padding='0.25rem 0.5rem';
    const allOption = document.createElement('option');
    allOption.value='';
    allOption.textContent='All Categories';
    select.appendChild(allOption);
    CATEGORY_ORDER.forEach(cat=>{
      const opt = document.createElement('option');
      opt.value=cat;
      opt.textContent=cat.charAt(0).toUpperCase()+cat.slice(1);
      select.appendChild(opt);
    });
    container.appendChild(select);

    const countSpan = document.createElement('span');
    countSpan.id='filter-count';
    countSpan.style.marginLeft='auto';
    countSpan.style.fontWeight='600';
    container.appendChild(countSpan);

    const showcase = document.querySelector('.component-showcase-grid');
    if(showcase){
      showcase.parentNode.insertBefore(container, showcase);
    }

    // Restore saved filter
    const saved = localStorage.getItem(STORAGE_KEYS.FILTER)||'';
    select.value = saved;

    // Apply filter on change
    select.addEventListener('change',()=>{
      const cat = select.value;
      localStorage.setItem(STORAGE_KEYS.FILTER, cat);
      applyFilter(components, cat);
    });

    // Initial apply
    applyFilter(components, select.value);
  }

  // Apply filter and update count
  function applyFilter(components, category){
    let visibleCount = 0;
    components.forEach(comp=>{
      const match = !category || comp.category===category;
      comp.card.style.display = match ? '' : 'none';
      if(match) visibleCount++;
    });
    const countEl = document.getElementById('filter-count');
    if(countEl){
      countEl.textContent=`Showing ${visibleCount} of ${components.length}`;
    }
  }

  // Add favorite toggle UI to each card
  function addFavoriteButtons(components){
    const favorites = new Set(getStoredArray(STORAGE_KEYS.FAVORITES));
    components.forEach(comp=>{
      const header = comp.card.querySelector('.component-card-header');
      if(!header) return;

      const star = document.createElement('button');
      star.type='button';
      star.title='Toggle Favorite';
      star.style.border='none';
      star.style.background='transparent';
      star.style.cursor='pointer';
      star.style.marginLeft='0.5rem';
      star.innerHTML = favorites.has(comp.id) ? '★' : '☆';
      star.dataset.compId = comp.id;
      star.className='favorite-toggle';

      star.addEventListener('click',()=>toggleFavorite(comp.id, star));
      header.appendChild(star);

      // Apply favorite class
      if(favorites.has(comp.id)){
        comp.card.classList.add('favorite');
      }
    });
  }

  function toggleFavorite(id, button){
    const favorites = new Set(getStoredArray(STORAGE_KEYS.FAVORITES));
    const card = document.querySelector(`.component-card .comp-id:contains("${id}")`)?.closest('.component-card');
    if(favorites.has(id)){
      favorites.delete(id);
      button.innerHTML='☆';
      if(card) card.classList.remove('favorite');
    }else{
      favorites.add(id);
      button.innerHTML='★';
      if(card) card.classList.add('favorite');
    }
    setStoredArray(STORAGE_KEYS.FAVORITES, Array.from(favorites));
  }

  // Polyfill for :contains selector (since not standard)
  function querySelectorContains(parent, selector, text){
    const elems = parent.querySelectorAll(selector);
    for(const el of elems){
      if(el.textContent.trim()===text) return el;
    }
    return null;
  }

  // Initialize
  document.addEventListener('DOMContentLoaded',()=>{
    const components = collectComponents();
    createFilterUI(components);
    addFavoriteButtons(components);
  });
})();
