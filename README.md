# Before the Clock Strikes Twelve

A five-scene New Year 2027 friendship movie. HTML, CSS and vanilla JavaScript.

## Publish on GitHub Pages
1. Sign in at github.com, tap **+**, then **New repository**. Name it `before-the-clock-strikes-twelve`, choose **Public**, tick **Add a README** and create it.
2. Tap **Add file > Upload files**. Upload `index.html`, `style.css`, `script.js` and `README.md` to the top level (not inside a folder), then **Commit changes**. On Android, switch the browser to "Desktop site" if you can't see these buttons.
3. Open **Settings > Pages**. Under Source choose **Deploy from a branch**, select `main` and `/ (root)`, then **Save**.
4. Wait a few minutes. Your site is at `https://YOUR-USERNAME.github.io/before-the-clock-strikes-twelve/`.

The link includes your GitHub username. If it contains your name and you want privacy, use a neutral account. A public repository can be seen by anyone.

## Music
The site works as delivered: music and sound effects are generated in the browser, so there are no audio files.

To use your own royalty-free or licensed MP3s:
1. Tap **Add file > Create new file**, type `assets/audio/note.txt`, add any text and commit. This creates the folder.
2. Open `assets/audio` and upload `opening.mp3`, `memories.mp3`, `emotional.mp3` and `celebration.mp3`.
3. In `script.js`, edit the `AUDIO` line, for example `opening: 'assets/audio/opening.mp3'`.

A file that fails to play falls back to the built-in music.

## Update later
Open a file on GitHub, tap the pencil, edit and commit. Story text is in `index.html`, colours in `style.css`, the gift message in `script.js`. Refresh the site after a minute or two.
