const apps = [
      { name: "Mensagens", icon: "💬", title: "Mensagens", copy: "Uma mensagem especial para você.", cardTitle: "Com carinho", cardText: "Você é uma mulher foda pra caralho, guerreira, trabalhadora, independente, e merece o mundo. Nunca esqueça disso", animatedHeart: true },
      { name: "Fotos", icon: "🌄", title: "Fotos", copy: "Um lugar para rever suas fotos e vídeos.", cardTitle: "Sua biblioteca", cardText: "Toque em uma foto ou vídeo para abrir.", media: [
        { type: "image", src: "assets/foto-galeria.jpg", alt: "Primeira foto da galeria" },
        { type: "image", src: "assets/foto-galeria-2.jpg", alt: "Segunda foto da galeria" },
        { type: "image", src: "assets/foto-galeria-3.jpg", alt: "Terceira foto da galeria" },
        { type: "video", src: "imagens/VID-20261120-WA0098-compatible.mp4", webmSrc: "imagens/VID-20261120-WA0098.webm", fallbackSrc: "imagens/VID-20261120-WA0098-preview.gif", alt: "Vídeo da galeria" }
      ] },
      { name: "Safari", icon: "🧭", title: "Safari", copy: "Uma prévia do navegador do iPhone.", cardTitle: "Navegar na internet", cardText: "Para manter esta demonstração simples, os links externos não estão ativados." },
      { name: "Música", icon: "🎵", title: "Música", copy: "Seus álbuns e playlists ficariam por aqui.", cardTitle: "Escolha uma música", cardText: "O player é ilustrativo e não reproduz áudio." },
      { name: "Mapas", icon: "🗺️", title: "Mapas", copy: "Quando quiser paz, carinho e boa companhia, seu lugar é aqui.", mapAddress: "Rua Pacheco de Oliveira, 47" },
      { name: "Clima", icon: "☀️", title: "Clima", copy: "Condições atuais em Salvador, Bahia.", weather: true },
      { name: "Notas", icon: "📝", title: "Notas", copy: "Anote uma ideia antes que ela escape.", cardTitle: "Uma nota de exemplo", cardText: "Suas notas não são salvas nesta demonstração." },
      { name: "Ajustes", icon: "⚙️", title: "Ajustes", copy: "As principais opções do aparelho ficariam aqui.", cardTitle: "Tudo em ordem", cardText: "Esta tela é apenas ilustrativa; nenhuma configuração será alterada." }
    ];

    const lockView = document.getElementById("lock-view");
    const homeView = document.getElementById("home-view");
    const appView = document.getElementById("app-view");
    const appGrid = document.getElementById("app-grid");
    const dock = document.getElementById("dock");
    const appCard = document.getElementById("app-card");
    const photoViewer = document.getElementById("photo-viewer");
    const photoViewerClose = document.getElementById("photo-viewer-close");
    let activePhotoButton;
    let weatherRefreshTimer = null;
    const salvadorWeatherUrl = "https://api.open-meteo.com/v1/forecast?latitude=-12.9714&longitude=-38.5014&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&temperature_unit=celsius&wind_speed_unit=kmh&timezone=America%2FSao_Paulo";

    const weatherDescriptions = {
      0: ["Céu limpo", "☀️"],
      1: ["Predomínio de sol", "🌤️"],
      2: ["Parcialmente nublado", "⛅"],
      3: ["Nublado", "☁️"],
      45: ["Neblina", "🌫️"],
      48: ["Neblina com geada", "🌫️"],
      51: ["Garoa leve", "🌦️"],
      53: ["Garoa moderada", "🌦️"],
      55: ["Garoa intensa", "🌧️"],
      56: ["Garoa congelante leve", "🌧️"],
      57: ["Garoa congelante intensa", "🌧️"],
      61: ["Chuva leve", "🌦️"],
      63: ["Chuva moderada", "🌧️"],
      65: ["Chuva intensa", "🌧️"],
      66: ["Chuva congelante leve", "🌧️"],
      67: ["Chuva congelante intensa", "🌧️"],
      71: ["Neve leve", "🌨️"],
      73: ["Neve moderada", "🌨️"],
      75: ["Neve intensa", "❄️"],
      77: ["Grãos de neve", "🌨️"],
      80: ["Pancadas de chuva leves", "🌦️"],
      81: ["Pancadas de chuva moderadas", "🌧️"],
      82: ["Pancadas de chuva fortes", "🌧️"],
      85: ["Pancadas de neve leves", "🌨️"],
      86: ["Pancadas de neve fortes", "❄️"],
      95: ["Trovoadas", "⛈️"],
      96: ["Trovoadas com granizo leve", "⛈️"],
      99: ["Trovoadas com granizo forte", "⛈️"]
    };

    function createAppButton(app, inDock) {
      const button = document.createElement("button");
      button.className = "app-icon";
      button.type = "button";
      button.setAttribute("aria-label", "Abrir " + app.name);
      button.innerHTML = '<span class="app-tile" aria-hidden="true">' + app.icon + '</span><span>' + app.name + '</span>';
      button.addEventListener("click", function () { openApp(app); });
      if (inDock) button.setAttribute("aria-label", "Abrir " + app.name);
      return button;
    }

    apps.slice(0, 8).forEach(function (app) {
      appGrid.appendChild(createAppButton(app, false));
    });
    [apps[0], apps[2], apps[3], apps[6]].forEach(function (app) {
      dock.appendChild(createAppButton(app, true));
    });

    function showView(view) {
      const views = [lockView, homeView, appView];
      views.forEach(function (item) {
        const active = item === view;
        item.style.display = active ? "flex" : "none";
        item.setAttribute("aria-hidden", String(!active));
      });
    }

    async function updateSalvadorWeather() {
      const condition = appCard.querySelector("#weather-condition");
      if (!condition) return;

      condition.textContent = "Buscando condições atuais...";
      try {
        const response = await fetch(salvadorWeatherUrl);
        if (!response.ok) {
          throw new Error("O serviço de clima respondeu com status " + response.status + ".");
        }

        const result = await response.json();
        const current = result.current;
        if (!current ||
            !Number.isFinite(current.temperature_2m) ||
            !Number.isFinite(current.apparent_temperature) ||
            !Number.isFinite(current.relative_humidity_2m) ||
            !Number.isFinite(current.wind_speed_10m) ||
            !Number.isFinite(current.weather_code) ||
            typeof current.time !== "string") {
          throw new Error("A resposta do serviço de clima está incompleta.");
        }

        if (appCard.dataset.appName !== "Clima") return;
        const description = weatherDescriptions[current.weather_code] || ["Condição atual indisponível", "🌡️"];
        appCard.querySelector("#weather-icon").textContent = description[1];
        appCard.querySelector("#weather-temperature").textContent = Math.round(current.temperature_2m) + "°";
        condition.textContent = description[0];
        appCard.querySelector("#weather-feels").textContent = Math.round(current.apparent_temperature) + "°";
        appCard.querySelector("#weather-humidity").textContent = Math.round(current.relative_humidity_2m) + "%";
        appCard.querySelector("#weather-wind").textContent = Math.round(current.wind_speed_10m) + " km/h";
        const observationTime = current.time.match(/T(\d{2}:\d{2})/);
        appCard.querySelector("#weather-updated").textContent =
          observationTime
            ? "Dados de Open-Meteo · observado às " + observationTime[1]
            : "Dados atuais de Open-Meteo";
      } catch (error) {
        console.error("Não foi possível atualizar o clima de Salvador.", error);
        if (appCard.dataset.appName === "Clima") {
          condition.textContent = "Não foi possível carregar o clima. Confira a conexão e tente novamente.";
          appCard.querySelector("#weather-updated").textContent = "Dados de Open-Meteo";
        }
      }
    }

    function openApp(app) {
      if (weatherRefreshTimer !== null) {
        window.clearInterval(weatherRefreshTimer);
        weatherRefreshTimer = null;
      }
      appCard.dataset.appName = app.name;
      document.getElementById("app-title").textContent = app.title;
      document.getElementById("app-copy").textContent = app.copy;
      if (app.media) {
        const thumbnails = app.media.map(function (item, index) {
          const label = item.type === "video"
            ? "Reproduzir vídeo"
            : "Abrir foto " + (index + 1);
          const preview = item.type === "video"
            ? '<span class="video-thumbnail" aria-hidden="true"><span>▶</span><span>Vídeo</span></span>'
            : '<img src="' + item.src + '" alt="' + item.alt + '">';
          const extraSources = item.type === "video"
            ? ' data-media-webm-src="' + item.webmSrc + '" data-media-fallback-src="' + item.fallbackSrc + '"'
            : "";
          return '<button class="photo-link" type="button" data-media-type="' + item.type + '" data-media-src="' + item.src + '" data-media-alt="' + item.alt + '"' + extraSources + ' aria-label="' + label + '">' + preview + '</button>';
        }).join("");
        appCard.innerHTML = '<strong>' + app.cardTitle + '</strong><div class="photo-grid">' + thumbnails + '</div><span class="photo-hint">' + app.cardText + '</span>';
      } else if (app.weather) {
        appCard.innerHTML =
          '<div class="weather-location">Salvador, Bahia</div>' +
          '<div class="weather-current"><span class="weather-icon" id="weather-icon" aria-hidden="true">⌁</span><strong class="weather-temperature" id="weather-temperature">--°</strong></div>' +
          '<p class="weather-condition" id="weather-condition" aria-live="polite">Buscando condições atuais...</p>' +
          '<div class="weather-metrics">' +
            '<div><span>Sensação</span><strong id="weather-feels">--°</strong></div>' +
            '<div><span>Umidade</span><strong id="weather-humidity">--%</strong></div>' +
            '<div><span>Vento</span><strong id="weather-wind">-- km/h</strong></div>' +
          '</div>' +
          '<div class="weather-updated" id="weather-updated">Dados de Open-Meteo</div>' +
          '<button class="weather-refresh" type="button">Atualizar agora</button>';
      } else if (app.animatedHeart) {
        appCard.innerHTML =
          '<strong>' + app.cardTitle + '</strong>' +
          '<p class="message-copy">' + app.cardText + ' <span class="animated-heart" role="img" aria-label="coração">❤️</span></p>';
      } else if (app.mapAddress) {
        const mapsUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(app.mapAddress);
        appCard.innerHTML =
          '<strong>Seu lugar</strong>' +
          '<p class="maps-address">' + app.mapAddress + '</p>' +
          '<a class="maps-link" href="' + mapsUrl + '" target="_blank" rel="noopener noreferrer" aria-label="Abrir ' + app.mapAddress + ' no Google Maps">Ver no Google Maps <span aria-hidden="true">↗</span></a>';
      } else {
        appCard.innerHTML = "<strong>" + app.cardTitle + "</strong>" + app.cardText;
      }
      showView(appView);
      document.getElementById("back-button").focus();
      if (app.weather) {
        updateSalvadorWeather();
        weatherRefreshTimer = window.setInterval(updateSalvadorWeather, 15 * 60 * 1000);
      }
    }

    appCard.addEventListener("click", function (event) {
      if (event.target.closest(".weather-refresh")) {
        updateSalvadorWeather();
        return;
      }
      const photoButton = event.target.closest(".photo-link");
      if (!photoButton) return;
      activePhotoButton = photoButton;
      const fullPhoto = photoViewer.querySelector("img");
      const galleryVideo = document.getElementById("gallery-video");
      const videoError = document.getElementById("video-error");
      const isVideo = photoButton.dataset.mediaType === "video";
      photoViewer.classList.toggle("is-video", isVideo);
      photoViewer.classList.remove("is-video-fallback");
      videoError.hidden = true;
      galleryVideo.pause();
      galleryVideo.removeAttribute("src");
      galleryVideo.load();
      if (isVideo) {
        const sources = [
          { src: photoButton.dataset.mediaSrc, type: "video/mp4" },
          { src: photoButton.dataset.mediaWebmSrc, type: "video/webm" }
        ].filter(function (source) { return galleryVideo.canPlayType(source.type) !== ""; });
        playGalleryVideo(photoButton, sources, 0);
      } else {
        fullPhoto.src = photoButton.dataset.mediaSrc;
        fullPhoto.alt = photoButton.dataset.mediaAlt;
      }
      photoViewer.classList.add("is-open");
      photoViewer.setAttribute("aria-hidden", "false");
      photoViewerClose.focus();
    });

    function showAnimatedVideoFallback(photoButton, error) {
      const galleryVideo = document.getElementById("gallery-video");
      const fullPhoto = photoViewer.querySelector("img");
      const videoError = document.getElementById("video-error");

      console.warn("O navegador não conseguiu reproduzir o vídeo; exibindo a prévia animada.", error);
      galleryVideo.pause();
      galleryVideo.removeAttribute("src");
      galleryVideo.load();
      photoViewer.classList.remove("is-video");
      photoViewer.classList.add("is-video-fallback");
      fullPhoto.src = photoButton.dataset.mediaFallbackSrc;
      fullPhoto.alt = "Prévia animada do vídeo, sem áudio";
      videoError.textContent = "A reprodução com áudio não está disponível neste navegador; exibindo uma prévia animada.";
      videoError.hidden = false;
    }

    function playGalleryVideo(photoButton, sources, index, playbackError) {
      if (index >= sources.length) {
        showAnimatedVideoFallback(photoButton, playbackError || new Error("Nenhum formato de vídeo compatível está disponível."));
        return;
      }

      const galleryVideo = document.getElementById("gallery-video");
      galleryVideo.src = sources[index].src;
      galleryVideo.load();
      const playback = galleryVideo.play();
      if (playback) {
        playback.catch(function (error) {
          if (photoViewer.classList.contains("is-open") && activePhotoButton === photoButton) {
            playGalleryVideo(photoButton, sources, index + 1, error);
          }
        });
      }
    }

    function closePhotoViewer() {
      photoViewer.classList.remove("is-open");
      photoViewer.classList.remove("is-video");
      photoViewer.classList.remove("is-video-fallback");
      photoViewer.setAttribute("aria-hidden", "true");
      const galleryVideo = document.getElementById("gallery-video");
      galleryVideo.pause();
      galleryVideo.removeAttribute("src");
      galleryVideo.load();
      activePhotoButton.focus();
    }

    photoViewerClose.addEventListener("click", closePhotoViewer);
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && photoViewer.classList.contains("is-open")) {
        closePhotoViewer();
      }
    });

    document.getElementById("unlock-button").addEventListener("click", function () {
      showView(homeView);
      homeView.querySelector(".app-icon").focus();
    });

    document.getElementById("back-button").addEventListener("click", function () {
      if (weatherRefreshTimer !== null) {
        window.clearInterval(weatherRefreshTimer);
        weatherRefreshTimer = null;
      }
      appCard.dataset.appName = "";
      showView(homeView);
      homeView.querySelector(".app-icon").focus();
    });

    const phoneTime = document.getElementById("phone-time");
    const lockTime = document.getElementById("lock-time");
    const lockDate = document.getElementById("lock-date");
    const brasiliaTime = new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    });
    const brasiliaDate = new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo",
      weekday: "long",
      day: "numeric",
      month: "long"
    });

    function updateBrasiliaClock() {
      const now = new Date();
      const timeText = brasiliaTime.format(now);
      const dateText = brasiliaDate.format(now);

      phoneTime.textContent = timeText;
      lockTime.textContent = timeText;
      lockDate.textContent = dateText.charAt(0).toUpperCase() + dateText.slice(1);
    }

    updateBrasiliaClock();
    window.setInterval(updateBrasiliaClock, 1000);
