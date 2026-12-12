const apps = [
      { name: "Mensagens", icon: "💬", title: "Mensagens", copy: "Suas conversas aparecem aqui.", cardTitle: "Nenhuma mensagem nova", cardText: "Esta tela é só uma prévia; nenhuma mensagem é enviada ou recebida." },
      { name: "Fotos", icon: "🌄", title: "Fotos", copy: "Um lugar para rever suas fotos e vídeos.", cardTitle: "Sua biblioteca", cardText: "Toque em uma foto para abri-la em tamanho maior.", images: [
        { src: "assets/foto-galeria.jpg", alt: "Primeira foto da galeria" },
        { src: "assets/foto-galeria-2.jpg", alt: "Segunda foto da galeria" }
      ] },
      { name: "Safari", icon: "🧭", title: "Safari", copy: "Uma prévia do navegador do iPhone.", cardTitle: "Navegar na internet", cardText: "Para manter esta demonstração simples, os links externos não estão ativados." },
      { name: "Música", icon: "🎵", title: "Música", copy: "Seus álbuns e playlists ficariam por aqui.", cardTitle: "Escolha uma música", cardText: "O player é ilustrativo e não reproduz áudio." },
      { name: "Mapas", icon: "🗺️", title: "Mapas", copy: "Veja como seria abrir o app Mapas.", cardTitle: "Sua próxima parada", cardText: "Esta demonstração não usa sua localização nem traça rotas." },
      { name: "Clima", icon: "☀️", title: "Clima", copy: "Uma olhada rápida na previsão do tempo.", cardTitle: "Clima da sua cidade", cardText: "A previsão não está conectada a dados em tempo real." },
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

    function openApp(app) {
      document.getElementById("app-title").textContent = app.title;
      document.getElementById("app-copy").textContent = app.copy;
      const appCard = document.getElementById("app-card");
      if (app.images) {
        const thumbnails = app.images.map(function (image, index) {
          return '<button class="photo-link" type="button" data-photo-src="' + image.src + '" data-photo-alt="' + image.alt + '" aria-label="Abrir foto ' + (index + 1) + ' em tamanho maior"><img src="' + image.src + '" alt="' + image.alt + '"></button>';
        }).join("");
        appCard.innerHTML = '<strong>' + app.cardTitle + '</strong><div class="photo-grid">' + thumbnails + '</div><span class="photo-hint">' + app.cardText + '</span>';
      } else {
        appCard.innerHTML = "<strong>" + app.cardTitle + "</strong>" + app.cardText;
      }
      showView(appView);
      document.getElementById("back-button").focus();
    }

    appCard.addEventListener("click", function (event) {
      const photoButton = event.target.closest(".photo-link");
      if (!photoButton) return;
      activePhotoButton = photoButton;
      const fullPhoto = photoViewer.querySelector("img");
      fullPhoto.src = photoButton.dataset.photoSrc;
      fullPhoto.alt = photoButton.dataset.photoAlt;
      photoViewer.classList.add("is-open");
      photoViewer.setAttribute("aria-hidden", "false");
      photoViewerClose.focus();
    });

    function closePhotoViewer() {
      photoViewer.classList.remove("is-open");
      photoViewer.setAttribute("aria-hidden", "true");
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
