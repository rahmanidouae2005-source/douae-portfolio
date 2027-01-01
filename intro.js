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
          if (intro) intro.remove();
        } catch (e) {
          if (intro) intro.remove();
        }
      })();
