/**
 * Personalized Christmas Experience Controller
 * Crafted for Pranjal Vishwakarma from Prince Sharma.
 * Features:
 *   - 5-Scene 3D Winter Wonderland & Santa Storyboard
 *   - 3D Rotating Portrait Arrival + Interactive 3D Pointer Tilt & Spin
 *   - Festive Confetti Bursts & Procedural Personalized Keepsake Cards
 *   - Jingle Bells Custom MP3 Audio with Seamless First-Interaction Unlock
 */

(function () {
  "use strict";

  var cfg = window.CHRISTMAS_CONFIG;
  var themes = window.CHRISTMAS_THEMES || {};
  var themeKeys = Object.keys(themes);

  function $(id) {
    return document.getElementById(id);
  }

  var els = {
    sceneContainer: $("scene-container"),
    introOverlay: $("intro-overlay"),
    introRecipient: $("intro-recipient"),
    unwrapBtn: $("unwrap-btn"),
    caption: $("cinema-caption"),
    captionText: $("cinema-caption-text"),
    cutFade: $("scene-cut-fade"),
    sceneIndicator: $("scene-indicator"),
    sceneIndicatorText: $("scene-indicator-text"),
    audioHintChip: $("audio-hint-chip"),
    firstGiftPrompt: $("first-gift-prompt"),
    btnOpenFirstGift: $("btn-open-first-gift"),
    btnBackToScene: $("btn-back-to-scene"),
    btnOpenSecondGift: $("btn-open-second-gift"),
    secondGiftWrap: $("second-gift-wrap"),
    secondGiftIframe: $("second-gift-iframe"),
    secondGiftSceneContainer: $("second-gift-scene-container"),
    secondGiftTitle: $("second-gift-title"),
    btnBackFirstGift: $("btn-back-first-gift"),
    btnToggleRotate: $("btn-toggle-rotate"),
    wishWrap: $("wish-card-wrap"),
    wishYear: $("wish-year"),
    wishHeadline: $("wish-headline"),
    wishRecipient: $("wish-recipient"),
    wishMessage: $("wish-message"),
    wishSubnote: $("wish-subnote"),
    wishSender: $("wish-sender"),
    photoFrame: $("wish-photo-frame"),
    photoImg: $("wish-photo-img"),
    photoCaption: $("wish-photo-caption"),
    photo3dStage: $("photo-3d-stage"),
    photo3dCard: $("photo-3d-card"),
    btnSpinPhoto: $("btn-spin-photo"),
    controlBar: $("control-bar"),
    brandBadge: $("brand-badge"),
    brandBadgeText: $("brand-badge-text"),
    btnReplay: $("btn-replay"),
    btnAudio: $("btn-audio"),
    iconSoundOn: $("icon-sound-on"),
    iconSoundOff: $("icon-sound-off"),
    audioLabel: $("audio-label"),
    btnTheme: $("btn-theme"),
    themeLabel: $("theme-label"),
    btnCardToggle: $("btn-card-toggle"),
    fallback: $("webgl-fallback"),
  };

  var captionTimer = null;
  var cardVisible = false;
  var photoAnimating = false;

  // -----------------------------------------------------------------------
  // Festive Open-Source Confetti Helper
  // -----------------------------------------------------------------------
  function launchFestiveConfetti(intensity) {
    if (typeof window.confetti !== "function") return;
    try {
      var count = intensity === "big" ? 75 : 38;
      window.confetti({
        particleCount: count,
        spread: intensity === "big" ? 80 : 58,
        origin: { y: 0.56 },
        colors: ["#f5c973", "#6fd8ff", "#ffffff", "#ff6b7d"],
        disableForReducedMotion: true,
      });
    } catch (e) {}
  }

  // -----------------------------------------------------------------------
  // 3D Photo Arrival, Interactive Spin & Pointer Tilt
  // -----------------------------------------------------------------------
  function triggerPhoto3DArrival() {
    if (!els.photo3dCard) return;
    photoAnimating = true;
    els.photo3dCard.classList.remove("spinning", "arriving");
    els.photo3dCard.style.transform = "";
    void els.photo3dCard.offsetWidth; // Force reflow so animation replays cleanly
    els.photo3dCard.classList.add("arriving");
    setTimeout(function () {
      photoAnimating = false;
    }, 1950);
  }

  function triggerPhoto3DSpin() {
    if (!els.photo3dCard || photoAnimating) return;
    photoAnimating = true;
    els.photo3dCard.classList.remove("arriving", "spinning");
    els.photo3dCard.style.transform = "";
    void els.photo3dCard.offsetWidth;
    els.photo3dCard.classList.add("spinning");
    launchFestiveConfetti("mini");
    if (window.ChristmasAudio) {
      window.ChristmasAudio.unlock();
      window.ChristmasAudio.playTreeChime();
    }
    setTimeout(function () {
      if (els.photo3dCard) els.photo3dCard.classList.remove("spinning");
      photoAnimating = false;
    }, 1360);
  }

  function bindPhoto3DInteraction() {
    if (!els.photo3dStage || !els.photo3dCard) return;

    els.photo3dStage.addEventListener("pointermove", function (ev) {
      if (photoAnimating) return;
      var rect = els.photo3dStage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var nx = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      var ny = ((ev.clientY - rect.top) / rect.height) * 2 - 1;
      var rotY = nx * 16;
      var rotX = -ny * 14;
      els.photo3dCard.style.transform =
        "rotateX(" + rotX.toFixed(2) + "deg) rotateY(" + rotY.toFixed(2) + "deg) scale(1.02)";
    });

    els.photo3dStage.addEventListener("pointerleave", function () {
      if (photoAnimating) return;
      els.photo3dCard.style.transform = "";
    });

    els.photo3dStage.addEventListener("click", function (ev) {
      if (ev.target && ev.target.closest && ev.target.closest("#btn-spin-photo")) return;
      triggerPhoto3DSpin();
    });

    if (els.btnSpinPhoto) {
      els.btnSpinPhoto.addEventListener("click", function (ev) {
        ev.stopPropagation();
        triggerPhoto3DSpin();
      });
    }
  }

  // -----------------------------------------------------------------------
  // Bind Personalization Text & Photo Frame
  // -----------------------------------------------------------------------
  function applyConfigToDOM() {
    document.title = cfg.headline + " " + cfg.recipientName + " — From " + cfg.senderName;
    if (els.introRecipient) els.introRecipient.textContent = "For " + cfg.recipientName;
    if (els.wishYear) els.wishYear.textContent = cfg.year;
    if (els.wishHeadline) els.wishHeadline.textContent = cfg.headline;
    if (els.wishRecipient) els.wishRecipient.textContent = cfg.recipientName;
    if (els.wishMessage) els.wishMessage.textContent = cfg.message;
    if (els.wishSubnote) els.wishSubnote.textContent = cfg.subNote;
    if (els.wishSender) els.wishSender.textContent = cfg.senderName;
    if (els.brandBadgeText) els.brandBadgeText.textContent = cfg.brandName;

    if (cfg.photoUrl && els.photoFrame && els.photoImg) {
      els.photoImg.src = cfg.photoUrl;
      if (els.photoCaption) els.photoCaption.textContent = cfg.photoCaption || "";
      els.photoFrame.classList.remove("hidden");
    } else if (els.photoFrame) {
      els.photoFrame.classList.add("hidden");
    }

    if (els.secondGiftTitle) {
      els.secondGiftTitle.textContent = "Merry Christmas, " + cfg.recipientName + " 💙";
    }

    if (!cfg.features.showWatermark && els.brandBadge) {
      els.brandBadge.classList.add("hidden");
    }

    var activeTheme = themes[cfg.themePreset];
    if (activeTheme && els.themeLabel) {
      els.themeLabel.textContent = activeTheme.label.split(" ")[0];
    }
  }

  function showCaption() {}

  function setWishCardVisible(show) {
    cardVisible = Boolean(show);
    if (!els.wishWrap) return;
    if (cardVisible) {
      els.wishWrap.classList.add("visible");
      els.wishWrap.setAttribute("aria-hidden", "false");
      if (els.btnCardToggle) els.btnCardToggle.classList.add("active");
      triggerPhoto3DArrival();
    } else {
      els.wishWrap.classList.remove("visible");
      els.wishWrap.setAttribute("aria-hidden", "true");
      if (els.btnCardToggle) els.btnCardToggle.classList.remove("active");
    }
  }

  function setSceneBadge() {}

  function setFirstGiftPromptVisible(show) {
    if (!els.firstGiftPrompt) return;
    els.firstGiftPrompt.classList.toggle("hidden", !show);
  }

  var useIframeSecondGift = window.location.protocol !== "file:";

  function setSecondGiftVisible(show) {
    if (!els.secondGiftWrap) return;
    if (show) {
      els.secondGiftWrap.classList.add("visible");
      els.secondGiftWrap.setAttribute("aria-hidden", "false");
      if (window.ChristmasScene && typeof window.ChristmasScene.pause === "function") {
        window.ChristmasScene.pause();
      }
      if (useIframeSecondGift && els.secondGiftIframe) {
        els.secondGiftIframe.classList.remove("hidden");
        if (els.secondGiftSceneContainer) els.secondGiftSceneContainer.classList.add("hidden");
        if (!els.secondGiftIframe.getAttribute("src") || els.secondGiftIframe.getAttribute("src") === "about:blank") {
          els.secondGiftIframe.src = "second-gift.html";
        }
        if (els.btnToggleRotate) els.btnToggleRotate.textContent = "↻ Pause Rotation";
      } else if (window.ChristmasSecondGift && els.secondGiftSceneContainer) {
        els.secondGiftSceneContainer.classList.remove("hidden");
        if (els.secondGiftIframe) els.secondGiftIframe.classList.add("hidden");
        window.ChristmasSecondGift.init(els.secondGiftSceneContainer, cfg);
        window.ChristmasSecondGift.start();
      }
    } else {
      els.secondGiftWrap.classList.remove("visible");
      els.secondGiftWrap.setAttribute("aria-hidden", "true");
      if (els.secondGiftIframe) {
        els.secondGiftIframe.src = "about:blank";
        els.secondGiftIframe.classList.add("hidden");
      }
      if (window.ChristmasSecondGift) {
        window.ChristmasSecondGift.pause();
      }
      if (window.ChristmasScene && typeof window.ChristmasScene.resume === "function") {
        window.ChristmasScene.resume();
      }
    }
  }

  function openFirstGift() {
    setFirstGiftPromptVisible(false);
    setSecondGiftVisible(false);
    if (els.firstGiftPrompt) els.firstGiftPrompt.classList.remove("full-view-mode");
    if (window.ChristmasScene && typeof window.ChristmasScene.hideFullView === "function") {
      window.ChristmasScene.hideFullView();
    }
    setSceneBadge("First Gift · Merry Christmas");
    if (window.ChristmasAudio) {
      window.ChristmasAudio.unlock();
      window.ChristmasAudio.playStarFlourish();
    }
    setWishCardVisible(true);
    launchFestiveConfetti("big");
  }

  function openSecondGift() {
    setWishCardVisible(false);
    setFirstGiftPromptVisible(false);
    setSceneBadge("Second Gift · Little Wishes");
    if (window.ChristmasAudio) {
      window.ChristmasAudio.unlock();
      window.ChristmasAudio.playTreeChime();
    }
    setSecondGiftVisible(true);
    launchFestiveConfetti("mini");
  }

  function backToFirstGift() {
    setSecondGiftVisible(false);
    setSceneBadge("First Gift · Merry Christmas");
    setWishCardVisible(true);
  }

  function backToFirstGiftPrompt() {
    setWishCardVisible(false);
    setSecondGiftVisible(false);
    setSceneBadge("Scene 6 · First Gift");
    if (els.firstGiftPrompt) els.firstGiftPrompt.classList.add("full-view-mode");
    if (window.ChristmasScene && typeof window.ChristmasScene.showFullView === "function") {
      window.ChristmasScene.showFullView();
    }
    setFirstGiftPromptVisible(true);
  }

  // -----------------------------------------------------------------------
  // 5-Scene Cinematic Storyboard Cues
  // -----------------------------------------------------------------------
  function handleTimelineCue(cue) {
    if (cue === "scene1_tree") {
      setSceneBadge("Scene 1 · Growing the Tree");
      showCaption("Watch the Christmas magic come to life…", 4200);
    } else if (cue === "tree_lights_on") {
      showCaption("Let the lights awaken the winter night", 2600);
      if (window.ChristmasAudio) window.ChristmasAudio.playTreeChime();
    } else if (cue === "star_ignite") {
      if (window.ChristmasAudio) window.ChristmasAudio.playStarFlourish();
    } else if (cue === "scene2_full_tree") {
      setSceneBadge("Scene 2 · The Christmas Tree");
      showCaption("Behold the magic glowing bright", 2800);
    } else if (cue === "scene3_santa") {
      if (cfg.features.showSanta) {
        setSceneBadge("Scene 3 · Here Comes Santa!");
        showCaption("Look up… Santa is landing outside the house!", 5400);
        if (window.ChristmasAudio) window.ChristmasAudio.playSleighBells();
      }
    } else if (cue === "santa_landed") {
      showCaption("Santa has arrived at the cozy cabin!", 2200);
    } else if (cue === "scene4_door_delivery") {
      setSceneBadge("Scene 4 · Gifts at the Door");
      showCaption("Leaving gifts right at your doorstep…", 3400);
    } else if (cue === "gifts_placed_chime") {
      if (window.ChristmasAudio) window.ChristmasAudio.playStarFlourish();
      showCaption("Special Christmas wishes delivered with love!", 2600);
    } else if (cue === "scene5_door_open") {
      setSceneBadge("Scene 5 · A Magical Surprise");
      showCaption("Someone opens the door to Christmas joy…", 4200);
      if (window.ChristmasAudio) window.ChristmasAudio.playSleighBells();
    } else if (cue === "fireworks_start") {
      showCaption("Farewell, Santa! Merry Christmas!", 2800);
    } else if (cue === "scene5_wish") {
      if (els.caption) els.caption.classList.remove("show");
      setSceneBadge("Scene 6 · First Gift");
      setWishCardVisible(false);
      setFirstGiftPromptVisible(true);
    }
  }

  // -----------------------------------------------------------------------
  // Launch / Replay Experience
  // -----------------------------------------------------------------------
  function beginExperience() {
    if (els.introOverlay) els.introOverlay.classList.add("fade-out");
    setWishCardVisible(false);
    setFirstGiftPromptVisible(false);
    setSecondGiftVisible(false);
    if (els.firstGiftPrompt) els.firstGiftPrompt.classList.remove("full-view-mode");
    if (window.ChristmasScene && typeof window.ChristmasScene.hideFullView === "function") {
      window.ChristmasScene.hideFullView();
    }
    if (els.controlBar) els.controlBar.classList.remove("hidden");
    if (els.brandBadge && cfg.features.showWatermark) {
      els.brandBadge.classList.remove("hidden");
    }
    if (window.ChristmasScene) {
      window.ChristmasScene.startExperience();
    }
  }

  function replayExperience() {
    if (captionTimer) clearTimeout(captionTimer);
    if (els.caption) els.caption.classList.remove("show");
    if (els.cutFade) els.cutFade.classList.remove("active");
    setSceneBadge("");
    setWishCardVisible(false);
    setFirstGiftPromptVisible(false);
    setSecondGiftVisible(false);
    if (els.firstGiftPrompt) els.firstGiftPrompt.classList.remove("full-view-mode");
    if (window.ChristmasScene && typeof window.ChristmasScene.hideFullView === "function") {
      window.ChristmasScene.hideFullView();
    }
    if (window.ChristmasAudio) {
      window.ChristmasAudio.unlock();
      window.ChristmasAudio.resetMelody();
    }
    if (window.ChristmasScene) {
      window.ChristmasScene.replay();
    }
  }

  function syncAudioUI(isMuted) {
    if (!els.btnAudio) return;
    els.btnAudio.setAttribute("aria-pressed", String(!isMuted));
    if (els.iconSoundOn) els.iconSoundOn.classList.toggle("hidden", isMuted);
    if (els.iconSoundOff) els.iconSoundOff.classList.toggle("hidden", !isMuted);
    if (els.audioLabel) els.audioLabel.textContent = isMuted ? "Muted" : "Sound";
  }

  function hideAudioHint() {
    if (els.audioHintChip) els.audioHintChip.classList.add("hidden");
  }

  function bindEvents() {
    if (els.unwrapBtn) els.unwrapBtn.addEventListener("click", beginExperience);
    if (els.btnOpenFirstGift) els.btnOpenFirstGift.addEventListener("click", openFirstGift);
    if (els.btnBackToScene) els.btnBackToScene.addEventListener("click", backToFirstGiftPrompt);
    if (els.btnOpenSecondGift) els.btnOpenSecondGift.addEventListener("click", openSecondGift);
    if (els.btnBackFirstGift) els.btnBackFirstGift.addEventListener("click", backToFirstGift);
    if (els.btnToggleRotate) {
      els.btnToggleRotate.addEventListener("click", function () {
        if (useIframeSecondGift && els.secondGiftIframe && els.secondGiftIframe.contentWindow) {
          els.secondGiftIframe.contentWindow.postMessage({ type: "toggle-rotate" }, "*");
          return;
        }
        if (!window.ChristmasSecondGift) return;
        var rotating = window.ChristmasSecondGift.toggleRotate();
        els.btnToggleRotate.textContent = rotating ? "↻ Pause Rotation" : "↻ Resume Rotation";
      });
    }
    window.addEventListener("message", function (ev) {
      if (ev.data && ev.data.type === "rotate-state" && els.btnToggleRotate) {
        els.btnToggleRotate.textContent = ev.data.autoRotate ? "↻ Pause Rotation" : "↻ Resume Rotation";
      }
    });
    if (els.btnReplay) els.btnReplay.addEventListener("click", replayExperience);

    if (els.audioHintChip) {
      els.audioHintChip.addEventListener("click", function () {
        if (window.ChristmasAudio) {
          window.ChristmasAudio.unlock();
          if (window.ChristmasAudio.muted) {
            syncAudioUI(window.ChristmasAudio.toggleMute());
          }
        }
        hideAudioHint();
      });
    }

    if (els.btnAudio) {
      els.btnAudio.addEventListener("click", function () {
        if (!window.ChristmasAudio) return;
        window.ChristmasAudio.unlock();
        syncAudioUI(window.ChristmasAudio.toggleMute());
        hideAudioHint();
      });
    }

    if (els.btnTheme) {
      els.btnTheme.addEventListener("click", function () {
        if (!themeKeys.length) return;
        var nextIdx = (themeKeys.indexOf(cfg.themePreset) + 1) % themeKeys.length;
        var nextKey = themeKeys[nextIdx];
        if (window.ChristmasScene) window.ChristmasScene.applyTheme(nextKey);
        var label = themes[nextKey] ? themes[nextKey].label.split(" ")[0] : "Theme";
        if (els.themeLabel) els.themeLabel.textContent = label;
      });
    }

    if (els.btnCardToggle) {
      els.btnCardToggle.addEventListener("click", function () {
        if (cardVisible) {
          setWishCardVisible(false);
          setSecondGiftVisible(false);
        } else {
          openFirstGift();
        }
      });
    }

    bindPhoto3DInteraction();

    // Minimal keyboard shortcuts
    window.addEventListener("keydown", function (ev) {
      var k = ev.key.toLowerCase();
      if (k === "r") replayExperience();
      else if (k === "m" && window.ChristmasAudio) {
        window.ChristmasAudio.unlock();
        syncAudioUI(window.ChristmasAudio.toggleMute());
        hideAudioHint();
      } else if (k === "c") {
        if (cardVisible) setWishCardVisible(false);
        else openFirstGift();
      } else if (k === "h") {
        document.body.classList.toggle("ui-hidden");
      }
    });
  }

  function bootScene(attempt) {
    if (!window.THREE) {
      if ((attempt || 0) < 40) {
        setTimeout(function () {
          bootScene((attempt || 0) + 1);
        }, 120);
        return;
      }
      if (els.fallback) els.fallback.classList.remove("hidden");
      return;
    }

    try {
      window.ChristmasAudio.init(cfg);
      window.ChristmasAudio.onAudioActive(hideAudioHint);
      window.ChristmasScene.init(els.sceneContainer, cfg, handleTimelineCue);
      beginExperience();
    } catch (err) {
      console.error("Christmas scene initialization failed:", err);
      if (els.fallback) els.fallback.classList.remove("hidden");
    }
  }

  // Unlock Web Audio + custom Jingle Bells MP3 on first real user gesture
  function unlockAudioOnce() {
    if (window.ChristmasAudio) {
      window.ChristmasAudio.unlock();
    }
  }
  window.addEventListener("pointerdown", unlockAudioOnce, { once: true, passive: true });
  window.addEventListener("keydown", unlockAudioOnce, { once: true, passive: true });

  document.addEventListener("DOMContentLoaded", function () {
    applyConfigToDOM();
    bindEvents();
    bootScene(0);
  });
})();
