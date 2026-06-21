# drw_loadingscreen

A modern, standalone, and highly optimized loading screen for FiveM servers. Designed with a sleek aesthetic, dynamic background slideshows, and an integrated audio player featuring an autoplay bypass mechanism.

## Features

* **Sleek & Modern UI:** A beautiful design that provides a premium first impression for your players.
* **Dynamic Slideshow:** Automatically shuffles and cycles through background images without repeating the same image consecutively.
* **Integrated Audio Player:** Plays background music with a smart "autoplay bypass" to ensure music starts playing even under strict modern CEF/browser restrictions. Includes volume control, mute functionality, and keyboard shortcuts (Space to pause, M to mute, Arrows for volume).
* **Smart LocalStorage:** Remembers the last played track so players don't hear the exact same song every time they join.
* **Custom Cursor:** Implements a custom, smooth cursor to bypass native CEF cursor glitches often found in FiveM loading screens.
* **Highly Optimized:** 0.00ms resmon impact. Written following best practices with zero redundant native calls.
* **100% Secure:** Entirely client-side UI with zero server events, making it completely immune to exploits.

## Dependencies

* **None!** This script is completely standalone and does not require any frameworks (like ESX, QBCore) or external libraries (like ox_lib).

## Installation

1. Download or clone this repository into your `resources` folder (e.g., `resources/[standalone]/drw_loadingscreen`).
2. **Add Images:** Place your custom background images into `html/assets/images/`.
3. **Add Music:** Place your custom music tracks (e.g., `.mp3` files) into `html/assets/music/`.
4. **Configure UI & Audio:** Open `html/js/config.js` to adjust the titles, subtitle, image filenames, music files, and default volume.
5. **Configure Shutdown:** Open `shared/config.lua` if you want to tweak the automatic shutdown delay.
6. Add `ensure drw_loadingscreen` to your `server.cfg` file.
7. Restart your server or type `refresh` and `ensure drw_loadingscreen` in your server console.
