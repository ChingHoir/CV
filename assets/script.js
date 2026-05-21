// SPA-like loader + form handling
function initForm(){
  const form = document.getElementById('contact-form');
  if(!form) return;
  // remove previous listener if any
  form.addEventListener('submit', function onSubmit(e){
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();
    if(!name || !email || !message){
      alert('Please complete all fields before sending.');
      return;
    }
    alert('Thanks, ' + name + '! Your message was received.');
    form.reset();
  });
}

async function loadPage(href, addToHistory = true){
  try{
    const res = await fetch(href, {cache: 'no-store'});
    if(!res.ok) throw new Error('Failed to load');
    const text = await res.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(text, 'text/html');
    const newMain = doc.querySelector('main');
    if(newMain){
      const main = document.getElementById('main');
      if(main){
        main.innerHTML = newMain.innerHTML;
      }
    }
    // update title
    if(doc.title) document.title = doc.title;
    // update active nav links
    updateActiveNav(href);
    // reinitialize features (forms, focus, etc.)
    initForm();
    if(addToHistory) history.pushState({url: href}, '', href);
  }catch(err){
    console.error('Page load error', err);
    // fallback to full navigation
    window.location.href = href;
  }
}

function updateActiveNav(href){
  const navLinks = document.querySelectorAll('header nav a');
  navLinks.forEach(a => {
    try{
      const url = new URL(a.href, location.href).pathname.split('/').pop();
      const target = href.split('/').pop();
      if(url === target) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    }catch(e){/* ignore */}
  });
}

function attachNav(){
  document.addEventListener('click', function(e){
    const a = e.target.closest && e.target.closest('header nav a');
    if(!a) return;
    const href = a.getAttribute('href');
    if(!href || href.startsWith('#')) return; // let anchors work
    e.preventDefault();
    loadPage(href, true);
  });

  window.addEventListener('popstate', function(e){
    const stateUrl = (e.state && e.state.url) || location.pathname.split('/').pop();
    if(stateUrl) loadPage(stateUrl, false);
  });
}

document.addEventListener('DOMContentLoaded', function(){
  attachNav();
  initForm();
});