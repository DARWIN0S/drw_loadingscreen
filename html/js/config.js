window.LoadingConfig = {
    // Interval between background images in the slideshow (in milliseconds)
    slideshowIntervalMs: 2500,
    
    // Maximum number of automatically generated images (1.png to maxAutoImages.png)
    maxAutoImages: 30,
    
    // Array of specific image filenames to use for the slideshow
    imageFiles: ["image1.png", "image2.png", "image3.png", "image4.png", "image5.png", "image6.png"],
    
    // Main title displayed on the loading screen
    uiTitle: "Connecting to the server",
    
    // Subtitle displayed below the main title
    uiSubtitle: "Loading map, scripts, and player data",
    
    audio: {
        // Default audio volume (0.0 to 1.0)
        volume: 0.2,
        
        // Primary local audio track
        localTrack: "music1.mp3",
        
        // Fallback audio tracks if the primary one is unavailable
        fallbackTracks: ["music1.mp3", "music2.mp3", "music3.mp3"]
    }
}
