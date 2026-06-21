// Custom cursor — reliable in FiveM CEF loading screen
// (system CSS cursor does not work in loadscreen CEF)
;(function () {
    const el = document.getElementById("custom-cursor")
    if (!el) return
    window.addEventListener("mousemove", (e) => {
        el.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`
    }, { passive: true })
})()


const config = window.LoadingConfig ?? {}
const background = document.getElementById("background")
const progressBar = document.getElementById("progress-bar")
const slideCounter = document.getElementById("slide-counter")
const title = document.querySelector(".panel h1")
const subtitle = document.getElementById("subtitle")
const audioToggleButton = document.getElementById("audio-toggle")
const audioMuteButton = document.getElementById("audio-mute")
const audioVolumeInput = document.getElementById("audio-volume")
const audioUnlockHint = document.getElementById("audio-unlock-hint")

if (title && config.uiTitle) {
    title.textContent = config.uiTitle
}

if (subtitle && config.uiSubtitle) {
    subtitle.textContent = config.uiSubtitle
}

const imageExtensions = ["jpg", "jpeg", "png", "webp", "gif"]
const maxAutoImages = Number(config.maxAutoImages ?? 30)
const initialVolume = Math.max(0, Math.min(1, Number(config.audio?.volume ?? 0.35)))
const indexBaseUrl = new URL("./", window.location.href)
const resolveAssetUrl = (relativePath) => new URL(relativePath, indexBaseUrl).toString()
const setSlideCounterText = (text) => {
    if (slideCounter) {
        slideCounter.textContent = text
    }
}
const setProgressBarWidth = (width) => {
    if (progressBar) {
        progressBar.style.width = width
    }
}

const audioState = {
    isPlaying: true,
    isMuted: false,
    volume: initialVolume,
    localAudio: null
}
let isAutoplayUnlockBound = false
let autoplayRetryTimer = null

const speakerSvg = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ffffff" d="M4 10.5a1 1 0 0 1 1-1h3.1l4.95-4.08A1 1 0 0 1 14.7 6.2v11.6a1 1 0 0 1-1.65.78L8.1 14.5H5a1 1 0 0 1-1-1v-3Z"/><path d="M17.1 9.2a4.1 4.1 0 0 1 0 5.6" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>`
const muteSvg = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ffffff" d="M4 10.5a1 1 0 0 1 1-1h3.1l4.95-4.08A1 1 0 0 1 14.7 6.2v11.6a1 1 0 0 1-1.65.78L8.1 14.5H5a1 1 0 0 1-1-1v-3Z"/></svg>`
const setAudioUnlockHintVisible = (visible) => {
    if (!audioUnlockHint) {
        return
    }
    audioUnlockHint.classList.toggle("visible", visible)
}

const updateControlUi = () => {
    if (audioToggleButton) {
        audioToggleButton.textContent = audioState.isPlaying ? "❚❚" : "▶"
    }
    if (audioMuteButton) {
        audioMuteButton.innerHTML = audioState.isMuted ? muteSvg : speakerSvg
    }
    if (audioVolumeInput) {
        // If muted, visually show slider at 0 — actual volume remains unchanged
        const displayPercent = audioState.isMuted ? 0 : Math.round(audioState.volume * 100)
        audioVolumeInput.value = String(displayPercent)
        audioVolumeInput.style.setProperty("--volume-progress", `${displayPercent}%`)
    }
}

const setAudioVolume = (volume) => {
    const clampedVolume = Math.max(0, Math.min(1, volume))
    audioState.volume = clampedVolume

    if (audioState.localAudio) {
        audioState.localAudio.volume = clampedVolume
    }

    updateControlUi()
}

const setAudioMuted = (muted) => {
    audioState.isMuted = muted

    if (audioState.localAudio) {
        audioState.localAudio.muted = muted
    }

    updateControlUi()
}

const tryPlayAudio = async (audio) => {
    try {
        await audio.play()
        return true
    } catch {
        return false
    }
}

const clearAutoplayRetryTimer = () => {
    if (!autoplayRetryTimer) {
        return
    }
    window.clearTimeout(autoplayRetryTimer)
    autoplayRetryTimer = null
}

const scheduleAutoplayRetry = (audio) => {
    if (autoplayRetryTimer || !audioState.isPlaying || audioState.localAudio !== audio) {
        return
    }

    autoplayRetryTimer = window.setTimeout(async () => {
        autoplayRetryTimer = null
        if (!audioState.isPlaying || audioState.localAudio !== audio) {
            return
        }

        // Normal attempt
        const started = await tryPlayAudio(audio)
        if (started) {
            audio.muted = audioState.isMuted
            return
        }

        // Muted attempt → unmute
        audio.muted = true
        const startedMuted = await tryPlayAudio(audio)
        if (startedMuted) {
            audio.muted = audioState.isMuted
            return
        }

        scheduleAutoplayRetry(audio)
    }, 250)
}

const setAudioPlaying = async (playing) => {
    audioState.isPlaying = playing

    if (audioState.localAudio) {
        if (playing) {
            const started = await tryPlayAudio(audioState.localAudio)
            if (started) {
                audioState.localAudio.muted = audioState.isMuted
                clearAutoplayRetryTimer()
            } else {
                // Try muted → unmute trick
                audioState.localAudio.muted = true
                const startedMuted = await tryPlayAudio(audioState.localAudio)
                if (startedMuted) {
                    audioState.localAudio.muted = audioState.isMuted
                    clearAutoplayRetryTimer()
                } else {
                    scheduleAutoplayRetry(audioState.localAudio)
                }
            }
        } else {
            audioState.localAudio.pause()
            clearAutoplayRetryTimer()
        }
    }

    updateControlUi()
}

const bindControlEvents = () => {
    if (audioToggleButton) {
        audioToggleButton.addEventListener("click", async () => {
            await setAudioPlaying(!audioState.isPlaying)
        })
    }

    if (audioMuteButton) {
        audioMuteButton.addEventListener("click", () => {
            setAudioMuted(!audioState.isMuted)
        })
    }

    if (audioVolumeInput) {
        audioVolumeInput.addEventListener("input", (event) => {
            const next = Number(event.target.value) / 100
            // If muted and user moves slider, automatically unmute
            if (audioState.isMuted && next > 0) {
                setAudioMuted(false)
            }
            setAudioVolume(next)
        })
    }

    window.addEventListener("keydown", async (event) => {
        const targetTag = event.target?.tagName ?? ""
        if (targetTag === "INPUT" || targetTag === "TEXTAREA" || targetTag === "SELECT") {
            return
        }

        const key = event.key.toLowerCase()
        if (key === " " || key === "k") {
            event.preventDefault()
            await setAudioPlaying(!audioState.isPlaying)
            return
        }

        if (key === "m") {
            event.preventDefault()
            setAudioMuted(!audioState.isMuted)
            return
        }

        if (key === "arrowup" || key === "+" || key === "=") {
            event.preventDefault()
            setAudioVolume(audioState.volume + 0.05)
            return
        }

        if (key === "arrowdown" || key === "-") {
            event.preventDefault()
            setAudioVolume(audioState.volume - 0.05)
        }
    })
}

const preloadImage = (src) =>
    new Promise((resolve) => {
        const img = new Image()
        img.onload = () => resolve(src)
        img.onerror = () => resolve(null)
        img.src = src
    })

const shuffleArray = (items) => {
    const shuffled = [...items]
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
}

const buildShuffledCycle = (items, previousLastItem = null) => {
    if (items.length <= 1) {
        return [...items]
    }

    const shuffled = shuffleArray(items)
    if (previousLastItem && shuffled[0] === previousLastItem) {
        const swapIndex = shuffled.findIndex((item) => item !== previousLastItem)
        if (swapIndex > 0) {
            ;[shuffled[0], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[0]]
        }
    }

    return shuffled
}


const resolveLocalTracks = async () => {
    const candidates = []
    const audioConfig = config.audio ?? {}

    if (audioConfig.localTrack) {
        candidates.push(audioConfig.localTrack)
    }

    if (Array.isArray(audioConfig.fallbackTracks)) {
        candidates.push(...audioConfig.fallbackTracks)
    }

    const unique = [...new Set(candidates)]
    return unique.map((file) => resolveAssetUrl(`assets/music/${file}`))
}

const bindAutoplayUnlock = () => {
    if (isAutoplayUnlockBound) {
        return
    }
    isAutoplayUnlockBound = true
    // No hint — silently wait for the first user event (mouse move, key, scroll...)
    // In FiveM CEF this triggers the loading engine automatically without conscious player action
    const events = ["pointerdown", "pointermove", "keydown", "wheel", "touchstart"]

    const onUnlock = async () => {
        if (!audioState.localAudio || !audioState.isPlaying) {
            return
        }

        // Normal attempt
        let started = await tryPlayAudio(audioState.localAudio)
        if (!started) {
            // Muted attempt → unmute
            audioState.localAudio.muted = true
            started = await tryPlayAudio(audioState.localAudio)
            if (started) {
                audioState.localAudio.muted = audioState.isMuted
            }
        }

        if (!started) {
            return
        }

        clearAutoplayRetryTimer()
        updateControlUi()

        for (const eventName of events) {
            window.removeEventListener(eventName, onUnlock)
        }
        isAutoplayUnlockBound = false
    }

    for (const eventName of events) {
        window.addEventListener(eventName, onUnlock, { passive: true })
    }
}


const startAudioWithRetry = async (audio) => {
    if (!audioState.isPlaying) {
        clearAutoplayRetryTimer()
        return true
    }

    // Always play muted — autoplay policy always allows this (CEF and browser)
    audio.muted = true
    const started = await tryPlayAudio(audio)
    if (started) {
        // Once audio is running, immediately set correct volume state
        audio.muted = audioState.isMuted
        clearAutoplayRetryTimer()
        return true
    }

    scheduleAutoplayRetry(audio)
    bindAutoplayUnlock()
    return false
}

const pickInitialPlaylistIndex = (playlist) => {
    if (playlist.length <= 1) {
        return 0
    }

    let lastTrack = ""
    try {
        lastTrack = window.localStorage.getItem("loading:last-track") ?? ""
    } catch {
        lastTrack = ""
    }

    const availableIndexes = playlist
        .map((track, index) => ({ track, index }))
        .filter((item) => item.track !== lastTrack)
        .map((item) => item.index)

    const indexes = availableIndexes.length > 0 ? availableIndexes : playlist.map((_, index) => index)
    const pickedIndex = indexes[Math.floor(Math.random() * indexes.length)]

    try {
        window.localStorage.setItem("loading:last-track", playlist[pickedIndex])
    } catch {
        undefined
    }

    return pickedIndex
}

const startLocalAudio = async () => {
    const tracks = await resolveLocalTracks()
    if (tracks.length === 0) return false

    const playlist = shuffleArray(tracks)
    let playlistIndex = pickInitialPlaylistIndex(playlist)
    const audio = new Audio(playlist[playlistIndex])
    audio.loop = false
    audio.autoplay = true   // CEF starts automatically once the file is loaded
    audio.preload = "auto"
    audio.playsInline = true
    audio.volume = audioState.volume
    audio.muted = true      // Muted autoplay is always allowed even without user gesture
    audioState.localAudio = audio

    audio.addEventListener("ended", async () => {
        playlistIndex = (playlistIndex + 1) % playlist.length
        audio.src = playlist[playlistIndex]
        audio.load()
        audio.volume = audioState.volume
        audio.muted = audioState.isMuted
        await startAudioWithRetry(audio)
    })

    if (!audioState.isPlaying) {
        updateControlUi()
        return true
    }

    await startAudioWithRetry(audio)
    updateControlUi()
    return true
}

const startAudio = async () => {
    await startLocalAudio()
}

const getLocalImageCandidates = () => {
    const generatedImages = []
    for (let i = 1; i <= maxAutoImages; i += 1) {
        for (const ext of imageExtensions) {
            generatedImages.push(resolveAssetUrl(`assets/images/${i}.${ext}`))
        }
    }

    const configuredImages = Array.isArray(config.imageFiles)
        ? config.imageFiles.map((image) => resolveAssetUrl(`assets/images/${image}`))
        : []

    return configuredImages.length > 0 ? configuredImages : generatedImages
}

const startSlideshow = async (sources) => {
    if (background) {
        background.style.opacity = "1"
        if (sources.length > 0) {
            background.style.backgroundImage = `url("${sources[0]}")`
        }
    }

    const resolved = await Promise.all(sources.map((src) => preloadImage(src)))
    const validImages = resolved.filter(Boolean)
    const slideshowImages = validImages.length > 0 ? validImages : sources

    if (slideshowImages.length === 0) {
        setSlideCounterText("0 / 0")
        setProgressBarWidth("100%")
        return
    }

    let cycle = buildShuffledCycle(slideshowImages)
    let index = 0
    const interval = Math.max(2500, Number(config.slideshowIntervalMs ?? 7000))
    const setSlide = (targetIndex) => {
        const current = cycle[targetIndex]
        background.style.backgroundImage = `url("${current}")`
        setSlideCounterText(`${targetIndex + 1} / ${slideshowImages.length}`)
        setProgressBarWidth(`${((targetIndex + 1) / slideshowImages.length) * 100}%`)
    }

    setSlide(index)
    setInterval(() => {
        index += 1
        if (index >= cycle.length) {
            const previousLastItem = cycle[cycle.length - 1]
            cycle = buildShuffledCycle(slideshowImages, previousLastItem)
            index = 0
        }
        setSlide(index)
    }, interval)
}

const startMedia = async () => {
    bindControlEvents()
    updateControlUi()
    setAudioVolume(initialVolume)

    const localSources = getLocalImageCandidates()
    const slideshowPromise = startSlideshow(localSources)
    await startAudio()
    await slideshowPromise
}

// FiveM sends NUI messages (loadProgress etc.) to the loading screen —
// the first such message acts as activation and unlocks audio in CEF
window.addEventListener("message", async (event) => {
    if (!audioState.localAudio) return
    if (audioState.localAudio.paused && audioState.isPlaying) {
        const started = await tryPlayAudio(audioState.localAudio)
        if (started) {
            audioState.localAudio.muted = audioState.isMuted
            clearAutoplayRetryTimer()
            updateControlUi()
        }
    }
})

startMedia()

