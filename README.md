# 🏴‍☠️ Zeeschuimer

[![DOI: 10.5281/zenodo.4742622](https://zenodo.org/badge/DOI/10.5281/zenodo.6826877.svg)](https://doi.org/10.5281/zenodo.6826877)
[![License: MPL 2.0](https://img.shields.io/badge/license-MPL--2.0-informational)](https://github.com/digitalmethodsinitiative/4cat/blob/master/LICENSE)

<p align="center"><img alt="A screenshot of Zeeschuimer's status window" src="images/example_screenshot.png"></p>

Zeeschuimer is a browser extension that monitors internet traffic while you are browsing a social media site, and 
collects data about the items you see in a platform's web interface for later systematic analysis. Its target audience
is researchers who wish to systematically study content on social media platforms that resist conventional scraping or 
API-based data collection.

You can, for example, browse TikTok and later export a list of all posts you saw in the order you saw them in. Data can 
be exported as a JSON file or exported to a [4CAT](https://github.com/digitalmethodsinitiative/4cat) instance for 
analysis and storage. Zeeschuimer is primarily intended as a companion to 4CAT, but you can also integrate its output
into your own analysis pipeline.

Currently, it supports the following platforms:
* [TikTok](https://www.tiktok.com) (posts and comments)
* [Facebook](https://www.facebook.com) (posts, and comments with all levels of replies)
* [Instagram](https://www.instagram.com) (posts only)
* [Threads](https://www.threads.com)
* [X/Twitter](https://www.x.com)
* [LinkedIn](https://www.linkedin.com)
* [9gag](https://9gag.com)
* [Imgur](https://imgur.com)
* [Douyin](https://douyin.com)
* [Gab](https://gab.com)
* [Truth Social](https://truth.social)
* [Pinterest](https://pinterest.com)
* [RedNote/Xiaohongshu](https://xiaohongshu.com) (posts and comments)

Platform support requires regular maintenance to keep up with changes to the platforms. If something does not work, we
welcome issues and pull requests. See 'Limitations' below for some known limitations to data capture.

The extension does not interfere with your normal browsing and never uploads data automatically, only when you
explicitly ask it to do so. It uses the
[WebRequest](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/webRequest) browser API to
locally collect and parse the data search engines are sending to your browser as you use it (in Chrome, which does not 
offer that API for reading responses, it observes the page's own `fetch`/`XMLHttpRequest` calls instead). All collected
data stays in your browser until you export it.

## Installation

This is a fork of the [upstream DMI extension](https://github.com/digitalmethodsinitiative/zeeschuimer) that runs in 
both Firefox and Chrome and can also export parsed CSV/JSON files. It has no signed releases or store listing, so it is 
installed from a local copy of the code, built with a short script.

### 1. Get the code

* **With git:** `git clone https://github.com/andyfcx/zeeschuimer.git`
* **Without git:** open the [repository page](https://github.com/andyfcx/zeeschuimer), click the green 'Code' button, 
  choose 'Download ZIP', and unzip it.

### 2. Build it

You need a terminal with `bash` (macOS and Linux have it; on Windows use WSL or Git Bash). In the folder from step 1, 
run the build for your browser:

```bash
bash scripts/build-firefox.sh   # creates build/firefox/
bash scripts/build-chrome.sh    # creates build/chrome/
```

Run the script again whenever you update the code.

### 3a. Install in Firefox (89 or later)

Because this build is not signed, Firefox loads it as a *temporary* add-on. It stays until Firefox is closed; after a 
restart, repeat steps 1-3 below (captured data is kept).

1. Go to `about:debugging#/runtime/this-firefox`.
2. Click 'Load Temporary Add-on...' and select any file inside `build/firefox/`, for example `manifest.json`.
3. Go to `about:addons`, open 'Extensions', and make sure Zeeschuimer is enabled.

### 3b. Install in Chrome (111 or later)

Works in other Chromium-based browsers (Edge, Brave) as well.

1. Go to `chrome://extensions` and switch on 'Developer mode' (top right).
2. Click 'Load unpacked' and select the `build/chrome/` folder.
3. After updating the code and re-running the build, press the reload button on the extension's card.

Note: removing the extension in `chrome://extensions` also clears its settings, so capture is switched off again for 
every platform afterwards. Reloading it keeps them.

### 4. Pin the icon

The Zeeschuimer icon (<img alt="Zeeschuimer's browser icon, a yellow 'Z' on a green background" src="images/zeeschuimer-16.png">) 
may be hidden at first. Click the puzzle-piece 'Extensions' icon in the toolbar and pin Zeeschuimer so it stays visible.

## How to use

A [guide to using Zeeschuimer and 4CAT](https://zeeschuimer.4cat.nl/) is available. Basic instructions are as follows.

1. **Open the interface.** Click the Zeeschuimer icon in the toolbar.
2. **Switch capture on.** Turn on the switch next to each platform you want to collect from. Capture is off by default 
   and only runs for platforms that are switched on.
3. **Browse.** Go to the platform's site, log in as you normally would, and scroll or click through the content you want. 
   The item count per platform in the interface goes up as items are detected. If it stays at zero, see 
   'Troubleshooting' below.
4. **Export.** When you have what you need, use the buttons next to the platform:

   | Button | What you get |
   |---|---|
   | `.ndjson` | Every captured item in full, as an [ndjson](https://ndjson.org) file (one JSON object per line) |
   | `parsed .csv` | A flat table of the most useful fields (post ID, URL, date, text, attachments, engagement counts), one row per post, duplicates removed. Opens directly in Excel |
   | `parsed .json` | The same flat table as JSON |
   | `to 4CAT` | Uploads the items to a [4CAT](https://github.com/digitalmethodsinitiative/4cat) instance |
   | `Delete` | Removes this platform's captured items |

   The parsed buttons can be hidden with the 'Offer parsed downloads' switch. Facebook (posts and comments), TikTok, Twitter/X and Threads have
   dedicated parsers; other platforms use a generic one, so check the columns before relying on them. A short summary 
   (item counts before and after removing duplicates) is shown below the switch after each export.
5. **Reset between collections.** Delete a platform's items *before* starting a new collection. For example, to build a 
   dataset for one TikTok hashtag: delete the TikTok items, open the hashtag's page, scroll until you are satisfied, then 
   export.

To upload to 4CAT, paste the address of your 4CAT instance into the '4CAT instance' field at the top of the interface, 
then use 'to 4CAT'. Zeeschuimer shows a link to the new dataset afterwards, and the ten most recent uploads are listed 
at the bottom.

If you find yourself scrolling a lot, consider an auto-scroll extension to do it for you, for example 
[FoxScroller](https://addons.mozilla.org/en-US/firefox/addon/foxscroller/) in Firefox.

### Collecting Facebook comments

Facebook posts and their comments are two separate platforms in the interface: 'Facebook (posts)' and 'Facebook (comments)'.
Switch on 'Facebook (comments)' (alongside the posts switch if you want both), open a post, and load the comments the 
way you normally would. Zeeschuimer only sees what Facebook sends to your browser, so:

* Top-level comments are collected as they load; scroll or click 'View more comments' to load further pages.
* Replies, and replies to replies, are only collected for the comments you expand with 'View replies'. Expand each 
  thread you want.
* Comments, replies and replies to replies are all stored as separate items, so the counts in the interface include 
  every level.

In the parsed export each row is one comment. `post_id` is the same ID that the posts export uses, so comments can be 
joined to their post, and `parent_comment_id` points a reply at the comment it answers (empty for top-level comments).

### Troubleshooting

* **Count stays at zero.** Check that the platform's switch is on, then *reload the page* after switching it on; 
  collection starts from the next page load. In Chrome, also make sure the extension was reloaded after an update.
* **Items from the start of a page are missing (Chrome).** Chrome capture hooks the page's network calls once the page 
  starts loading, so requests that finish extremely early may be missed. Reload and scroll again.
* **Chrome data stops after a long idle time.** Chrome may suspend the extension's background worker. Data already 
  collected is safe; reload the page and continue.
* **Something looks wrong in the data.** Platforms change often. Always cross-check exports against what you see in the 
  browser, and open an issue with the platform and page type if it is broken.

### Parsed downloads
The raw ndjson export contains everything the platform sent, which is a lot more than most analyses need. With the 
'Offer parsed downloads' switch (on by default) each platform also gets 'parsed .csv' and 'parsed .json' buttons. These 
reduce every item to a flat row and remove duplicate posts:

| Platform | Fields |
|----------|--------|
| Facebook | `post_id`, `post_url`, `creation_time`, `attachments`, `text`, `total_reaction_count`, `reactions`, `comment_count`, `share_count` |
| Facebook (comments) | `comment_id`, `post_id`, `parent_comment_id`, `depth`, `comment_url`, `creation_time`, `text`, `author_name`, `author_id`, `author_url`, `reaction_count`, `reply_count`, `attachments` |
| TikTok | `post_id`, `post_url`, `creation_time`, `attachments`, `text`, `author_name`, `author_id`, `like_count`, `comment_count`, `share_count`, `play_count` |
| X/Twitter | `post_id`, `post_url`, `creation_time`, `attachments`, `text`, `author_name`, `author_id`, `like_count`, `retweet_count`, `reply_count`, `quote_count`, `view_count`, `retweeted_from`, `promoted` |
| Threads | `post_id`, `post_url`, `creation_time`, `attachments`, `text`, `author_name`, `author_id`, `like_count`, `reply_count`, `repost_count`, `reposted_from` |

For Facebook comments, `reaction_count` is the abbreviated figure Facebook shows (for example `672` or `1.2K`), kept as 
text, and `depth` is 0 for a comment, 1 for a reply and 2 for a reply to a reply.

The Facebook and TikTok parsers are ports of the ones in the 
[zs-parser](https://github.com/andyfcx/zs-parser) command line tool, so their output is interchangeable with it; the 
X/Twitter and Threads parsers only exist here. Other platforms fall back to the Facebook parser, as the command line 
tool does; for those, the raw ndjson export is usually the better choice.

A retweet's or repost's own text is empty or cut off, so the text, media and engagement counts of the post that was 
retweeted or reposted are used, while `author_name` and `author_id` stay whoever retweeted or reposted it and 
`retweeted_from`/`reposted_from` name the original author. Tweets longer than 280 characters keep their full text, and 
for a video the highest quality variant is listed as the attachment. The .csv file is written with a byte order mark so that spreadsheet software recognises it as 
UTF-8, and lists (attachments, reactions) are joined with '; ' in a single column. Switching the option off hides the 
buttons again; the setting is remembered.

## Limitations

Due to the technical limitations, it may not be possible to collect all items from all 'views' for each supported 
platform. The following limitations are known:

* *Instagram* items that cannot be captured:
  * Stories
  * Posts from the 'Tagged' and 'Reels' tabs on a profile page
  * Posts from the 'Saved' overview of bookmarked posts
  * Posts from the 'For You' feed on the 'Explore' page (the 'Not personalized' feed _does_ work)
  * 'Suggested for you' and 'Sponsored' posts on the front page feed
* *TikTok* items that cannot be captured:
  * Live streams
* *Facebook* comments: only comments and replies that have been loaded in the page are captured, and reaction counts per 
  reaction type are not collected.
* In *Chrome*, capture works by hooking the page's `fetch` and `XMLHttpRequest` calls, so it only sees requests made 
  by the page's scripts after the hook is in place. Responses loaded before that, such as a page's initial HTML, are 
  not captured; reloading the page after switching capture on picks up what the page requests afterwards.

For some platforms, the level of detail of the data that can be collected depends on the page it is captured from:

* *Pinterest* items may lack some metadata unless captured from the individual post's page, most notably the timestamp 
  of the post.
* *RedNote/Xiaohongshu* items will often lack the item's post description, timestamp, and video URL, unless captured by 
  opening the post's own page/clicking it in an overview.

Note that these are *known* limitations; data capture may break or change based on platform changes. Always 
cross-reference captured data with what you are seeing in your browser.

## Development

The code is organised as a shared core with one adapter per browser, producing a Firefox (Manifest V2) and a Chrome 
(Manifest V3) build.

```
src/
  core/          # Shared: database, module registry, parse pipeline, navigation, zs-parser (parsed exports)
  adapters/
    firefox/     # Firefox background (webRequest filterResponseData)
    chrome/      # Chrome service worker, content script, page hook
  modules/       # Platform parsers (including facebook-comments.js)
manifests/       # firefox.json (MV2), chrome.json (MV3)
scripts/         # build-firefox.sh, build-chrome.sh
popup/           # Interface (interface-chrome.html is the Chrome variant)
```

| | Firefox | Chrome |
|---|---|---|
| Manifest | V2 | V3 |
| Capture | `filterResponseData`: full response bodies from the networking layer | Page-injected `fetch`/`XMLHttpRequest` hook, forwarded to the service worker |
| Completeness | All matching HTTPS requests | Requests made via `fetch` or XHR after the hook is injected |
| Background | Persistent page | Service worker (may be suspended) |
| Popup access to data | `browser.extension.getBackgroundPage()` | Popup opens the Dexie database itself; module list kept in `chrome.storage.local` |

### Debug capture (Chrome)

For developing parsers, the Chrome interface has a collapsed 'Debug capture (Facebook comments)' section. When its 
switch is on, raw Facebook GraphQL responses that mention comments are kept, together with the query name and variables
of the request that produced them, and can be downloaded as one JSON file. This is off by default. The file contains 
raw responses from your logged-in session, so review it before sharing it and prefer public posts. Keep such dumps out 
of the repository (`dumped-reply-data/` is git-ignored for this purpose).

## Credits & license
Zeeschuimer was developed by Stijn Peeters for the [Digital Methods Initiative](https://digitalmethods.net) and is 
licensed under the Mozilla Public License, 2.0. Refer to the LICENSE file for more information.

Graphics based on [an image generated by Dall-E](https://labs.openai.com/s/oWvGAHC0pxwWV3bNLfENu7AV), for the prompt 
'detail of a 1914 metaphysical painting by giorgio de chirico depicting a buccaneer pensively looking out over the open 
sea'. Interface icons by [Font Awesome](https://fontawesome.com/license/free). 
[Open Sans](https://fonts.google.com/specimen/Open+Sans) and [Lobster](https://fonts.google.com/specimen/Lobster) fonts 
from Google Fonts.

Development is supported by the Dutch [PDI-SSH](https://pdi-ssh.nl/en/) foundation through the [CAT4SMR 
project](https://cat4smr.humanities.uva.nl/).
