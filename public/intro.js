      (function () {
        var root = document.documentElement;
        var intro = document.getElementById('dr-intro');
        try {
          var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          var seen = null;
          try { seen = sessionStorage.getItem('dr-intro-seen'); } catch (e) {}
          var h = location.hash;
          var deepLink = h && h !== '#' && h !== '#top';
          var savedTheme = null;
          try { savedTheme = localStorage.getItem('dr-theme'); } catch (e) {}
          if (savedTheme === 'midnight' || savedTheme === 'closing') { root.dataset.theme = savedTheme; root.classList.add('dark'); }
          if (!reduce) root.classList.add('dr-motion');
          if (reduce || seen || deepLink) { if (intro) intro.remove(); return; }
          try { sessionStorage.setItem('dr-intro-seen', '1'); } catch (e) {}
          root.classList.add('dr-intro-pending');
          root.style.setProperty('--dr-hero-delay', '640ms');
          /* Safety net: never keep the curtain if the app bundle fails to load. */
          window.setTimeout(function () {
            root.classList.remove('dr-intro-pending', 'dr-intro-skip');
            var el = document.getElementById('dr-intro');
            if (el) el.remove();
          }, 2600);
        } catch (e) {
          if (intro) intro.remove();
        }
      })();
