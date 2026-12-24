# The website of Some Other Place & Time

GitHub Pages serves the folder `docs/` of this repository's branch `main`: **what is pushed is on the web about a minute
later**, at https://www.someotherplaceandtime.com/.

The name is held at Amazon (Route 53), where two records point it at GitHub. GitHub makes the https certificate and renews
it. The build writes the name into `docs/CNAME`, which GitHub needs.

⚠ **This repository is public.** Anybody can read every file in it and every commit, for good. Keep out of it anything
about its author, any path with somebody's name in it, the names of the campaigns' maps (the game calls them *Chapter 1* to
*Chapter 3*, and so does the site), and any note not meant for players.

## The pages are made, not written

Never edit a file in `docs/`: the next build writes over it. The pages are made from the folders beside it and from the
game itself, by a program in the game's own folder (`fts-2`, in Documents), which is private.

| folder | what it holds |
|---|---|
| `text/` | the site's own words, a file to a page |
| `static/` | the stylesheet, the script, and the picture a shared link shows |
| `shots/`, `lands/` | pictures of the game |
| `video/` | the trailer and its still |
| `docs/` | the finished pages |

Every name, number, tooltip and small picture on a page is the game's. To change one of those, change the game.

## To change something

1. Read `WEBSITE.md` and `WRITING.md` in the game's folder first: what each page is for, and how a line is written.
2. Change the words, the look or a picture here.
3. In the game's folder, run `python tools/site_build.py`. It must end with *0 problem(s)*.
4. Open `docs/index.html` in a browser and look at the page.
5. Commit here and push `main`. A minute later, look at the page on the web.

The button to Steam on the front page is grey, and leads nowhere, until the game has a page there. Its address is set in
the game's folder: `STEAM_PAGE`, at the top of `tools/site_build.py`.

After a change to the game, run `python tools/site_build.py --check` in the game's folder. It says whether the site still
agrees with the game, and whether anything here is still to be built, committed or pushed.
