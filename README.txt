PRINCESS NEW YEAR SURPRISE — PROJECT

TECH
- HTML5, CSS3, Vanilla JavaScript
- Font Awesome 6
- Google Font: Lexend

RUN
1. Extract the ZIP and open the folder in VS Code.
2. Add your final video inside assets and name it video.mp4.
3. Open index.html with VS Code Live Server (recommended).

MODES
- DEMO is selected by default. It shows sample countdown values and a Preview Surprise button.
- Click Preview Surprise to play the four full-screen message screens, each for 5 seconds, then the video screen.
- Click SURPRISE to switch to the real countdown for 1 January 2027, 12:00 AM IST.
- You can switch between Demo and Surprise using the top-right mode buttons.

MESSAGE SEQUENCE
HAPPY (5s) → NEW YEAR (5s) → 2027 (5s) → MY DEAR PRINCESS (5s) → video screen.

VIDEO
Add assets/video.mp4. The final video screen has a Play button because browsers can block autoplay with sound.

RESPONSIVE
Mobile: 2x2 countdown cards. Tablet/Desktop: 4 cards in a row.
Separate portrait and landscape background images are included.


DEMO / SURPRISE MODE CONTROL
Edit config.json:

DEMO PREVIEW:
{
  "demoMode": true,
  "surpriseMode": false,
  "demoCountdownSeconds": 15,
  "messageDurationSeconds": 5,
  "showVideoAfterMessages": true
}

REAL SURPRISE:
{
  "demoMode": false,
  "surpriseMode": true,
  "demoCountdownSeconds": 15,
  "messageDurationSeconds": 5,
  "showVideoAfterMessages": true
}

- Demo mode runs a short preview countdown, then shows all four messages and the video screen.
- Surprise mode counts down to 1 January 2027 at 12:00 AM IST.
- Keep only one of demoMode / surpriseMode set to true.
- Both false falls back to demo mode for safe testing.
- Use VS Code Live Server because the browser fetches config.json.


VIDEO END → WHATSAPP
Edit config.json and replace whatsappPhone with your WhatsApp number including country code, digits only.
Example format for India: 91 followed by the 10-digit mobile number (do not include + or spaces).
After the video ends, the WhatsApp end card appears and redirects after the configured delay.
If the number is still the placeholder, the end card stays visible and asks you to configure it.
Video uses object-fit: contain so the complete frame stays visible on mobile and desktop without cropping.


2026 MEMORY TREE UPDATE
-----------------------
1. Add 12 photos inside the assets folder with these exact names: love_1.png through love_12.png.
2. Each photo has its own Tamil poem caption in index.html; edit the caption text there if needed.
3. Falling leaves are controlled separately in animation.json. Set enabled to false to switch them off.
4. The final memory page appears after the video ends. The WhatsApp button uses whatsappPhone and whatsappMessage from config.json.
5. Upload the updated project files to your GitHub Pages repository.
