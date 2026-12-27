(() => {
  "use strict";

  /* =========================================
     1. HELPERS
  ========================================= */

  const $ = (selector, root = document) => root.querySelector(selector);

  const $$ = (selector, root = document) => [
    ...root.querySelectorAll(selector),
  ];

  const esc = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[char],
    );

  /* =========================================
     2. SUPABASE CONNECTION
  ========================================= */

  const PHOTO_BUCKET = "wedding-photos";

  let supabaseClient = null;

  try {
    const config = window.HELLOLOVE_SUPABASE;

    if (window.supabase?.createClient && config?.url && config?.anonKey) {
      supabaseClient = window.supabase.createClient(config.url, config.anonKey);
    } else {
      console.error("Supabase configuration or library is missing.");
    }
  } catch (error) {
    console.error("Supabase initialization failed:", error);
  }

  /* =========================================
     3. TOAST NOTIFICATIONS
  ========================================= */

  let toastTimer = null;

  const toast = (message) => {
    const element = $("#toast");

    if (!element) return;

    element.textContent = message;
    element.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
      element.classList.remove("show");
    }, 2600);
  };

  /* =========================================
     4. WEDDING COUNTDOWN & COUNT-UP
  ========================================= */

  const WEDDING = new Date("2026-12-20T13:00:00+01:00");

  const statusEl = $("#status-title");

  const countdownEls = {
    days: $("#countdown-days"),
    hours: $("#countdown-hours"),
    minutes: $("#countdown-minutes"),
    seconds: $("#countdown-seconds"),
  };

  const updateNumber = (element, value) => {
    if (!element) return;

    element.textContent = String(value).padStart(2, "0");
  };

  const tick = () => {
    const now = Date.now();
    const difference = now - WEDDING.getTime();

    // BEFORE THE WEDDING
    if (difference < 0) {
      const remaining = Math.abs(difference);

      const days = Math.floor(remaining / 86400000);
      const hours = Math.floor((remaining % 86400000) / 3600000);
      const minutes = Math.floor((remaining % 3600000) / 60000);
      const seconds = Math.floor((remaining % 60000) / 1000);

      updateNumber(countdownEls.days, days);
      updateNumber(countdownEls.hours, hours);
      updateNumber(countdownEls.minutes, minutes);
      updateNumber(countdownEls.seconds, seconds);

      if (statusEl) {
        statusEl.textContent = "Counting down to forever";
        statusEl.classList.remove("just-married");
      }

      return;
    }

    // AFTER THE WEDDING: COUNT UP
    const days = Math.floor(difference / 86400000);
    const hours = Math.floor((difference % 86400000) / 3600000);
    const minutes = Math.floor((difference % 3600000) / 60000);
    const seconds = Math.floor((difference % 60000) / 1000);

    updateNumber(countdownEls.days, days);
    updateNumber(countdownEls.hours, hours);
    updateNumber(countdownEls.minutes, minutes);
    updateNumber(countdownEls.seconds, seconds);

    if (statusEl) {
      statusEl.textContent = "And So, Forever Begins!";
      statusEl.classList.add("just-married");
    }
  };

  tick();
  setInterval(tick, 1000);

  /* =========================================
     5. STORY SLIDER
  ========================================= */

  const track = $("#story-track");
  const viewport = $("#story-viewport");
  const tabs = $$(".tab");
  const hint = $("#story-hint");

  let idx = 0;

  const go = (index) => {
    if (!track) return;

    const maxIndex = Math.max(0, tabs.length - 1);

    idx = Math.max(0, Math.min(maxIndex, index));

    track.style.transform = `translateX(${-idx * 100}%)`;

    tabs.forEach((tab, index) => {
      tab.classList.toggle("is-active", index === idx);
    });

    if (hint) {
      hint.textContent =
        idx === 0
          ? "Tap or drag ← for his words"
          : "Tap or drag → for her words";
    }
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      go(Number(tab.dataset.tab) || 0);
    });
  });

  hint?.addEventListener("click", () => {
    go(idx ? 0 : 1);
  });

  if (viewport && track) {
    let startX = null;
    let dx = 0;

    viewport.addEventListener("pointerdown", (event) => {
      if (event.target.closest("button, a")) return;

      startX = event.clientX;
      dx = 0;

      viewport.classList.add("dragging");

      viewport.setPointerCapture?.(event.pointerId);
    });

    viewport.addEventListener("pointermove", (event) => {
      if (startX === null) return;

      dx = event.clientX - startX;

      track.style.transform = `translateX(calc(${-idx * 100}% + ${dx}px))`;
    });

    const endDrag = () => {
      if (startX === null) return;

      viewport.classList.remove("dragging");

      if (dx < -60) {
        go(idx + 1);
      } else if (dx > 60) {
        go(idx - 1);
      } else {
        go(idx);
      }

      startX = null;
      dx = 0;
    };

    viewport.addEventListener("pointerup", endDrag);
    viewport.addEventListener("pointercancel", endDrag);
  }

  /* =========================================
     6. WEDDING PARTY
  ========================================= */

  const party = [
    {
      role: "Maid of Honour",
      name: "Abigail",
      photo: "images/abigeal maid.png",
    },
    {
      role: "Bridesmaid",
      name: "Oluwaseun",
      photo: "images/seun.jpg",
    },
    {
      role: "Bridesmaid",
      name: "Odunayo",
      photo: "images/odunayo.png",
    },
    {
      role: "Bridesmaid",
      name: "Aishat",
      photo: "images/aishat.png",
    },
    {
      role: "Bridesmaid",
      name: "Ruth",
      photo: "images/ruth.png",
    },
    {
      role: "Bridesmaid",
      name: "Abigail",
      photo: "images/abigial(2).png",
    },
    {
      role: "Bridesmaid",
      name: "Tomisin",
      photo: "images/tomisin.png",
    },
    {
      role: "Best Man",
      name: "Coming soon",
    },
    {
      role: "Best Man",
      name: "Coming soon",
    },
    {
      role: "Best Man",
      name: "Coming soon",
    },
    {
      role: "Best Man",
      name: "Coming soon",
    },
  ];

  const partyScroller = $("#party-scroller");

  if (partyScroller) {
    partyScroller.innerHTML = party
      .map(
        ({ role, name, photo }) => `
          <div class="party-item">
            <div class="party-card">
              ${
                photo
                  ? `<img src="${esc(photo)}" alt="${esc(name)}" class="party-photo" loading="lazy" />`
                  : `<div class="party-photo party-photo-placeholder" aria-hidden="true"></div>`
              }
              <p class="party-role">${esc(role)}</p>
              <p class="party-name">${esc(name)}</p>
            </div>
          </div>
        `,
      )
      .join("");
  }

  /* =========================================
     7. WISHES WALL
  ========================================= */

  const seed = [];

  const wishCard = (wish) => `
    <div class="wish">
      <p>“${esc(wish.message)}”</p>
      <span>${esc(wish.name)}</span>
    </div>
  `;

  const renderWishes = (wishes = []) => {
    const all = [...wishes, ...seed];

    const half = Math.ceil(all.length / 2);

    const rows = [all.slice(0, half), all.slice(half)];

    ["#wishes-row-1", "#wishes-row-2"].forEach((selector, index) => {
      const container = $(selector);

      if (!container) return;

      const html = rows[index].map(wishCard).join("");

      container.innerHTML = html;
    });
  };

  const loadWishes = async () => {
    if (!supabaseClient) {
      renderWishes([]);
      return;
    }

    try {
      const { data, error } = await supabaseClient
        .from("wishes")
        .select("name, message, created_at")
        .order("created_at", { ascending: false });

      if (error) throw error;

      renderWishes(data || []);
    } catch (error) {
      console.error("Could not load wishes:", error.message);
      renderWishes([]);
    }
  };

  loadWishes();

  /* =========================================
     8. ACCESSIBLE MODALS
  ========================================= */

  let lastFocusedElement = null;

  const open = (selector, trigger = document.activeElement) => {
    const modal = $(selector);

    if (!modal) {
      console.warn(`Modal not found: ${selector}`);
      return;
    }

    lastFocusedElement = trigger;

    modal.removeAttribute("inert");
    modal.setAttribute("aria-hidden", "false");
    modal.classList.add("open");

    const firstFocusable = modal.querySelector(
      "button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href]",
    );

    firstFocusable?.focus();
  };

  const closeModal = (modal) => {
    if (!modal || !modal.classList.contains("open")) return;

    const shouldRestoreFocus = modal.contains(document.activeElement);

    if (shouldRestoreFocus) {
      document.activeElement.blur();
    }

    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    modal.setAttribute("inert", "");

    if (shouldRestoreFocus && lastFocusedElement?.isConnected) {
      lastFocusedElement.focus();
    }
  };

  const closeAll = () => {
    $$(".modal.open").forEach(closeModal);
  };

  $$("[data-open-upload]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      open("#upload-modal", button);
    });
  });

  $$("[data-open-wish]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      open("#wish-modal", button);
    });
  });

  $$("[data-open-qr]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();

      const qrImage = $("#qr-img");

      if (qrImage) {
        qrImage.src =
          "https://api.qrserver.com/v1/create-qr-code/?size=240x240&color=036aa3&data=" +
          encodeURIComponent(location.href.split("#")[0] + "#captures");
      }

      open("#qr-modal", button);
    });
  });

  $$(".modal").forEach((modal) => {
    modal.addEventListener("click", (event) => {
      if (
        event.target === modal ||
        (event.target instanceof Element &&
          event.target.closest("[data-close]"))
      ) {
        closeModal(modal);
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeAll();
    }
  });

  /* =========================================
     9. SUBMIT WEDDING WISH
  ========================================= */

  const wishForm = $("#wish-form");

  wishForm?.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!supabaseClient) {
      toast("Connection unavailable. Please try again later.");
      return;
    }

    const form = event.currentTarget;
    const submitButton = form.querySelector('[type="submit"]');

    const formData = new FormData(form);

    const name = String(formData.get("name") || "").trim();
    const message = String(formData.get("msg") || "").trim();

    if (!name || !message) {
      toast("Please enter your name and wish.");
      return;
    }

    if (submitButton) submitButton.disabled = true;

    try {
      const { error } = await supabaseClient
        .from("wishes")
        .insert([{ name, message }]);

      if (error) throw error;

      await loadWishes();

      form.reset();
      closeAll();

      toast("Your wish is on the wall");
    } catch (error) {
      console.error("Wish submission failed:", error);

      toast("Unable to submit your wish. Please try again.");
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });

  /* =========================================
     10. WEDDING PHOTO UPLOAD
  ========================================= */

  const uploadInput = $("#upload-input");
  const uploadPreview = $("#upload-preview");
  const uploadButton = $("#upload-button");
  const uploadStatus = $("#upload-hint");
  const uploadGuestName = $("#upload-guest-name");

  let selectedPhotos = [];
  let previewUrls = [];

  const MAX_PHOTOS = 20;

  const ALLOWED_TYPES = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };

  const clearPhotoPreviews = () => {
    previewUrls.forEach((url) => {
      URL.revokeObjectURL(url);
    });

    previewUrls = [];

    if (uploadPreview) {
      uploadPreview.innerHTML = "";
    }
  };

  const showPhotoPreviews = () => {
    clearPhotoPreviews();

    if (!uploadPreview) return;

    selectedPhotos.forEach((file) => {
      const image = document.createElement("img");
      const url = URL.createObjectURL(file);

      previewUrls.push(url);

      image.src = url;
      image.alt = "Selected wedding photo";

      uploadPreview.appendChild(image);
    });
  };

  uploadInput?.addEventListener("change", (event) => {
    const files = Array.from(event.target.files || []);

    if (files.length > MAX_PHOTOS) {
      selectedPhotos = [];
      uploadInput.value = "";
      clearPhotoPreviews();

      toast(`You can upload a maximum of ${MAX_PHOTOS} photos.`);
      return;
    }

    const invalidFile = files.find((file) => !ALLOWED_TYPES[file.type]);

    if (invalidFile) {
      selectedPhotos = [];
      uploadInput.value = "";
      clearPhotoPreviews();

      toast("Only JPG, PNG and WebP images are allowed.");
      return;
    }

    selectedPhotos = files;

    showPhotoPreviews();

    if (selectedPhotos.length) {
      toast(
        `${selectedPhotos.length} photo${selectedPhotos.length > 1 ? "s" : ""} ready to share`,
      );
    }

    if (uploadStatus) {
      uploadStatus.textContent = "";
    }
  });

  /* =========================================
     11. LOAD PHOTOS FROM SUPABASE
  ========================================= */

  const loadWeddingPhotos = async () => {
    const gallery = $(".mosaic");

    if (!gallery || !supabaseClient) return;

    try {
      const { data, error } = await supabaseClient.storage
        .from(PHOTO_BUCKET)
        .list("guest-uploads", {
          limit: 100,
          sortBy: {
            column: "created_at",
            order: "desc",
          },
        });

      if (error) throw error;

      gallery
        .querySelectorAll(".guest-uploaded-photo")
        .forEach((image) => image.remove());

      (data || [])
        .filter((file) => file.id && file.name && !file.name.startsWith("."))
        .forEach((file) => {
          const filePath = `guest-uploads/${file.name}`;

          const { data: publicData } = supabaseClient.storage
            .from(PHOTO_BUCKET)
            .getPublicUrl(filePath);

          if (!publicData?.publicUrl) return;

          const image = document.createElement("img");

          image.src = publicData.publicUrl;
          image.alt = "Guest wedding photo";
          image.className = "guest-uploaded-photo";
          image.loading = "lazy";
          image.dataset.guestPhoto = "true";

          gallery.appendChild(image);
        });
    } catch (error) {
      console.error("Could not load wedding photos:", error);
    }
  };

  /* =========================================
     12. UPLOAD PHOTOS TO SUPABASE
  ========================================= */

  const createFileId = () => {
    if (window.crypto?.randomUUID) {
      return window.crypto.randomUUID();
    }

    return Date.now().toString(36) + Math.random().toString(36).slice(2);
  };

  uploadButton?.addEventListener("click", async () => {
    const guestName = uploadGuestName?.value.trim() || "";

    if (!guestName) {
      if (uploadStatus) {
        uploadStatus.textContent = "Please enter your name.";
      }

      uploadGuestName?.focus();
      return;
    }

    if (!supabaseClient) {
      toast("Photo service is unavailable. Please try again later.");
      return;
    }

    if (!selectedPhotos.length) {
      toast("Please select photos first.");
      return;
    }

    uploadButton.disabled = true;

    const originalButtonText = uploadButton.textContent;
    uploadButton.textContent = "Uploading...";

    if (uploadStatus) {
      uploadStatus.textContent = "Uploading your photos. Please wait...";
    }

    let successfulUploads = 0;
    const failedPhotos = [];

    try {
      for (let index = 0; index < selectedPhotos.length; index++) {
        const file = selectedPhotos[index];
        const extension = ALLOWED_TYPES[file.type];

        if (!extension) {
          failedPhotos.push(file);
          continue;
        }

        const fileName = `${createFileId()}.${extension}`;
        const filePath = `guest-uploads/${fileName}`;

        if (uploadStatus) {
          uploadStatus.textContent = `Uploading photo ${index + 1} of ${selectedPhotos.length}...`;
        }

        let storageUploadSucceeded = false;

        try {
          const { error: uploadError } = await supabaseClient.storage
            .from(PHOTO_BUCKET)
            .upload(filePath, file, {
              contentType: file.type,
              upsert: false,
            });

          if (uploadError) throw uploadError;

          storageUploadSucceeded = true;

          const { error: detailsError } = await supabaseClient
            .from("wedding_photos")
            .insert([
              {
                guest_name: guestName,
                file_path: filePath,
              },
            ]);

          if (detailsError) throw detailsError;

          successfulUploads++;
        } catch (fileError) {
          console.error(`Could not upload ${file.name}:`, fileError);

          // Avoid leaving an image in Storage without its guest details.
          if (storageUploadSucceeded) {
            const { error: removeError } = await supabaseClient.storage
              .from(PHOTO_BUCKET)
              .remove([filePath]);

            if (removeError) {
              console.error("Could not remove incomplete upload:", removeError);
            }
          }

          failedPhotos.push(file);
        }
      }

      selectedPhotos = failedPhotos;

      if (successfulUploads > 0) {
        await loadWeddingPhotos();
      }

      if (failedPhotos.length === 0) {
        if (uploadInput) uploadInput.value = "";

        clearPhotoPreviews();

        if (uploadGuestName) uploadGuestName.value = "";

        if (uploadStatus) {
          uploadStatus.textContent =
            "Your photos have been uploaded successfully!";
        }

        toast("Your photos have been shared successfully.");

        closeAll();
      } else {
        showPhotoPreviews();

        if (uploadStatus) {
          uploadStatus.textContent = `${successfulUploads} uploaded. ${failedPhotos.length} failed. You can try sharing the failed photos again.`;
        }

        toast(`${successfulUploads} uploaded, ${failedPhotos.length} failed.`);
      }
    } catch (error) {
      console.error("Photo upload process failed:", error);

      toast("Photo upload failed. Please try again.");

      if (uploadStatus) {
        uploadStatus.textContent = "Upload failed. Please try again.";
      }
    } finally {
      uploadButton.disabled = false;
      uploadButton.textContent = originalButtonText || "Share photos";
    }
  });

  // Load existing guest photos when the page opens.
  loadWeddingPhotos();

  /* =========================================
     13. GALLERY LIGHTBOX
  ========================================= */

  const gallery = $(".mosaic");

  if (gallery) {
    const lightbox = document.createElement("div");

    lightbox.className = "modal lightbox";
    lightbox.setAttribute("aria-hidden", "true");
    lightbox.setAttribute("inert", "");

    lightbox.innerHTML = '<img alt="Wedding photo enlarged">';

    document.body.appendChild(lightbox);

    const closeLightbox = () => {
      lightbox.classList.remove("open");
      lightbox.setAttribute("aria-hidden", "true");
      lightbox.setAttribute("inert", "");
    };

    gallery.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;

      const image = event.target.closest("img");

      if (!image) return;

      const lightboxImage = $("img", lightbox);

      if (!lightboxImage) return;

      lightboxImage.src = image.currentSrc || image.src;

      lightbox.removeAttribute("inert");
      lightbox.setAttribute("aria-hidden", "false");
      lightbox.classList.add("open");
    });

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && lightbox.classList.contains("open")) {
        closeLightbox();
      }
    });
  }

  /* =========================================
     14. BACKGROUND MUSIC
  ========================================= */

  const audio = $("#bg-music");
  const musicButton = $("#music-btn");

  if (audio) {
    audio.volume = 0.5;
    audio.loop = true;
  }

  musicButton?.addEventListener("click", async () => {
    if (!audio) {
      toast("Music file could not be found.");
      return;
    }

    if (audio.paused) {
      try {
        await audio.play();

        musicButton.textContent = "II";
        musicButton.setAttribute("aria-label", "Pause music");
      } catch (error) {
        console.error("Music could not play:", error);

        toast("Unable to play music.");
      }
    } else {
      audio.pause();

      musicButton.textContent = "▶";
      musicButton.setAttribute("aria-label", "Play music");
    }
  });

  /* =========================================
     15. SCROLL REVEAL
  ========================================= */

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, observerInstance) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");

            observerInstance.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );

    $$(".reveal").forEach((element) => {
      observer.observe(element);
    });
  } else {
    $$(".reveal").forEach((element) => {
      element.classList.add("in");
    });
  }

  /* =========================================
     16. INITIAL ACCESSIBILITY STATE
  ========================================= */

  $$(".modal").forEach((modal) => {
    if (!modal.classList.contains("open")) {
      modal.setAttribute("aria-hidden", "true");
      modal.setAttribute("inert", "");
    }
  });

  console.log("HelloLove'26 initialized successfully");
})();
