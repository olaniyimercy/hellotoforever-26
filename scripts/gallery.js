/* =========================================
   HELLOLOVE'26 - WEDDING GALLERY
========================================= */

(() => {
  const BUCKET = "wedding-photos";
  const FOLDER = "guest-uploads";

  const grid = document.querySelector("#gallery-grid");
  const status = document.querySelector("#gallery-status");

  const lightbox = document.querySelector("#gallery-lightbox");
  const lightboxImage = document.querySelector("#gallery-lightbox-image");

  const closeButton = document.querySelector("#gallery-close");
  const prevButton = document.querySelector("#gallery-prev");
  const nextButton = document.querySelector("#gallery-next");

  const config = window.HELLOLOVE_SUPABASE;

  if (!window.supabase || !config?.url || !config?.anonKey) {
    status.textContent = "Gallery configuration is missing.";
    console.error("Supabase configuration or library is missing.");
    return;
  }

  const supabaseClient = window.supabase.createClient(
    config.url,
    config.anonKey,
  );

  let photos = [];
  let currentIndex = 0;

  // LOAD ALL UPLOADED PHOTOS
  async function loadGallery() {
    status.textContent = "Loading wedding photos...";

    try {
      const { data, error } = await supabaseClient
        .from("wedding_photos")
        .select("guest_name, file_path, created_at")
        .order("created_at", { ascending: false });

      if (error) throw error;

      photos = (data || []).map((photo) => {
        const { data: imageData } = supabaseClient.storage
          .from(BUCKET)
          .getPublicUrl(photo.file_path);

        return {
          url: imageData.publicUrl,
          guestName: photo.guest_name,
        };
      });

      renderGallery();
    } catch (error) {
      console.error("Gallery loading error:", error);
      status.textContent = "Unable to load wedding photos.";
    }
  }

  // DISPLAY PHOTOS
  function renderGallery() {
    grid.innerHTML = "";

    if (!photos.length) {
      status.textContent = "No wedding photos have been uploaded yet.";
      return;
    }

    status.textContent = `${photos.length} wedding memories`;

    photos.forEach((photo, index) => {
      const card = document.createElement("figure");
      const image = document.createElement("img");
      const caption = document.createElement("figcaption");

      image.src = photo.url;
      image.alt = `Wedding memory shared by ${photo.guestName}`;
      image.className = "gallery-photo";
      image.loading = "lazy";

      caption.textContent = `Shared by ${photo.guestName}`;
      caption.className = "gallery-caption";

      image.addEventListener("click", () => {
        openLightbox(index);
      });

      card.append(image, caption);
      grid.appendChild(card);
    });
  }

  // OPEN LIGHTBOX
  function openLightbox(index) {
    currentIndex = index;

    lightboxImage.src = photos[currentIndex].url;
    lightbox.classList.add("active");
    lightbox.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";
  }

  // CLOSE LIGHTBOX
  function closeLightbox() {
    lightbox.classList.remove("active");
    lightbox.setAttribute("aria-hidden", "true");

    lightboxImage.src = "";
    document.body.style.overflow = "";
  }

  // NEXT PHOTO
  function nextPhoto() {
    if (!photos.length) return;

    currentIndex = (currentIndex + 1) % photos.length;
    lightboxImage.src = photos[currentIndex].url;
  }

  // PREVIOUS PHOTO
  function previousPhoto() {
    if (!photos.length) return;

    currentIndex = (currentIndex - 1 + photos.length) % photos.length;
    lightboxImage.src = photos[currentIndex].url;
  }

  closeButton.addEventListener("click", closeLightbox);
  nextButton.addEventListener("click", nextPhoto);
  prevButton.addEventListener("click", previousPhoto);

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (!lightbox.classList.contains("active")) return;

    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowRight") nextPhoto();
    if (event.key === "ArrowLeft") previousPhoto();
  });

  // INITIALIZE GALLERY
  loadGallery();
})();
