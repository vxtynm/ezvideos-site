/* EZ Vídeos — YouTube sob demanda.
   As miniaturas são carregadas durante a rolagem. O player só abre após clique,
   reduzindo requisições e melhorando a velocidade de início do site. */
(() => {
  const posters = document.querySelectorAll('.video-poster[data-youtube-id]');
  let playingFrame = null;
  let previousButton = null;
  posters.forEach(button => {
    button.addEventListener('click', () => {
      const videoId = button.dataset.youtubeId;
      if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) return;
      // Only one embedded video active at a time to prevent overlapping audio.
      if (playingFrame && previousButton) {
        playingFrame.replaceWith(previousButton);
      }
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0`;
      iframe.title = button.dataset.videoTitle || 'Vídeo da EZ Vídeos';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allowFullscreen = true;
      iframe.loading = 'eager';
      iframe.className = 'video-active-iframe';
      playingFrame = iframe;
      previousButton = button;
      button.replaceWith(iframe);
    });
  });
})();
