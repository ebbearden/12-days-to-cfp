/*!
 * CFP Countdown — BYU Football fan engagement calendar
 * Self-contained widget: no dependencies, styles isolated in Shadow DOM.
 *
 * HOW TO EDIT
 *   Everything you need to change day-to-day lives in CONFIG below.
 *   After editing, run ./build.sh to regenerate embed-snippet.html for the CMS.
 *
 * PREVIEW HELPERS (while CONFIG.allowPreviewParams is true)
 *   ?cfpDate=2026-12-11   pretend today is that date
 *   ?cfpPreview=all       unlock every card
 *   #day-5 / #gameday     jump straight to (and open) the card showing that number. In the CMS iframe, put it on the
 *                         host page's own address; iframe-helper.js passes it in.
 */
(function () {
  'use strict';

  var CONFIG = {
    eyebrow: 'BYU Football',
    titleLines: ['CFP', 'Countdown'],
    subtitle: 'Giveaways, surprises and gameday hype every day until kickoff.',
    lockNote: 'Locked cards are surprises. They open on their day.',   // small line under the subtitle, shown only while a card is still locked
    gamedayLabel: 'Gameday',

    // true  = cards count down: 12 on the first day, 1 on the day before the game ("8 Days to CFP")
    // false = cards count up:   Day 1 on the first day, Day 12 on the day before the game
    countdown: true,
    countdownLabel: 'to CFP',

    // The 13th card. The other twelve cards are the twelve days before it, in date order.
    // To set a specific date on any card instead, add  date: 'YYYY-MM-DD'  to that day below.
    gameday: '2026-12-18',
    timeZone: 'America/Denver',

    // Which cards are locked:
    //   - Any card with  lockUntilDay: true  (see the cards below) stays locked until midnight on its own date.
    //   - Any card with  locked: true  stays locked, whatever the date, until that line is removed.
    //   - lockFutureDays: true would ALSO lock every other card until unlockDaysAhead days before its date
    //     (and Gameday until gameday). Leave it false to keep all the other cards open from the start.
    lockFutureDays: false,
    unlockDaysAhead: 6,
    allowPreviewParams: true,  // set false at launch if you don't want ?cfpDate / ?cfpPreview to work

    // How the blue section meets the page around it.
    //   'snow' = snowy top edge and snowdrifts along the bottom that melt into a WHITE page
    //   'none' = plain straight edges (use on a dark page)
    edge: 'snow',
    // What sits along the bottom when edge is 'snow':
    //   'mountains' = the illustrated Wasatch range (Y Mountain included) standing on the white page
    //   'drifts'    = rolling snow piles
    bottom: 'mountains',

    // Optional background music. Leave src '' for no music (the button is hidden).
    // Browsers never start sound on their own, so music is always OFF until a fan taps the Music button.
    // Use an MP3 you have the rights to (about 1-2 MB, made to loop cleanly).
    music: { src: 'https://storage.googleapis.com/byucougars-prod/2026/12/08/loW5ttTjNOsfWbGDRIeNSQX1Qeio1Ku2Yg22zHjC.mp3', volume: 0.5 },

    snow: true,
    snowDensity: 1,            // 0.5 = lighter, 2 = heavier

    // Easter egg: a little picture that flies across the calendar every few seconds. Tapping it opens the link in a new tab.
    // Leave url '' to switch it off. everySeconds is the wait between flights, picked at random between the two numbers.
    easterEgg: {
      image: 'https://storage.googleapis.com/byucougars-prod/2026/12/07/uNrMPpA28TBHko6txWUPfbGRbJr0jCb3IgwC9qZW.png',
      url: 'https://byufansplay.com/games/cosmo-rocket-run/?gameId=5Tt0KDW0k3XyBGxSbIgB',
      label: 'Rocket Cosmo. Tap for a surprise.',
      everySeconds: [8, 10]
    },

    fonts: {
      // Helvetica Neue Condensed Black (built into iPhone, iPad and Mac), then the closest condensed font on Android and Windows.
      // United Sans and Gotham are deliberately NOT listed: computers that have them installed would show different lettering.
      // "CFP12 Display" is a private name the script gives to that same Helvetica face, so Firefox can find it too (see addDisplayFont).
      display: '"CFP12 Display","HelveticaNeue-CondensedBlack","Roboto Condensed","sans-serif-condensed","Arial Narrow",Arial,sans-serif',
      body: 'inherit'          // inherit = use whatever font BYUcougars.com uses
    },

    /* ---------------------------------------------------------------------
     * THE 13 CARDS (in date order: first day … the day before the game, then Gameday)
     *
     * Every opened card follows one layout: image up top, then the title, the buttons, and the text.
     * For a video, put a still image up top and add a button that links to it on YouTube.
     *
     *   title       Headline shown when the card is opened
     *   cardImage   Photo on the card face (player / coach / mascot). Portrait works best (5:7).
     *               Leave '' for the plain blue card background. Transparent PNGs sit on that background.
     *   cardImagePosition   Optional crop focus, e.g. 'center 20%'
     *   media       The picture at the top. Normally an image; the other kinds still work if ever needed:
     *                 { type: 'image',   src: '…jpg', alt: '…' }
     *                 { type: 'gif',     src: '…gif', alt: '…' }
     *                 { type: 'video',   src: '…mp4', poster: '…jpg' }
     *                 { type: 'youtube', src: 'https://youtu.be/XXXXXXXXXXX' }
     *                 { type: 'vimeo',   src: 'https://vimeo.com/123456789' }
     *                 { type: 'embed',   src: 'https://…' }   (any iframe-able URL)
     *               Add  aspect: '1/1' | '4/5' | '9/16' | 'auto'  to change the shape (default 16/9).
     *               Add  sprite: true  for small pixel art: shown whole and crisp on a blue panel, not cropped.
     *   text        Optional. HTML allowed (<p>, <strong>, <a>, <ul>…)
     *   sections    Optional. Extra blocks under the text, for a day with more than one thing:
     *                 [{ title: 'Second headline', media: { … }, text: '<p>…</p>' }, …]   (each part is optional)
     *   buttons     Optional. [{ label: 'Enter to Win', url: 'https://…' }, …]
     *               Add  sameTab: true  to open in the same tab; the 2nd+ buttons are outlined.
     *
     *   highlight      Optional. A short tag such as 'Get Tix'. The card gets that ribbon and a soft white glow
     *                  so it stands out from the rest. Keep it to a word or two. Remove the line to turn it off.
     *   lockUntilDay   Optional. true = keep this card locked until midnight (Mountain) on its own date.
     *                  Remove the line to open the card right away.
     *   locked         Optional. true = keep this card locked, whatever the date, until this line is removed.
     *                  A tap on it says "Unlocks soon".
     * A button with an empty url stays hidden until you add its link.
     * Cards can be opened before their date, so avoid "today" / "tonight" in the text. Use these instead:
     *   {date} becomes the card's date, e.g. "Wednesday, December 16";  {day} becomes "Wednesday".
     * An empty media src shows a labelled placeholder box; remove the media line if a day has none.
     * ------------------------------------------------------------------- */
    days: [
      { // 12 days to go · Sun, Dec 6 (Selection Sunday)
        title: 'We’re in!',
        cardImage: 'https://storage.googleapis.com/byucougars-prod/2026/12/04/bTJedoZEQ9Yf7nnlcfDfOtgZXKyyLRGlZnmQYRFn.png',
        media: { type: 'image', src: 'https://storage.googleapis.com/byucougars-prod/2026/12/07/QNH1uLRwjAJVhDI3GBmkUiX2S9c9jpfm7j5Pwf4i.jpg', alt: 'Playoffs in Provo logo' },
        text: '<p>It’s official. The College Football Playoff is coming to LaVell Edwards Stadium.</p>' +
              '<ul>' +
                '<li><strong>Matchup:</strong> BYU vs. Indiana</li>' +
                '<li><strong>When:</strong> Friday, December 18, 6 PM MT</li>' +
                '<li><strong>Where:</strong> LaVell Edwards Stadium</li>' +
              '</ul>' +
              '<p>The countdown is on: giveaways, surprises and gameday hype every day until kickoff.</p>',
        buttons: [{ label: 'Game Info', url: '' }]               // TODO: game info / ticket link
      },
      { // 11 days to go · Mon, Dec 7
        title: 'Win a CFP Helmet',
        cardImage: 'https://storage.googleapis.com/byucougars-prod/2026/12/04/zFacnXGQ7BGHs2cWIc0ZQ6sDgK9cdK0Z4RcPcPvB.png',
        media: { type: 'image', src: 'https://storage.googleapis.com/byucougars-prod/2026/12/07/aDlWHoNBtSbciBlWIIbtSJi2z1vzRvy0NbVROWdo.jpg', alt: 'BYU football helmet resting on the grass' },
        text: '<p>The countdown is on, and the first giveaway is a big one.</p>' +
              '<p>Enter for your chance to win a BYU football helmet signed by the team, complete with the College Football Playoff decal.</p>',
        buttons: [{ label: 'Enter to Win', url: 'https://web.witcontests.com/byu/sweepstakes/win/12-days-to-cfp-helmet-261207' }]
      },
      { // 10 days to go · Tue, Dec 8
        title: 'Playoff Photo Ops',
        cardImage: 'https://storage.googleapis.com/byucougars-prod/2026/12/04/bFlUDdXYJ2ONk3kkMeF5eYRi7CS5ygBVWSO9lR20.png',
        media: { type: 'image', src: 'https://storage.googleapis.com/byucougars-prod/2026/12/07/G0FuAMKpSwr2eCK4ELxK1UDZZunD0JW7J1WAbEDM.jpg', alt: 'Fans pose for a photo at a giant BYU sign' },
        text: '<p>For one day only, Playoff photo ops are popping up around Utah County on {date}. Find one, snap a photo and take home a poster.</p>' +
              '<ul>' +
                '<li><strong>The Shops at Riverwoods, Provo:</strong> by the bear statue</li>' +
                '<li><strong>University Place Mall, Orem:</strong> near the Light the World Giving Machines</li>' +
                '<li><strong>Traverse Mountain Outlets, Lehi:</strong> outdoor plaza by the grand lobby</li>' +
              '</ul>'
      },
      { // 9 days to go · Wed, Dec 9
        title: 'True Blue Wednesday',
        cardImage: 'https://storage.googleapis.com/byucougars-prod/2026/12/04/0irc7SaAzdwCwiBYS1WBqH1RTF2dm4QByiFh5iv5.png',
        media: { type: 'image', src: 'https://storage.googleapis.com/byucougars-prod/2026/12/07/MCIgK36v8x3OCADKr14DqcTJK3Iz14XomcPWKVgR.jpg', alt: 'A BYU flag and a house lit with blue holiday lights' },
        text: '<p>Fly your BYU flag, turn your house lights blue and rep the Y at home!</p>',
        buttons: [{ label: 'Submit Your Photo', url: 'https://gf.fan/byu-fb/cfpcountdownfans' }]
      },
      { // 8 days to go · Thu, Dec 10
        title: 'Cosmo’s Rocket Run',
        cardImage: 'https://storage.googleapis.com/byucougars-prod/2026/12/04/mqKvXYhwa2JKjrq1rp0glSGD3ODGZDMZFhl0TLhT.png',
        media: { type: 'image', src: 'https://storage.googleapis.com/byucougars-prod/2026/12/10/AD2Daw4dTzcTNmlwRmvbAIM46bwrr05cUhca18PB.jpg', alt: 'A commemorative College Football Playoff football with BYU markings' },
        text: '<p>Play Cosmo’s Rocket Run and chase a high score.</p>' +
              '<p>The top scores today will win a commemorative CFP football.</p>',
        buttons: [{ label: 'Play Now', url: 'https://byufansplay.com/games/cosmo-rocket-run/?gameId=5Tt0KDW0k3XyBGxSbIgB' }]
      },
      { // 7 days to go · Fri, Dec 11
        title: 'Luminaria',
        cardImage: 'https://storage.googleapis.com/byucougars-prod/2026/12/04/fAzqUNoUBhsUMN6iMHOTicLBprimmH2yvJSA5ouB.png',
        media: { type: 'image', src: 'https://storage.googleapis.com/byucougars-prod/2026/12/11/TikmiN375o7St769y5YecGryfRQ9eGllXzyNNDPg.jpg', alt: 'Luminaria at Thanksgiving Point: rows of glowing blue and white lights leading up a hillside to a lit tree' },
        text: '<p>Come celebrate with BYU fans at Luminaria at Thanksgiving Point as the grand light spectacular puts on Cougar blue and white just in time for next Friday night’s playoff game!</p>',
        buttons: [{ label: 'Event Details', url: 'https://thanksgivingpoint.org/events/luminaria/' }]
      },
      { // 6 days to go · Sat, Dec 12
        title: 'Cosmo Parade',
        cardImage: 'https://storage.googleapis.com/byucougars-prod/2026/12/04/FNjkmWWYAV4qvFdd8qTzrP8pTE3fWGZuHqehYZcN.png',
        media: { type: 'image', src: 'https://storage.googleapis.com/byucougars-prod/2026/12/07/M1aI8dcY2bpS8EaPMRFDaRlLa9gX1nmAQpMxD0RW.jpg', alt: 'Cosmo the Cougar pointing at the camera' },
        text: '<p>Cosmo is taking the countdown to the streets on the morning of {date}, with the Cougarettes and the Dunk Team along for the ride.</p>' +
              '<p>Parades will be near the following locations, but we encourage fans to spread out along the parade routes.</p>' +
              '<p><strong>Parade schedule</strong></p>' +
              '<ul>' +
                '<li><strong>9:00 AM:</strong> Spanish Fork, Sierra Park</li>' +
                '<li><strong>9:45 AM:</strong> Provo West, Provo High School</li>' +
                '<li><strong>10:40 AM:</strong> Lehi, Skyridge High School</li>' +
                '<li><strong>11:35 AM:</strong> Provo East, BYU Laundry</li>' +
              '</ul>',
        buttons: [{ label: 'See the Routes', url: 'https://byucougars.com/documents/4f6047f6-621e-41dc-b8e9-7511c0ff01e7.pdf' }]
      },
      { // 5 days to go · Sun, Dec 13
        title: 'Devotional',
        cardImage: 'https://storage.googleapis.com/byucougars-prod/2026/12/04/Pg7JVCJ48cKuj8Tzh541M9Z7fQp5ZPgpUV4YIib1.png',
        media: { type: 'image', src: 'https://storage.googleapis.com/byucougars-prod/2026/12/07/9riMFnh2X4ZKP2vwfmi0E3fYLchYmz9PiEgGiyAm.jpg', alt: 'A speaker at the podium' },
        text: '<p>Pause before game week. Join Cougar Nation for a special devotional on {date}, with head coach Kalani Sitake and BYU football players speaking.</p>' +
              '<ul>' +
                '<li><strong>Where:</strong> The Church of Jesus Christ of Latter-day Saints meetinghouse, 1450 S 800 E, Orem, UT 84097</li>' +
                '<li><strong>Time:</strong> 7 PM</li>' +
              '</ul>',
        buttons: [{ label: 'Get Directions', url: 'https://www.google.com/maps/search/?api=1&query=1450+S+800+E%2C+Orem%2C+UT+84097' }]
      },
      { // 4 days to go · Mon, Dec 14
        highlight: 'Get Tix',
        title: 'The Cut Movie Night',
        cardImage: 'https://storage.googleapis.com/byucougars-prod/2026/12/04/ELBtAMTsImIY4u5lykfkuSAdlHRROiQxVRxpFCPb.png',
        media: { type: 'image', src: 'https://storage.googleapis.com/byucougars-prod/2026/12/07/zhmp4BnjiOiUSrTGehut8VGTy174dIyL5H2TXQZs.jpg', alt: 'The Cut: BYU vs. Notre Dame' },
        text: '<p>The best of <em>The Cut</em> is headed to the big screen. Join us for movie night at Megaplex in Vineyard on {date}.</p>' +
              '<ul>' +
                '<li><strong>Where:</strong> Megaplex Vineyard, 600 N Mill Rd, Vineyard, UT 84058</li>' +
                '<li><strong>Time:</strong> 7 PM</li>' +
              '</ul>' +
              '<p><strong>Starting that night:</strong> the lights at LaVell Edwards Stadium, Miller Park and South Field turn blue.</p>',
        buttons: [{ label: 'Get Tickets', url: 'https://www.gofevo.com/event/thecutmovie' }]
      },
      { // 3 days to go · Tue, Dec 15
        title: 'Door Decorating Winner',
        cardImage: 'https://storage.googleapis.com/byucougars-prod/2026/12/04/g2JRMVBORwHbQkAUuzPIgtNRCFboJ8pM0GMfX1SU.png',
        media: { type: 'image', src: 'https://storage.googleapis.com/byucougars-prod/2026/12/07/ZerlIdHgiLX32bC6Q0Ih69PXCmlWzoHtwUZVc96D.jpg', alt: 'A school door decorated with BYU football art' },
        text: '<p>Doors at schools and homes are decked out for the Playoff. On {date}, vote for your favorite and help pick the winner.</p>' +
              '<p>The winning class gets a pizza party with Cosmo!</p>' +
              '<p>The voting link will be posted here that day.</p>' +
              '<p><strong>{day} night:</strong> LaVell Edwards Stadium, Miller Park and South Field glow blue.</p>',
        buttons: [{ label: 'Vote Now', url: '' }]                // TODO: voting link
      },
      { // 2 days to go · Wed, Dec 16
        highlight: 'Get Tix',
        title: 'Fan Fest',
        cardImage: 'https://storage.googleapis.com/byucougars-prod/2026/12/04/BX815c1Pb7e8qZvzvT9R92Hj7dhvb12vRmXj4DyN.png',
        media: { type: 'image', src: 'https://storage.googleapis.com/byucougars-prod/2026/12/07/SZYov0zpg0JBaz0MG2BYdtLxV36eealOH8rK6ZDm.jpg', alt: 'BYU fans gathered at a fan fest' },
        text: '<p>The biggest party of the countdown: BYU SportsNation show on site, former BYU player photos &amp; autographs, NFL Combine drills, DJ, Cosmo, spirit squad and more!</p>' +
              '<ul>' +
                '<li><strong>When:</strong> {date}, 6–9 PM</li>' +
                '<li><strong>Where:</strong> Utah Valley Convention Center, 220 W Center St, Provo, UT 84601</li>' +
                '<li><strong>BYU SportsNation show:</strong> 6–7 PM</li>' +
                '<li><strong>Tickets:</strong> $15</li>' +
              '</ul>' +
              '<p><strong>Also that night:</strong> LaVell Edwards Stadium, Miller Park and South Field glow blue.</p>',
        buttons: [{ label: 'Get Tickets', url: 'https://www.gofevo.com/event/CFPIndoorFF' }]
      },
      { // 1 day to go · Thu, Dec 17 (hype video + facility tour, combined now that Gameday is Fri, Dec 18)
        title: 'Hype Video + Facility Tour',
        cardImage: 'https://storage.googleapis.com/byucougars-prod/2026/12/04/zVnbrGyFgYjsAT4zlazDTufAAddqbzmRc1HkfLBz.png',
        media: { type: 'image', src: 'https://storage.googleapis.com/byucougars-prod/2026/12/07/0LciFOBqAvLESDOIB9RMEZ4pHxqBFnTEd3aI78S6.jpg', alt: 'Inside the BYU football facility' },
        text: '<p>One more sleep. The BYU official CFP hype video drops, to get you revved up for gameday.</p>' +
              '<p><strong>Sold out:</strong> the in-person tour of the BYU football facility.</p>' +
              '<p><strong>{day} night:</strong> LaVell Edwards Stadium, Miller Park and South Field glow blue.</p>',
        buttons: [
          { label: 'Watch the Hype Video', url: '' }               // TODO: YouTube link
        ]
      },
      { // Gameday · Fri, Dec 18
        title: 'Game Day',
        cardImage: 'https://storage.googleapis.com/byucougars-prod/2026/12/04/B5IHlVsOiedjhdw4SPKJZWOsmEgpIzaty9Gq0L3q.jpg',
        media: { type: 'image', src: 'https://storage.googleapis.com/byucougars-prod/2026/12/07/JRQrwIrfoZgjg9aQBDuOzVHDjIxR8ZdcefBvjXR0.jpg', alt: 'BYU football players gather before taking the field at LaVell Edwards Stadium' },
        text: '<p>BYU vs. Indiana in the first round of the College Football Playoff.</p>' +
              '<ul>' +
                '<li><strong>When:</strong> {date}, 6 PM MT</li>' +
                '<li><strong>Where:</strong> LaVell Edwards Stadium</li>' +
              '</ul>' +
              '<p>Be early. Be loud. Go Cougs.</p>',
        buttons: [{ label: 'Gameday Info', url: '' }]            // TODO: gameday info link
      }
    ]
  };

  /* =======================================================================
   * Nothing below here needs editing for normal content updates.
   * ===================================================================== */

  var thisScript = document.currentScript;
  var ROYAL = '#0047BA';
  var NAVY = '#002D5F';
  var SILVER = '#C9CDD3';
  var F_DISPLAY = CONFIG.fonts.display;
  var F_BODY = CONFIG.fonts.body;

  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var WD_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MO_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  // BYU helmet mark for the card corner tabs (artwork supplied by BYU; blue follows the tab's text colour)
  var ICON_HELMET = '<svg viewBox="0 0 109.4 95.2" aria-hidden="true"><polygon fill="#fff" points="63.6 75.3 16.8 75.3 7.6 23.3 33.2 3.4 73.1 9.6 63.6 75.3"/><path fill="currentColor" d="M48.7,21.6c0,1.4-.2,3.2-.2,3.2l2.5.3-4.8,7-6.9-6.6s1.4-.4,2.7-.6c-.3-1.7-.5-3.1-.5-3.1,0,0-8.1,1.2-12.2,5.7l2,2.1s1.1-1.1,2.1-1.7c2,2,8.4,8.1,8.4,8.1l.4,4h-2.6l-.3,2.9s5.7,1,13-1.3c-.4-1.4-.9-2.8-.9-2.8l-2.8.6-.4-3.9,6.5-9.4s1.7.8,2.4,1.4c.7-1.1,1.7-2.6,1.7-2.6C58.8,24.9,54.7,21.6,48.7,21.6Z"/><path fill="currentColor" d="M108.8,63.5c-.2-1-1.1-1.8-2.2-1.6l-20.9,3.4-2.9-22.4,8.7-2.6,5.1-.9c.9-1.4.4-3.3-1-3.8,0,0-1.2-2.2-1.6-3.4-.4-1.5-1-2.2-1.5-2.4-.4-1.2-.8-2.3-1.1-3-2.4-5.1-5.7-9.8-10-13.8C72.5,4.6,60.5,0,47.7,0s-7.2.3-10.7,1.1c-3.3.8-6.7,1.8-9.8,3.3-1.9,1-3.8,2.1-5.6,3.2-1.7,1-3.3,2-4.8,3.1-3,2.3-5.7,4.9-8,7.8-1.3,1.7-2.6,3.6-3.7,5.4h0C1.1,31.7.3,35.8.2,35.9c0,.4,0,.7.2,1,.7,1.3,1.4,3.1,1.5,3.8-.1,1.5-.2,2.9-.2,4.4,0,3.9.9,9.9,2.5,17.4-.1.1-.3.3-.5.5-.6.6-1.2,1.2-1.3,2l-.5.3c-.4.2-.8.5-1.2,1C0,67.1-.2,68.2.2,69.1h0s0,.1,0,.1c.1.3,2.8,5.8,3.2,6.6.7,1.2,2.1,2,4.2,2.5,2,.4,6.6.9,8.6,1.1.5,0,1,0,1.5,0,1.3,0,2.8.1,3.6.5,1.3.6,1.9.9,2.4.9s1.1-.3,1.3-.8c0,0,.3-.2.4-.4h0c.7.4,2.3,1.3,3.5,2.2,1.4,1.1,3.9,3.2,4.3,3.5.7.7,1.3,1.1,2,1.1s.2,0,.3,0c.4-.1.7-.3.9-.5,1.6.9,5.4,3,6.6,3.7v.2c0,.7.5,2.2,2.8,2.2h0c.4,0,.7,0,1.1,0,3.6,0,10.2-1.1,14.7-2.4l20.4,5.5c.2,0,.3,0,.5,0s.2,0,.2,0l19.5-2.5c.5,0,1-.4,1.3-.8C103.8,91.3,111.7,80.1,108.8,63.5ZM84.4,85.7l-1.4-.1-10.3-2.8c.1-.2.2-.4.3-.7,0-.1.4-2,.8-4.3l4.6.5c0,0,.2,0,.3,0l4.7-.4L84.4,85.7ZM82.9,74.1l-4.3.4-4.2-.5c.3-1.5.5-2.7.5-3.1l7.5-1.2L82.9,74.1ZM79,44.1l2.8,21.8-6.9,1.1-4.7-11.7L79,44.1ZM58.8,10.4c0-.4,1.4-.9,1.8-.8.5.1,2.6,1.3,4.8,2.8,2.1,1.5,4,3.2,4.4,3.9h0c.1.2.2.4.1.5,0,.5-.4,1-.7,1h0s-2.9-1-2.9-1c0,0,0,0-.1,0-.1,0-.2,0-.2-.1,0,0,0,0-.1,0-.2-.2-.5-.5-.6-.6-.2-.2-1.9-1.8-2.6-2.4-.6-.5-2.9-2.2-3.4-2.6h0c0,0,0,0,0,0h-.1c-.1-.1-.4-.4-.4-.6C58.8,10.5,58.8,10.4,58.8,10.4ZM35,7.8c.2-.5,4.3-.9,5.2-1,1.8,0,5.5-.3,6.7.4,0,0,.1.2.1.4,0,0,0,.1-.4.2,0,0-1.3.3-1.8.5-.5,0-2.1,0-3.4,0-1.6,0-4.8,0-6,.1,0,0-.2,0-.3,0h0C35,8.2,35,8,35,7.8ZM20.2,27.1c0,.1,0,.2,0,.3-1,2.1-2.5,6.5-3.2,8.3,0,.2,0,.4-.1.5h0c-.1.3-.2.4-.2.4h0c-.6-.6-1.1-1.2-1.4-1.6,0,0-.1-.2-.2-.2h-.1c-.1-.3-.2-.5-.3-.6h0c0-.2-.1-.3-.2-.4,0,0,0-.1,0-.2-.2-.3-.2-.6-.2-.8,0-.2.2-.6.5-1.1.6-1.2,1.6-3.2,2.7-5.2.5-.8,1-1.7,1.5-2.4,0,0,0-.1,0-.2,1-1.4,1.9-2.5,2.1-2.9h0s0-.1,0-.1h.1s0-.1,0-.1c0,0,.2-.1.2-.2h0c.1,0,.2,0,.2,0h0c.1-.2.2-.2.2-.2h0c.4-.3.8-.5.9-.5h0c.2,0,.5-.1.6,0,0,0,.1,0,.2,0,.1,0,.3,0-.3,1.1,0,0,0,0-.1.2C22.7,21.9,21.3,24.8,20.2,27.1ZM48.6,68.2h0c-.1.2-.2.3-.4.4h0c-.3.2-.9.5-1.7.9-.2,0-.3.1-.5.2-.4.1-.8.3-1.1.4,0,0,0,0-.1,0h0s-.1,0-.1,0c0,.1-.4.2-.5.2h0c0,0-.1,0-.2,0h0c-.2,0-.3,0-.4,0-.6-.1-.9-.6-1.1-.7,0,0-.5-.5-1.1-1.2-.2-.2-.4-.4-.6-.6-.9-1-2-2.3-2.7-3.4-.2-.3-.4-.5-.5-.8-.7-1-1.1-1.8-1.1-2.5,0,0,0-.2,0-.3,0-.3.1-.5.3-.8.2-.3.5-.4.9-.4.3,0,.5,0,.8,0,1.3.1,2.9.7,4.4,1.2.5.2,1,.4,1.4.6.3,0,.5.2.7.3.2,0,.3.1.4.2.1,0,.2,0,.3.1.3.2.5.3.7.5.2.1.4.2.4.3h0s0,0,.1.1c0,0,0,.1,0,.2h0s.1.1.1.2c0,0,.1.2.2.3,0,.2,0,.4.2.6s.1.4.2.6c.1.4.3.9.4,1.3,0,0,0,.1,0,.2.3.7.5,1.4.6,1.5C48.6,67.9,48.6,68.1,48.6,68.2ZM46,45.8c-12,1.2-22.4-3.8-23.1-11.3s8.3-14.5,20.4-15.7c12-1.3,22.4,3.8,23.1,11.2C67.2,37.5,58.1,44.5,46,45.8ZM82.6,91.3l-15.1-4.1c.8-.4,1.5-.8,2.1-1.2l12.6,3.3c0,0,.2,0,.3.1l2.4.3.2,1.2L82.6,91.3ZM88.9,90.4v-.3c0,0,1.5.1,1.5.1L88.9,90.4ZM88.4,86.1l-2.2-17,14.1-2.3c.3,3.1.5,11.6-2.3,20.4L88.4,86.1ZM101.3,89.6h-.5c0,.1-.6.2-.6.2.2-.3.3-.6.4-.9,1.6-4.9,2.4-9.8,2.7-13.8.3-4,.2-7.1,0-8.8,0,0,0-.2,0-.3,0-.2,0-.3,0-.5l1.8-.3.9-.1C107.9,78.2,102.5,87.7,101.3,89.6Z"/><path fill="currentColor" d="M58.8,24.9s-1,1.5-1.7,2.6c-.7-.6-2.4-1.4-2.4-1.4l-6.5,9.4.4,3.9,2.8-.6s.5,1.4.9,2.8c-7.3,2.3-13,1.3-13,1.3l.3-2.9h2.6l-.4-4s-6.4-6.1-8.4-8.1c-1,.6-2.1,1.7-2.1,1.7l-2-2.1c4.1-4.5,12.2-5.7,12.2-5.7,0,0,.2,1.4.5,3.1-1.3.2-2.7.6-2.7.6l6.9,6.6,4.8-7-2.5-.3s.1-1.8.2-3.2C54.7,21.6,58.8,24.9,58.8,24.9Z"/></svg>';
  var ICON_LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17 9.5V7A5 5 0 0 0 7 7v2.5H6A1.5 1.5 0 0 0 4.500 11v8A1.5 1.5 0 0 0 6 20.5h12a1.5 1.5 0 0 0 1.5-1.500v-8A1.5 1.5 0 0 0 18 9.500h-1zm-7.800 0V7a2.800 2.800 0 0 1 5.600 0v2.500H9.200z"/></svg>';
  var ICON_X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" d="M6 6l12 12M18 6L6 18"/></svg>';
  var ICON_NOTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="note" fill="currentColor" d="M9 4.5v9.260A3.500 3.500 0 1 0 11 17V8.600l7-1.560v4.720A3.500 3.500 0 1 0 20 15V2.500z"/><path class="slash" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" d="M3.500 3.500l17 17"/></svg>';
  var ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.500v13l11-6.500z"/></svg>';

  function tile(w, hgt, d, opacity) {
    return 'url("data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='" + w + "' height='" + hgt + "' viewBox='0 0 " + w + ' ' + hgt + "'><path fill='#fff' fill-opacity='" + (opacity || 1) + "' d='" + d + "'/></svg>") + '")';
  }
  // Snow hanging from the top edge (with a couple of drips), and two layers of drifts for the bottom. Each tile repeats seamlessly.
  var TILE_CAP = tile(600, 70, 'M0 0H600V30C570 30 560 48 530 46C505 44 500 26 470 28C450 29 448 60 430 60C412 60 414 30 390 28C350 25 340 44 300 42C270 40 262 22 230 24C205 26 204 52 188 52C172 52 174 28 150 26C110 22 100 40 60 38C35 37 25 30 0 30Z');
  var TILE_DRIFT = tile(600, 70, 'M0 70V34C40 34 70 14 130 16C190 18 210 40 270 40C330 40 350 20 420 20C490 20 520 34 600 34V70Z');
  // The illustrated mountains behind campus (supplied artwork), and a low line of snow for them to stand in.
  var TILE_MTN = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 732.02 69.02" preserveAspectRatio="none"><polygon fill="#003fa2" stroke="#003fa2" stroke-miterlimit="10" stroke-width="6.5" points="598.45 26.99 584.81 32.59 518.95 20.94 516.13 22.46 508.46 20.34 502.14 23.81 481.56 17.83 478.56 19.59 430.51 11.18 423.01 16.01 413.44 13.62 385.52 18.78 369.77 14.95 358 21.83 342.29 17.06 255.84 65.76 712.38 65.76 598.45 26.99"/><path fill="#fff" d="M481.34,22.39l2.55-2.55,19.4,7.65,4.87-5.47,10.2,7.39.81-7.09,67.68,20.24,11.82-13.22,113.71,36.42-113.93-38.77-13.64,5.6-65.86-11.65-2.82,1.52-7.67-2.12-6.32,3.47-20.58-5.98-3,1.76-48.05-8.41h0l-7.5,4.83-9.57-2.39-27.92,5.16-15.75-3.83-11.77,6.88-15.71-4.77-86.45,48.7,89.92-44.85,14.41,6.36,9.53-10.35,22.63,15.17-8.53-9.03,27.04-6.88,16.74,7.1,7.73-8.06L481.34,22.39Z"/><polygon fill="#003fa2" stroke="#003fa2" stroke-miterlimit="10" stroke-width="6.5" points="308.6 18.32 305.06 19.46 279.12 7.91 272.62 10.64 264.49 7.91 256.52 11.19 243.87 7.24 236.97 9.99 206.86 4.58 199.46 7.64 186.91 3.47 171.26 10.17 168.95 8.35 155.81 13.58 152.83 11.61 105.75 31.5 100.07 29.03 15.62 65.76 373.1 65.76 308.6 18.32"/><path fill="#fff" d="M185.58,9.09l9.08,8.98,12.53-11.53,11.52,9.42,1.89-6.87,13.3,6.87,8.42-6.31,14.45,7.2,7.27-6.87,7.1,3.43,7.98-3.65,25.26,14.74,3.33-3.55,65.39,44.81-64.5-47.44-3.54,1.14-25.94-11.55-6.5,2.73-8.13-2.73-7.97,3.28-12.65-3.95-6.9,2.75-30.11-5.41-7.4,3.06-12.55-4.17h0l-15.65,6.7-2.31-1.82-13.14,5.23-2.98-1.97-47.08,19.89-5.68-2.47L15.62,65.76l84.69-32.8,5.62,8.71,45.73-27.7,4.99,6.87,10.09-8.31.66,13.74"/><polygon fill="#003fa2" stroke="#003fa2" stroke-miterlimit="10" stroke-width="6.5" points="656.82 65.49 556.19 20.99 519.33 41.15 514.66 37.36 505.65 39.48 477.13 26.9 448.59 37.39 433.39 27.4 420.33 29.32 412.41 27.4 354.97 65.76 656.82 65.49"/><polygon fill="#fff" points="556.19 23.65 656.82 65.49 556.19 20.99 556.19 20.99 519.33 41.15 514.66 37.36 505.65 39.48 477.13 23.92 448.59 37.39 433.39 27.4 420.33 29.32 412.41 27.4 354.97 65.76 413.28 30.43 418.6 32.67 434.42 30.59 472.92 56.01 455.41 39.98 477.43 28.08 503.43 44.19 512.15 40.2 532.67 56.86 531.71 45.64 556.19 23.65"/><polygon fill="#003fa2" stroke="#003fa2" stroke-miterlimit="10" stroke-width="6.5" points="363.79 48.06 354.92 31.97 320.04 40.46 303.35 30.74 274.31 45.29 262.42 40.49 126.41 65.76 392.46 65.76 363.79 48.06"/><path fill="#fff" d="M316.01,42.07l-13.3,9.47,48.17-16.07,11.87,17.8,29.71,12.49-28.67-17.7-8.87-16.09-34.88,8.49-16.69-9.72h0l-29.04,14.55-11.89-4.8-136.01,25.27,132.13-19.21,18.84,3.22,25.9-17.18L316.01,42.07Z"/><polygon fill="#fff" points="447.34 46.87 448.15 46.71 447.77 44.73 443.59 45.53 443.97 47.48 444.67 47.35 443.81 50.43 441.87 47.88 442.58 47.75 442.2 45.8 438.03 46.6 438.41 48.58 439.21 48.42 442.82 52.83 443.39 55.8 442.51 55.97 442.9 57.98 447.45 57.11 447.07 55.09 446.19 55.26 445.62 52.3 447.34 46.87"/></svg>') + '")';
  var TILE_GROUND = tile(600, 20, 'M0 20V11C60 11 90 4 160 5C240 6 270 13 340 12C420 11 450 5 520 6C560 7 580 11 600 11V20Z');
  var TILE_DRIFT_BACK = tile(440, 70, 'M0 70V30C50 30 80 6 150 8C230 10 250 36 320 30C370 26 400 30 440 30V70Z', 0.38);

  var CSS = `
:host{display:block;container:cfp / inline-size}
*,*::before,*::after{box-sizing:border-box}

/* ---------- section ---------- */
.cfp{--pt:26px;--px:14px;--pb:34px;--cap:0px;--drift:0px;--mw:1.5;position:relative;isolation:isolate;overflow:hidden;min-height:var(--cfp-min-height,0);
  padding:calc(var(--pt) + var(--cap)) var(--px) calc(var(--pb) + var(--drift));
  color:#fff;font-family:${F_BODY};font-size:16px;font-weight:400;line-height:1.45;letter-spacing:normal;text-align:center;text-transform:none;
  -webkit-font-smoothing:antialiased;-webkit-text-size-adjust:100%;
  background:radial-gradient(95% 520px at 50% 0,rgba(0,71,186,.95),rgba(0,71,186,0) 72%),linear-gradient(180deg,rgba(0,0,0,0) 55%,rgba(0,0,0,.32)),${NAVY}}
.snow{position:absolute;inset:0;z-index:3;width:100%;height:100%;pointer-events:none}
.sr{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}

/* snowy edges: the white page around the section reads as snow */
.cfp.has-edge{--cap:42px;--drift:54px}
.cap,.drift{position:absolute;left:0;right:0;pointer-events:none;background-repeat:repeat-x;background-size:auto 100%}
.cap{top:-1px;z-index:2;height:var(--cap);background-image:${TILE_CAP};background-position:40% 0;filter:drop-shadow(0 3px 4px rgba(0,0,0,.2))}
.drift{bottom:-1px;z-index:2;height:var(--drift);background-image:${TILE_DRIFT};background-position:30% 0;filter:drop-shadow(0 -3px 6px rgba(0,0,0,.16))}
.drift--back{z-index:1;height:calc(var(--drift)*1.35);background-image:${TILE_DRIFT_BACK};background-position:70% 0;filter:none}
/* mountains instead of drifts: wider than the screen on phones (so the Y stays readable), full width from tablets up */
.cfp.has-edge.has-mtn{--drift:calc(var(--mw)*9.43cqi)}
.mtn{position:absolute;bottom:-1px;left:calc((1 - var(--mw))*60%);z-index:1;width:calc(var(--mw)*100%);aspect-ratio:732.02 / 69.02;pointer-events:none;background:${TILE_MTN} no-repeat 50% 100% / 100% 100%}
.ground{position:absolute;left:0;right:0;bottom:-1px;z-index:2;height:calc(var(--drift)*.15);min-height:8px;pointer-events:none;background:${TILE_GROUND} repeat-x 35% 0 / auto 100%;clip-path:inset(1.5px 0 0 0)}
.has-edge .lights{top:calc(var(--cap)*.38)}

/* string lights */
.lights{position:absolute;top:0;left:50%;z-index:1;display:flex;transform:translateX(-50%);pointer-events:none}
.lights svg{flex:none;width:72px;height:30px;overflow:visible}
.lights path{fill:none;stroke:rgba(255,255,255,.38);stroke-width:1.2}
.lights rect{fill:${SILVER}}
.lights circle{fill:#fff;filter:drop-shadow(0 0 5px rgba(255,255,255,.95));animation:tw 3.4s ease-in-out infinite}
.lights svg:nth-child(3n+1) circle{animation-delay:-1.1s}
.lights svg:nth-child(3n+2) circle{animation-delay:-2.3s}
@keyframes tw{0%,100%{opacity:1}50%{opacity:.22}}

/* easter egg: the flyer, and a column of invisible markers used to tell which part of the calendar is on screen */
.rail{position:absolute;inset:0;z-index:0;pointer-events:none;visibility:hidden}
.rail i{position:absolute;left:50%;width:1px;height:1px}
.egg{position:absolute;top:0;left:0;z-index:4;display:block;width:clamp(92px,13cqi,136px);line-height:0;cursor:pointer;-webkit-tap-highlight-color:transparent;will-change:transform}
.egg[hidden]{display:none}
.egg img{display:block;width:100%;height:auto;image-rendering:pixelated;filter:drop-shadow(0 4px 6px rgba(0,0,0,.35));animation:bob 1.1s ease-in-out infinite alternate;-webkit-user-drag:none;user-select:none}
@media (hover:hover){.egg:hover img{filter:drop-shadow(0 0 10px rgba(255,255,255,.9))}}
@keyframes bob{from{transform:translateY(-4px) rotate(-3deg)}to{transform:translateY(4px) rotate(3deg)}}

/* header */
.hd{position:relative;z-index:2;max-width:860px;margin:0 auto;padding:34px 2px 22px}
.eyebrow{margin:0 0 8px;font-family:${F_DISPLAY};font-weight:700;font-size:13px;letter-spacing:.34em;text-indent:.34em;text-transform:uppercase;opacity:.88}
.title{margin:0;font-family:${F_DISPLAY};font-weight:900;font-stretch:condensed;font-size:16cqi;line-height:.9;letter-spacing:.01em;text-transform:uppercase;color:#fff}
.title .w{display:inline-block;white-space:nowrap;margin:0 .03em}
.title .l{display:inline-block;text-shadow:0 3px 0 rgba(0,0,0,.22);
  animation:rise .7s cubic-bezier(.2,.8,.2,1) both,glint 7s ease-in-out infinite;
  animation-delay:calc(var(--i)*45ms),calc(1.5s + var(--i)*110ms)}
@keyframes rise{from{opacity:0;transform:translateY(.35em) rotate(4deg)}to{opacity:1;transform:none}}
@keyframes glint{0%,13%,100%{text-shadow:0 3px 0 rgba(0,0,0,.22)}6%{text-shadow:0 3px 0 rgba(0,0,0,.22),0 0 16px rgba(255,255,255,.95),0 0 42px rgba(255,255,255,.6)}}
.sub{max-width:540px;margin:14px auto 0;font-size:15px;line-height:1.45;opacity:.92}
.note{max-width:540px;margin:7px auto 0;font-size:13px;line-height:1.4;opacity:.78;text-wrap:balance}
.note svg{display:inline-block;width:13px;height:13px;margin-right:6px;vertical-align:-2px}
.status{display:inline-flex;align-items:center;gap:9px;margin:16px 0 0;padding:7px 15px 7px 13px;border:1px solid rgba(255,255,255,.4);border-radius:999px;background:rgba(0,0,0,.2);
  font-family:${F_DISPLAY};font-weight:700;font-size:13px;line-height:1.2;letter-spacing:.14em;text-transform:uppercase}
.status::before{content:"";flex:none;width:7px;height:7px;border-radius:50%;background:#fff;box-shadow:0 0 8px #fff;animation:tw 1.8s ease-in-out infinite}
.music{-webkit-appearance:none;appearance:none;position:absolute;top:calc(var(--cap)*.38 + 40px);right:var(--px);z-index:4;display:grid;place-items:center;width:42px;height:42px;margin:0;padding:0;
  border:1px solid rgba(255,255,255,.45);border-radius:50%;background:rgba(0,0,0,.22);color:#fff;cursor:pointer;
  transition:background .2s,color .2s,border-color .2s;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.music:hover{background:rgba(255,255,255,.16)}
.music:focus-visible{outline:3px solid #fff;outline-offset:3px}
.music svg{display:block;width:20px;height:20px}
.music .note{opacity:.6}
.music.is-on,.music.is-on:hover{background:#fff;border-color:#fff;color:${ROYAL}}
.music.is-on .note{opacity:1}
.music.is-on .slash{display:none}

/* ---------- grid ---------- */
.grid{position:relative;z-index:2;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;max-width:1180px;margin:0 auto;padding:0;list-style:none}
.cell{--u:1cqw;min-width:0;container-type:inline-size;animation:deal .6s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(.3s + var(--i)*55ms)}
.cell--gd{--u:1.5px;grid-column:1 / -1}
@keyframes deal{from{opacity:0;transform:translateY(26px) rotate(-5deg) scale(.92)}to{opacity:1;transform:none}}

/* ---------- card ---------- */
.card{-webkit-appearance:none;appearance:none;position:relative;display:block;width:100%;aspect-ratio:5 / 7;margin:0;padding:0;border:0;border-radius:calc(var(--u)*7.5);overflow:hidden;
  background:#fff;color:#fff;font:inherit;font-family:${F_DISPLAY};font-stretch:condensed;text-align:left;text-transform:uppercase;cursor:pointer;
  box-shadow:0 8px 20px rgba(0,0,0,.36);transition:transform .28s cubic-bezier(.2,.8,.2,1),box-shadow .28s,filter .28s;
  -webkit-tap-highlight-color:transparent;touch-action:manipulation}
.card:focus-visible{outline:3px solid #fff;outline-offset:3px}
.card:active{transform:scale(.97)}
@media (hover:hover){.card:not(.is-locked):hover{transform:translateY(-6px) rotate(-1.2deg);box-shadow:0 18px 34px rgba(0,0,0,.46)}}
.cell--gd .card{aspect-ratio:16 / 6.6}

.art{position:absolute;inset:calc(var(--u)*3.6);border-radius:calc(var(--u)*5);overflow:hidden;background:linear-gradient(160deg,${ROYAL},${NAVY} 78%);transition:filter .3s}
.art::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(135deg,rgba(255,255,255,.07) 0 2px,transparent 2px 14px)}
.art::after{content:"";position:absolute;inset:auto 0 0;height:58%;background:linear-gradient(180deg,rgba(0,45,95,0),rgba(0,45,95,.94))}
.art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center top}
.cell--gd .art img{object-position:center}
/* Gameday: navy tint over the whole photo so the white lettering stays readable */
.cell--gd .art::after{inset:0;height:auto;background:linear-gradient(180deg,rgba(0,45,95,.5),rgba(0,45,95,.42) 45%,rgba(0,45,95,.8))}

.idx{position:absolute;top:0;left:0;z-index:2;display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*2);min-width:calc(var(--u)*25);
  padding:calc(var(--u)*5.5) calc(var(--u)*4) calc(var(--u)*5) calc(var(--u)*5);border-bottom-right-radius:calc(var(--u)*5);background:#fff;color:${ROYAL};
  font-weight:900;font-size:calc(var(--u)*19);line-height:.8;transition:background .3s}
.idx b{font-weight:inherit}
/* two-digit numbers: pull the digits together so the gap between them is about half the default */
.idx b.dd{letter-spacing:-.085em;margin-right:.085em}
.date .dd{letter-spacing:-.07em;margin-right:.09em} /* same halving; the date starts from .02em tracking */
.idx svg{display:block;width:calc(var(--u)*15);height:auto;aspect-ratio:109.4 / 95.2}
.cell--gd .idx svg{width:calc(var(--u)*23)}

.date{position:absolute;right:calc(var(--u)*9);bottom:calc(var(--u)*8.5);z-index:2;display:flex;flex-direction:column;align-items:flex-end;gap:calc(var(--u)*2);text-align:right;line-height:.9;text-shadow:0 1px 3px rgba(0,0,0,.55)}
.date small{margin-right:-.16em;font-size:calc(var(--u)*9.5);font-weight:700;letter-spacing:.16em;opacity:.88}
.date b{font-size:calc(var(--u)*15.5);font-weight:900;letter-spacing:.02em}

.gd{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.2cqw;text-align:center;text-shadow:0 2px 10px rgba(0,0,0,.5)}
.gd b{font-size:clamp(38px,13.5cqw,96px);font-weight:900;line-height:.86;letter-spacing:.05em;text-indent:.05em}
.gd small{font-size:clamp(11px,3.3cqw,18px);font-weight:700;letter-spacing:.3em;text-indent:.3em;opacity:.92}

.badge{position:absolute;top:calc(var(--u)*7.5);right:calc(var(--u)*7.5);z-index:2;display:none;align-items:center;justify-content:center}
.badge--lock{width:calc(var(--u)*18);height:calc(var(--u)*18);border:1px solid rgba(255,255,255,.55);border-radius:50%;background:rgba(0,0,0,.42)}
.badge--lock svg{width:58%;height:58%}
.badge--today{padding:calc(var(--u)*3) calc(var(--u)*5);border-radius:99px;background:#fff;color:${ROYAL};font-size:calc(var(--u)*8.5);font-weight:900;line-height:1;letter-spacing:.12em;text-indent:.12em}
.is-locked .badge--lock,.is-today .badge--today{display:flex}

/* highlighted card: ribbon off the right edge + a slow white glow */
.flag{position:absolute;top:calc(var(--u)*8);right:0;z-index:2;padding:calc(var(--u)*3.4) calc(var(--u)*5.5) calc(var(--u)*3.4) calc(var(--u)*9);background:#fff;color:${ROYAL};
  font-size:calc(var(--u)*8.5);font-weight:900;line-height:1;letter-spacing:.1em;white-space:nowrap;clip-path:polygon(0 0,100% 0,100% 100%,0 100%,calc(var(--u)*4.5) 50%)}
.is-feat .badge{top:calc(var(--u)*27)}
.card.is-feat{box-shadow:0 0 22px 5px rgba(255,255,255,.6),0 8px 20px rgba(0,0,0,.36);animation:feat 3.2s ease-in-out infinite}
@keyframes feat{0%,100%{box-shadow:0 0 14px 2px rgba(255,255,255,.45),0 8px 20px rgba(0,0,0,.36)}50%{box-shadow:0 0 34px 10px rgba(255,255,255,.8),0 8px 20px rgba(0,0,0,.36)}}
.card.is-locked{background:${SILVER};cursor:default;box-shadow:0 4px 12px rgba(0,0,0,.3)}
.is-locked .idx,.is-locked .flag{background:${SILVER};color:${NAVY}}
.card.is-feat.is-locked{animation:none}
.is-locked .art{filter:saturate(.55) brightness(.74)}
.card.is-today{z-index:1;transform:scale(1.045);animation:pulse 2.4s ease-in-out infinite}
.card.is-today:active{transform:scale(1.01)}
@media (hover:hover){.card.is-today:hover{transform:scale(1.045) translateY(-6px) rotate(-1.2deg)}}
@keyframes pulse{0%,100%{box-shadow:0 0 0 3px #fff,0 0 0 0 rgba(255,255,255,.4),0 10px 28px rgba(0,0,0,.4)}50%{box-shadow:0 0 0 3px #fff,0 0 26px 7px rgba(255,255,255,.5),0 10px 28px rgba(0,0,0,.4)}}
/* days already gone by: greyed back so today stands out; colour returns on hover or keyboard focus, and they still open */
.card.is-past{filter:grayscale(1) brightness(.58);box-shadow:0 3px 8px rgba(0,0,0,.28);animation:none}
.is-past .flag{display:none}
.card.is-past:focus-visible{filter:none}
@media (hover:hover){.card.is-past:hover{filter:none}}
.card.is-lifted{visibility:hidden}

.msg{position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(var(--u)*4);padding:calc(var(--u)*6);
  background:rgba(0,45,95,.95);text-align:center;opacity:0;pointer-events:none;transition:opacity .2s}
.msg svg{width:calc(var(--u)*18);height:calc(var(--u)*18)}
.msg small{font-size:calc(var(--u)*9.5);font-weight:700;letter-spacing:.18em;text-indent:.18em}
.msg b{font-size:calc(var(--u)*16);font-weight:900;line-height:.95}
.card.show-msg .msg{opacity:1}
.card.shake{animation:shake .42s}
@keyframes shake{20%{transform:translateX(-4px) rotate(-1deg)}40%{transform:translateX(4px) rotate(1deg)}60%{transform:translateX(-3px)}80%{transform:translateX(2px)}}

@container cfp (min-width:560px){
  .cfp{--pt:34px;--px:24px;--pb:44px;--mw:1.25}
  .cfp.has-edge{--cap:52px;--drift:66px}
  .grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
  .title{font-size:clamp(62px,10cqi,108px)}
  .sub{font-size:16px}
  .cell--gd{--u:1.7px}
  .cell--gd .card{aspect-ratio:16 / 4.6}
}
@container cfp (min-width:900px){
  .cfp{--pt:40px;--px:32px;--pb:56px;--mw:1}
  .cfp.has-edge{--cap:60px;--drift:78px}
  .grid{grid-template-columns:repeat(6,minmax(0,1fr));gap:18px}
  .cell--gd{--u:1.9px}
  .cell--gd .card{aspect-ratio:16 / 3.3}
}

/* ---------- opened card (overlay) ---------- */
.ov{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:16px;perspective:1500px;
  font-family:${F_BODY};font-size:16px;font-weight:400;line-height:1.5;letter-spacing:normal;text-align:left;text-transform:none;color:#22272e;-webkit-font-smoothing:antialiased}
.ov[hidden]{display:none}
.bd{position:absolute;inset:0;background:rgba(0,20,44,.88);opacity:0;transition:opacity .35s}
.ov.is-in .bd{opacity:1}
.flip{position:relative;width:min(560px,100%);border-radius:18px;background:#fff;box-shadow:0 30px 80px rgba(0,0,0,.55);outline:0;will-change:transform}
.front{position:absolute;inset:0;z-index:2;padding:10px;border-radius:18px;background:#fff;opacity:0;pointer-events:none}
.fart{position:relative;display:grid;place-items:center;width:100%;height:100%;border-radius:11px;overflow:hidden;background:linear-gradient(160deg,${ROYAL},${NAVY} 78%);
  color:#fff;font-family:${F_DISPLAY};font-stretch:condensed;font-weight:900;text-transform:uppercase}
.fart img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center top}
.fnum{position:relative;font-size:170px;line-height:1;text-shadow:0 4px 24px rgba(0,0,0,.45)}
.fnum.is-gd{font-size:74px;letter-spacing:.05em}
.backwrap{position:relative}
.back{position:relative;border-radius:18px;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px)}
.x{position:absolute;top:10px;right:10px;z-index:5;display:grid;place-items:center;width:40px;height:40px;padding:0;border:2px solid #fff;border-radius:50%;background:${NAVY};color:#fff;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.35);transition:background .2s,transform .2s}
.x:hover{background:${ROYAL};transform:rotate(90deg)}
.x:focus-visible,.btn:focus-visible{outline:3px solid ${ROYAL};outline-offset:2px}
.x svg{width:18px;height:18px}

.media{position:relative;aspect-ratio:16 / 9;overflow:hidden;background:${NAVY}}
.media>img,.media>video,.media>iframe{position:absolute;inset:0;display:block;width:100%;height:100%;border:0}
.media>img{object-fit:cover}
.media>video{object-fit:contain;background:#000}
.media.is-auto{aspect-ratio:auto}
.media.is-sprite{background:radial-gradient(circle at 50% 62%,${ROYAL},${NAVY} 78%)}
.media.is-sprite>img{box-sizing:border-box;padding:3.5% 0;object-fit:contain;image-rendering:pixelated;filter:drop-shadow(0 6px 10px rgba(0,0,0,.4))}
.media.is-auto>img{position:static;height:auto;max-height:62vh;object-fit:contain}
.mph{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#fff;
  font-family:${F_DISPLAY};font-weight:700;font-size:13px;letter-spacing:.22em;text-indent:.22em;text-transform:uppercase;
  background:repeating-linear-gradient(135deg,rgba(255,255,255,.07) 0 2px,transparent 2px 14px),linear-gradient(160deg,${ROYAL},${NAVY} 78%)}
.mph i{display:grid;place-items:center;width:58px;height:58px;border:2px solid rgba(255,255,255,.85);border-radius:50%}
.mph svg{width:26px;height:26px}

.body{padding:22px 22px 26px}
.no-media .body{padding-top:30px}
.no-media .kick,.no-media .ttl{padding-right:44px}
.kick{margin:0 0 7px;font-family:${F_DISPLAY};font-weight:800;font-size:13px;line-height:1.2;letter-spacing:.2em;text-transform:uppercase;color:${ROYAL}}
.ttl{margin:0 0 12px;font-family:${F_DISPLAY};font-stretch:condensed;font-weight:900;font-size:clamp(28px,7.4vw,38px);line-height:1;text-transform:uppercase;color:${NAVY}}
.txt{font-size:16px;line-height:1.55}
.txt>:first-child{margin-top:0}
.txt>:last-child{margin-bottom:0}
.txt p,.txt ul,.txt ol{margin:0 0 12px}
.txt ul,.txt ol{padding-left:20px}
.txt li{margin:0 0 5px}
.txt a{color:${ROYAL};font-weight:600}
.sec{margin-top:22px;padding-top:20px;border-top:1px solid #dfe3e8}
.ttl2{margin:0 0 12px;font-family:${F_DISPLAY};font-stretch:condensed;font-weight:900;font-size:clamp(22px,5.8vw,28px);line-height:1;text-transform:uppercase;color:${NAVY}}
.sec .media{margin:0 0 14px;border-radius:10px}
.btns{display:flex;flex-wrap:wrap;gap:10px;margin:2px 0 18px}
.btns:last-child{margin-bottom:0}
.btn{flex:1 1 190px;display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:12px 22px;border:2px solid ${ROYAL};border-radius:8px;background:${ROYAL};color:#fff;
  font-family:${F_DISPLAY};font-weight:800;font-size:16px;line-height:1.1;letter-spacing:.13em;text-align:center;text-decoration:none;text-transform:uppercase;transition:background .2s,border-color .2s,color .2s}
.btn:hover{background:${NAVY};border-color:${NAVY}}
.btn--alt{background:#fff;color:${ROYAL}}
.btn--alt:hover{background:${ROYAL};border-color:${ROYAL};color:#fff}

/* inside an iframe, open next to the tapped card: the middle of the iframe may be off the fan's screen */
.ov.is-framed{position:absolute;inset:auto;top:0;left:0;width:100%;place-items:start center;padding:0 16px}
.ov.is-framed .back{max-height:min(680px,calc(100vh - 32px))}

@media (prefers-reduced-motion:reduce){
  *,*::before,*::after{animation:none!important;transition:none!important}
}
`;

  /* ---------- helpers ---------- */
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null || v === false) return;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = v;
        else if (k === 'html') el.innerHTML = v;
        else el.setAttribute(k, v);
      });
    }
    (kids || []).forEach(function (kid) { if (kid) el.appendChild(kid); });
    return el;
  }
  function styleTag() { return h('style', { text: CSS }); }
  // Firefox will not pick a font by its internal name from a plain font list, and @font-face rules are ignored inside the
  // calendar's sealed styles. So register the face once at page level under a private name. Devices that don't have it
  // (Android, Windows) simply move on to the next font in the list.
  function addDisplayFont() {
    if (document.getElementById('cfp12-font')) return;
    var st = h('style', { id: 'cfp12-font', text: '@font-face{font-family:"CFP12 Display";src:local("HelveticaNeue-CondensedBlack"),local("Helvetica Neue Condensed Black");font-weight:100 900;font-stretch:50% 200%}' });
    (document.head || document.documentElement).appendChild(st);
  }
  function parseYMD(s) { var p = String(s).split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
  function toYMD(d) { return d.toISOString().slice(0, 10); }

  var params = CONFIG.allowPreviewParams ? new URLSearchParams(window.location.search) : null;
  var previewAll = !!params && params.get('cfpPreview') === 'all';
  var previewDate = params && /^\d{4}-\d{2}-\d{2}$/.test(params.get('cfpDate') || '') ? params.get('cfpDate') : null;
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function todayYMD() {
    if (previewDate) return previewDate;
    try {
      var parts = {};
      new Intl.DateTimeFormat('en-US', { timeZone: CONFIG.timeZone, year: 'numeric', month: '2-digit', day: '2-digit' })
        .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
      return parts.year + '-' + parts.month + '-' + parts.day;
    } catch (e) {
      var n = new Date();
      return n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2);
    }
  }

  /* ---------- normalise the 13 days ---------- */
  var gamedayDate = parseYMD(CONFIG.gameday);
  var total = CONFIG.days.length;
  var DAYS = CONFIG.days.map(function (cfg, i) {
    var isGD = i === total - 1;
    var dt = cfg.date ? parseYMD(cfg.date) : new Date(gamedayDate.getTime() - (total - 1 - i) * 864e5);
    var d = {
      n: CONFIG.countdown ? total - 1 - i : i + 1, isGD: isGD, date: toYMD(dt),
      wd: WD[dt.getUTCDay()], mo: MO[dt.getUTCMonth()], dom: dt.getUTCDate(),
      long: WD_LONG[dt.getUTCDay()] + ', ' + MO_LONG[dt.getUTCMonth()] + ' ' + dt.getUTCDate(),
      state: 'open', card: null
    };
    d.name = isGD ? CONFIG.gamedayLabel
      : CONFIG.countdown ? d.n + (d.n === 1 ? ' Day ' : ' Days ') + CONFIG.countdownLabel
      : 'Day ' + d.n;
    d.short = d.wd + ', ' + d.mo + ' ' + d.dom;
    d.wdLong = WD_LONG[dt.getUTCDay()];
    // When a locking card opens: on its own date for Gameday and lockUntilDay cards, otherwise a set number of days early.
    var ut = new Date(dt.getTime() - (isGD || cfg.lockUntilDay ? 0 : Math.max(0, CONFIG.unlockDaysAhead || 0)) * 864e5);
    d.locks = !!cfg.lockUntilDay || !!CONFIG.lockFutureDays;
    d.unlock = toYMD(ut);
    d.unlockShort = WD[ut.getUTCDay()] + ', ' + MO[ut.getUTCMonth()] + ' ' + ut.getUTCDate();
    d.unlockLong = WD_LONG[ut.getUTCDay()] + ', ' + MO_LONG[ut.getUTCMonth()] + ' ' + ut.getUTCDate();
    d.held = !!cfg.locked;          // locked by hand: no date opens it
    if (d.held) { d.locks = true; d.unlockShort = 'Soon'; d.unlockLong = 'soon'; }
    Object.keys(cfg).forEach(function (k) { if (!(k in d) || k === 'date') d[k] = k === 'date' ? d.date : cfg[k]; });
    return d;
  });

  var today = todayYMD();
  function stateOf(d) {
    if (d.locks && !previewAll && (d.held || d.unlock > today)) return 'locked';
    if (d.date === today) return 'today';
    // Days already gone by are greyed back while the countdown is still running; once the game is over nothing is greyed.
    return d.date < today && today <= DAYS[total - 1].date ? 'past' : 'open';
  }
  function statusText() {
    var first = DAYS[0], last = DAYS[total - 1];
    if (today < first.date) return (CONFIG.countdown ? 'Countdown starts ' : 'Day 1 unlocks ') + first.short;
    if (today > last.date) return 'Thanks for counting down with us';
    if (today === last.date) return 'It’s ' + CONFIG.gamedayLabel;
    for (var i = 0; i < total; i++) if (DAYS[i].date === today) {
      return CONFIG.countdown ? DAYS[i].name : 'Day ' + DAYS[i].n + ' of ' + (total - 1) + ' is unlocked';
    }
    return 'A new card unlocks every day';
  }

  /* ---------- state shared across functions ---------- */
  var root, section, statusEl, noteEl, liveEl, ov, flip, front, fart, backwrap, back, closeBtn;
  var activeDay = null, busy = false, wantClose = false, openedAt = 0, prevOverflow = '', msgTimer = 0;
  var framed = false;
  try { framed = window.self !== window.top; } catch (e) { framed = true; }

  /* ---------- music: off until the fan taps the button; steps aside for videos and hidden tabs ---------- */
  var music = { btn: null, audio: null, want: false, video: false };
  function buildMusicButton() {
    if (!CONFIG.music || !CONFIG.music.src) return null;
    music.btn = h('button', { class: 'music', type: 'button', 'aria-pressed': 'false', 'aria-label': 'Background music', title: 'Turn music on', html: ICON_NOTE });
    music.btn.addEventListener('click', function () {
      if (!music.audio) {
        var a = music.audio = new Audio();
        a.loop = true;
        a.preload = 'auto';
        a.volume = Math.max(0, Math.min(1, CONFIG.music.volume == null ? 0.5 : CONFIG.music.volume));
        a.addEventListener('error', function () { music.want = false; syncMusic(); });
        a.src = CONFIG.music.src;
      }
      music.want = !music.want;
      syncMusic();
    });
    return music.btn;
  }
  function syncMusic() {
    if (!music.btn) return;
    var a = music.audio;
    if (a) {
      var should = music.want && !music.video && !document.hidden;
      if (should && a.paused) {
        var p = a.play();
        if (p && p.catch) p.catch(function () { if (!a.paused) return; music.want = false; syncMusic(); });
      } else if (!should && !a.paused) {
        a.pause();
      }
    }
    music.btn.classList.toggle('is-on', music.want);
    music.btn.setAttribute('aria-pressed', music.want ? 'true' : 'false');
    music.btn.title = music.want ? 'Turn music off' : 'Turn music on';
  }

  /* ---------- build: calendar ---------- */
  function buildCard(d, i) {
    var cell = h('li', { class: 'cell' + (d.isGD ? ' cell--gd' : '') });
    cell.style.setProperty('--i', i);
    var art = h('span', { class: 'art' });
    if (d.cardImage) {
      var img = h('img', { src: d.cardImage, alt: '', loading: 'lazy', decoding: 'async' });
      if (d.cardImagePosition) img.style.objectPosition = d.cardImagePosition;
      img.onerror = function () { img.remove(); };
      art.appendChild(img);
    }
    var idxHtml = (d.isGD ? '' : '<b' + (d.n > 9 ? ' class="dd"' : '') + '>' + d.n + '</b>') + ICON_HELMET;
    var card = h('button', { class: 'card' + (d.highlight ? ' is-feat' : ''), type: 'button' }, [
      art,
      h('span', { class: 'idx', 'aria-hidden': 'true', html: idxHtml }),
      d.isGD
        ? h('span', { class: 'gd', 'aria-hidden': 'true' }, [h('b', { text: CONFIG.gamedayLabel }), h('small', { text: d.wd + ' · ' + d.mo + ' ' + d.dom })])
        : h('span', { class: 'date', 'aria-hidden': 'true' }, [h('small', { text: d.wd }), h('b', { html: d.mo + ' ' + (d.dom > 9 ? '<span class="dd">' + d.dom + '</span>' : d.dom) })]),
      d.highlight ? h('span', { class: 'flag', 'aria-hidden': 'true', text: d.highlight }) : null,
      h('span', { class: 'badge badge--lock', 'aria-hidden': 'true', html: ICON_LOCK }),
      h('span', { class: 'badge badge--today', 'aria-hidden': 'true', text: 'Today' }),
      h('span', { class: 'msg', 'aria-hidden': 'true' }, [h('span', { html: ICON_LOCK }), h('small', { text: 'Unlocks' }), h('b', { text: d.unlockShort })])
    ]);
    card.addEventListener('click', function () {
      if (d.state === 'locked') nudge(d); else openDay(d);
    });
    d.card = card;
    cell.appendChild(card);
    return cell;
  }

  function buildCalendar(mount) {
    root = mount.attachShadow({ mode: 'open' });
    root.appendChild(styleTag());

    var lights = h('div', { class: 'lights', 'aria-hidden': 'true' });
    var seg = '';
    for (var s = 0; s < 36; s++) seg += '<svg viewBox="0 0 72 30"><path d="M0 2Q36 26 72 2"/><rect x="34.300" y="13.500" width="3.400" height="3.500" rx=".8"/><circle cx="36" cy="20" r="3.500"/></svg>';
    lights.innerHTML = seg;

    var titleText = CONFIG.titleLines.join(' ');
    var title = h('h2', { class: 'title', 'aria-label': titleText });
    var inner = h('span', { 'aria-hidden': 'true' });
    var li = 0;
    CONFIG.titleLines.forEach(function (line) {
      var w = h('span', { class: 'w' });
      line.split('').forEach(function (ch) {
        if (ch === ' ') { w.appendChild(document.createTextNode(' ')); return; }
        var l = h('span', { class: 'l', text: ch });
        l.style.setProperty('--i', li++);
        w.appendChild(l);
      });
      inner.appendChild(w);
      inner.appendChild(document.createTextNode(' '));
    });
    title.appendChild(inner);

    statusEl = h('p', { class: 'status' });
    noteEl = CONFIG.lockNote ? h('p', { class: 'note', html: ICON_LOCK }) : null;
    if (noteEl) noteEl.appendChild(h('span', { text: CONFIG.lockNote }));
    liveEl = h('div', { class: 'sr', 'aria-live': 'polite' });
    var grid = h('ul', { class: 'grid' }, DAYS.map(buildCard));
    var canvas = CONFIG.snow && !reduceMotion ? h('canvas', { class: 'snow', 'aria-hidden': 'true' }) : null;

    var edged = CONFIG.edge === 'snow';
    var mtn = edged && CONFIG.bottom === 'mountains';
    section = h('section', { class: 'cfp' + (edged ? ' has-edge' : '') + (mtn ? ' has-mtn' : ''), 'aria-label': titleText }, [
      edged ? h('div', { class: 'cap', 'aria-hidden': 'true' }) : null,
      edged ? h('div', { class: mtn ? 'mtn' : 'drift drift--back', 'aria-hidden': 'true' }) : null,
      edged ? h('div', { class: mtn ? 'ground' : 'drift', 'aria-hidden': 'true' }) : null,
      lights,
      h('header', { class: 'hd' }, [
        CONFIG.eyebrow ? h('p', { class: 'eyebrow', text: CONFIG.eyebrow }) : null,
        title,
        CONFIG.subtitle ? h('p', { class: 'sub', text: CONFIG.subtitle }) : null,
        noteEl,
        statusEl
      ]),
      buildMusicButton(),
      grid,
      canvas,
      liveEl
    ]);
    root.appendChild(section);
    if (canvas) startSnow(canvas, section);
    startEgg(section);
  }

  function refresh() {
    today = todayYMD();
    DAYS.forEach(function (d) {
      d.state = stateOf(d);
      d.card.classList.toggle('is-locked', d.state === 'locked');
      d.card.classList.toggle('is-today', d.state === 'today');
      d.card.classList.toggle('is-past', d.state === 'past');
      d.card.setAttribute('aria-disabled', d.state === 'locked' ? 'true' : 'false');
      d.card.setAttribute('aria-label', d.name + ', ' + d.long + '. ' + (d.state === 'locked'
        ? 'Locked. Opens ' + d.unlockLong + '.'
        : (d.title ? d.title + (/[.!?]$/.test(d.title) ? ' ' : '. ') : '') + (d.highlight && d.state !== 'past' ? d.highlight + '. ' : '') + (d.state === 'past' ? 'Past day. ' : '') + (d.state === 'today' ? 'Unlocked today. ' : '') + 'Open card.'));
    });
    statusEl.textContent = statusText();
    if (noteEl) noteEl.hidden = !DAYS.some(function (d) { return d.state === 'locked'; });
  }

  function nudge(d) {
    var c = d.card;
    clearTimeout(msgTimer);
    DAYS.forEach(function (o) { o.card.classList.remove('show-msg', 'shake'); });
    void c.offsetWidth;
    c.classList.add('show-msg', 'shake');
    liveEl.textContent = d.name + ' unlocks ' + d.unlockLong + '.';
    msgTimer = setTimeout(function () { c.classList.remove('show-msg', 'shake'); }, 1900);
  }

  /* ---------- build: opened card ---------- */
  function buildOverlay() {
    var host = h('div', { 'data-cfp12-overlay': '' });
    var r = host.attachShadow({ mode: 'open' });
    r.appendChild(styleTag());
    fart = h('div', { class: 'fart' });
    front = h('div', { class: 'front', 'aria-hidden': 'true' }, [fart]);
    back = h('div', { class: 'back' });
    closeBtn = h('button', { class: 'x', type: 'button', 'aria-label': 'Close', html: ICON_X });
    backwrap = h('div', { class: 'backwrap' }, [back, closeBtn]);
    flip = h('div', { class: 'flip', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'cfp12-ttl', tabindex: '-1' }, [front, backwrap]);
    var bd = h('div', { class: 'bd' });
    ov = h('div', { class: 'ov', hidden: '' }, [bd, flip]);
    r.appendChild(ov);
    document.body.appendChild(host);

    // any tap or click that is not on the card itself closes it
    // (except the second half of a double-tap on the card that opened it)
    ov.addEventListener('click', function (e) { if (!flip.contains(e.target) && Date.now() - openedAt > 350) closeDay(); });
    bd.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
    closeBtn.addEventListener('click', closeDay);
    ov.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var f = Array.prototype.slice.call(flip.querySelectorAll('button,a[href],video[controls],iframe'));
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1], cur = r.activeElement;
      if (e.shiftKey && (cur === first || cur === flip)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && cur === last) { e.preventDefault(); first.focus(); }
    });
    document.addEventListener('keydown', function (e) {
      if (activeDay && (e.key === 'Escape' || e.key === 'Esc')) closeDay();
    });
    if (framed) {
      // A tap on the host page around the iframe never reaches this document. Two ways to hear about it:
      // this frame losing focus, and a message from the optional helper script on the host page.
      window.addEventListener('blur', function () {
        setTimeout(function () {
          if (!activeDay || document.hidden) return;                 // switching tabs is not a tap outside
          if (r.activeElement && r.activeElement.tagName === 'IFRAME') return; // focus went into the card's own video player
          closeDay();
        }, 150);
      });
      window.addEventListener('message', function (e) {
        if (e.source !== window.parent || !e.data) return;
        if (e.data.type === 'cfp12:close') closeDay();
        if (e.data.type === 'cfp12:ping') reportHeight(); // the helper loaded after our first report: send the height again
        if (e.data.type === 'cfp12:open') fromParent(e.data.hash); // the host page's own #day-5 / #gameday link
      });
    }
  }

  function ytId(src) {
    var m = String(src).match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);
    return m ? m[1] : (/^[\w-]{11}$/.test(src) ? src : null);
  }

  function buildMedia(m, title) {
    if (!m) return null;
    var type = m.type || 'image';
    var box = h('div', { class: 'media' });
    if (m.aspect === 'auto') box.classList.add('is-auto');
    if (m.sprite) box.classList.add('is-sprite');
    else if (m.aspect) box.style.aspectRatio = String(m.aspect).replace(':', ' / ');
    var allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';

    if (!m.src) {
      if (m.aspect === 'auto') { box.classList.remove('is-auto'); }
      var isVid = type !== 'image' && type !== 'gif';
      box.appendChild(h('div', { class: 'mph' }, [isVid ? h('i', { html: ICON_PLAY }) : null, h('span', { text: (type === 'youtube' || type === 'vimeo' || type === 'embed' ? 'video' : type) + ' goes here' })]));
    } else if (type === 'image' || type === 'gif') {
      box.appendChild(h('img', { src: m.src, alt: m.alt || '', decoding: 'async' }));
    } else if (type === 'video') {
      var v = h('video', { src: m.src, poster: m.poster, controls: '', playsinline: '', preload: 'metadata', 'aria-label': title });
      if (m.autoplay) { v.muted = true; v.autoplay = true; v.loop = true; v.setAttribute('muted', ''); }
      box.appendChild(v);
    } else {
      var url = m.src, id;
      if (type === 'youtube' && (id = ytId(m.src))) url = 'https://www.youtube-nocookie.com/embed/' + id + '?rel=0&playsinline=1';
      if (type === 'vimeo' && (id = (String(m.src).match(/(\d{6,})/) || [])[1])) url = 'https://player.vimeo.com/video/' + id;
      box.appendChild(h('iframe', { src: url, title: title || 'Video', allow: allow, allowfullscreen: '', loading: 'lazy', referrerpolicy: 'strict-origin-when-cross-origin' }));
    }
    return box;
  }

  function tokens(html, d) { return html.replace(/\{date\}/g, d.long).replace(/\{day\}/g, d.wdLong); }
  // true when a card holds a video with its own sound (the background music steps aside for those)
  function hasSound(d) {
    return [d.media].concat((d.sections || []).map(function (x) { return x.media; })).some(function (m) {
      return !!(m && m.src && /^(video|youtube|vimeo|embed)$/.test(m.type || '') && !m.autoplay);
    });
  }

  function fill(d) {
    fart.innerHTML = '';
    if (d.cardImage) fart.appendChild(h('img', { src: d.cardImage, alt: '' }));
    else fart.appendChild(h('span', { class: 'fnum' + (d.isGD ? ' is-gd' : ''), text: d.isGD ? CONFIG.gamedayLabel : String(d.n) }));

    back.innerHTML = '';
    back.scrollTop = 0;
    var media = buildMedia(d.media, d.title);
    backwrap.classList.toggle('no-media', !media);
    if (media) back.appendChild(media);
    var btns = (d.buttons || []).filter(function (b) { return b && b.label && b.url; }).map(function (b, i) {
      var a = h('a', { class: 'btn' + (i ? ' btn--alt' : ''), href: b.url, text: b.label });
      if (b.sameTab) a.target = '_top'; else { a.target = '_blank'; a.rel = 'noopener'; }
      return a;
    });
    back.appendChild(h('div', { class: 'body' }, [
      h('p', { class: 'kick', text: d.name + ' · ' + d.short }),
      h('h3', { class: 'ttl', id: 'cfp12-ttl', text: d.title || d.name }),
      btns.length ? h('div', { class: 'btns' }, btns) : null,   // right under the title, so nobody scrolls to find them
      d.text ? h('div', { class: 'txt', html: tokens(d.text, d) }) : null
    ].concat((d.sections || []).map(function (sec) {
      return h('section', { class: 'sec' }, [
        sec.title ? h('h4', { class: 'ttl2', text: sec.title }) : null,
        buildMedia(sec.media, sec.title || d.title),
        sec.text ? h('div', { class: 'txt', html: tokens(sec.text, d) }) : null
      ]);
    }))));
  }

  /* The card lifts off the grid, flips edge-on, and lands as the content panel.
     Two half-turns with a face swap at the midpoint, so no backface tricks are needed. */
  function flight(cardRect) {
    var f = flip.getBoundingClientRect();
    var dx = (cardRect.left + cardRect.width / 2) - (f.left + f.width / 2);
    var dy = (cardRect.top + cardRect.height / 2) - (f.top + f.height / 2);
    var s = Math.max(0.05, cardRect.width / f.width);
    var mid = 'translate(' + dx * 0.45 + 'px,' + dy * 0.45 + 'px) scale(' + (s + (1 - s) * 0.55) + ') ';
    return {
      flip: [
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ') rotateY(0deg)' },
        { transform: mid + 'rotateY(90deg)', offset: 0.5 },
        { transform: mid + 'rotateY(-90deg)', offset: 0.5 },
        { transform: 'translate(0px,0px) scale(1) rotateY(0deg)' }
      ],
      front: [{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0, offset: 0.5 }, { opacity: 0 }],
      back: [{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1, offset: 0.5 }, { opacity: 1 }]
    };
  }
  function run(frames, opts, done) {
    var mine = [flip.animate(frames.flip, opts), front.animate(frames.front, opts), backwrap.animate(frames.back, opts)];
    var over = false;
    // done() may start the next flip (a close asked for mid-open), so only ever clean up THIS flip's animations
    var end = function () {
      if (over) return;
      over = true;
      clearTimeout(guard);
      done();
      mine.forEach(function (a) { a.cancel(); });
    };
    mine[0].onfinish = end;
    // safety net: if the browser never reports the flip as finished (a background tab, a cancelled animation), finish anyway
    var guard = setTimeout(end, (opts.duration || 0) + 500);
  }

  function placeInFrame(cardRect) {
    var de = document.documentElement;
    ov.classList.toggle('is-framed', framed);
    ov.style.height = framed ? de.scrollHeight + 'px' : '';
    flip.style.marginTop = '';
    if (!framed) return;
    var top = cardRect.top + window.pageYOffset - 90;
    top = Math.max(16, Math.min(top, de.scrollHeight - flip.offsetHeight - 16));
    flip.style.marginTop = top + 'px';
  }

  function openDay(d) {
    if (activeDay || busy) return;
    activeDay = d;
    openedAt = Date.now();
    fill(d);
    // a card with its own sound pauses the music; it picks back up when the card closes
    music.video = hasSound(d);
    syncMusic();
    var rect = d.card.getBoundingClientRect();
    ov.hidden = false;
    placeInFrame(rect);
    prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    void ov.offsetWidth;
    ov.classList.add('is-in');
    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event: 'cfp12_card_open', cfp12_day: d.isGD ? 'gameday' : d.n, cfp12_title: d.title || '' });
    }
    var settle = function () {
      busy = false;
      if (wantClose) { wantClose = false; closeDay(); return; }
      closeBtn.focus({ preventScroll: true });
    };
    if (reduceMotion || !flip.animate) { settle(); return; }
    busy = true;
    d.card.classList.add('is-lifted');
    run(flight(rect), { duration: 720, easing: 'cubic-bezier(.3,.6,.2,1)', fill: 'both' }, settle);
  }

  function closeDay() {
    if (!activeDay) return;
    if (busy) { wantClose = true; return; } // still flipping open: close as soon as it lands
    var d = activeDay;
    Array.prototype.forEach.call(back.querySelectorAll('video'), function (v) { try { v.pause(); } catch (e) {} });
    ov.classList.remove('is-in');
    var finish = function () {
      busy = false;
      wantClose = false;
      activeDay = null;
      ov.hidden = true;
      back.innerHTML = '';
      document.documentElement.style.overflow = prevOverflow;
      d.card.classList.remove('is-lifted');
      if (document.hasFocus()) d.card.focus({ preventScroll: true }); // don't pull focus back from the host page
      music.video = false;
      syncMusic();
    };
    if (reduceMotion || !flip.animate) { finish(); return; }
    busy = true;
    back.scrollTop = 0;
    run(flight(d.card.getBoundingClientRect()), { duration: 460, easing: 'cubic-bezier(.4,0,.6,1)', direction: 'reverse', fill: 'both' }, finish);
  }

  /* ---------- snow ---------- */
  function startSnow(canvas, host) {
    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return;
    var flakes = [], W = 0, H = 0, raf = 0, last = 0, inView = true;
    function make(anywhere) {
      var r = 0.7 + Math.random() * 2.3;
      return {
        x: Math.random() * W, y: anywhere ? Math.random() * H : -8, r: r,
        vy: 14 + r * 11 + Math.random() * 8, ph: Math.random() * 6.283, fq: 0.4 + Math.random() * 0.9,
        amp: 6 + Math.random() * 14, a: 0.3 + Math.random() * 0.55
      };
    }
    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = host.clientWidth; H = host.clientHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(24, Math.min(120, Math.round(W * H / 15000 * (CONFIG.snowDensity || 1))));
      while (flakes.length < n) flakes.push(make(true));
      flakes.length = n;
    }
    function frame(t) {
      raf = requestAnimationFrame(frame);
      var dt = Math.min(0.05, (t - last) / 1000 || 0);
      last = t;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#fff';
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.vy * dt; f.ph += f.fq * dt; f.x += (Math.cos(f.ph) * f.amp + 5) * dt;
        if (f.y > H + 8) f = flakes[i] = make(false);
        if (f.x > W + 8) f.x = -8; else if (f.x < -8) f.x = W + 8;
        ctx.globalAlpha = f.a;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
      }
    }
    function sync() {
      var on = inView && !document.hidden;
      if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
      else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
    }
    size();
    if (window.ResizeObserver) new ResizeObserver(size).observe(host); else window.addEventListener('resize', size);
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { inView = e[e.length - 1].isIntersecting; sync(); }).observe(host);
    document.addEventListener('visibilitychange', sync);
    sync();
  }

  /* ---------- easter egg: a flyer that crosses the part of the calendar that is on screen, and opens a link ---------- */
  function startEgg(host) {
    var E = CONFIG.easterEgg;
    if (!E || !E.image || !E.url || reduceMotion || !host.animate || !window.IntersectionObserver) return;
    var STEP = 60;
    var img = h('img', { src: E.image, alt: '', draggable: 'false' });
    var egg = h('a', { class: 'egg', href: E.url, target: '_blank', rel: 'noopener', tabindex: '-1', 'aria-label': E.label || 'Surprise' }, [img]);
    var rail = h('div', { class: 'rail', 'aria-hidden': 'true' });
    egg.hidden = true;
    host.appendChild(rail);
    host.appendChild(egg);

    // Markers down the calendar report whether they are on screen (this also works inside the CMS iframe),
    // so each flight can be placed where the fan is actually looking.
    var marks = [], seen = [], anim = null;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { seen[+e.target.getAttribute('data-i')] = e.isIntersecting; });
    });
    function layMarks() {
      var n = Math.max(1, Math.ceil(host.clientHeight / STEP));
      while (marks.length < n) {
        var m = h('i', { 'data-i': String(marks.length) });
        m.style.top = marks.length * STEP + 'px';
        rail.appendChild(m); io.observe(m); marks.push(m);
      }
      while (marks.length > n) { var x = marks.pop(); io.unobserve(x); rail.removeChild(x); }
      seen.length = marks.length;
    }
    function fly() {
      var gap = E.everySeconds || [8, 10];
      setTimeout(fly, (gap[0] + Math.random() * (gap[1] - gap[0])) * 1000);
      if (anim || document.hidden || (ov && !ov.hidden)) return;
      var first = seen.indexOf(true), last = seen.lastIndexOf(true);
      if (first < 0) return;
      egg.hidden = false;
      var w = egg.offsetWidth, hgt = egg.offsetHeight, W = host.clientWidth;
      var top = first * STEP + 6, bot = Math.min(host.clientHeight, last * STEP) - hgt - 6;
      if (!w || !hgt || bot < top) { egg.hidden = true; return; }
      // he flies left to right and climbs a little, the way he is drawn
      var rise = Math.min(bot - top, W * 0.14);
      var y0 = top + rise + Math.random() * (bot - top - rise);
      anim = egg.animate(
        [{ transform: 'translate(' + (-w) + 'px,' + y0 + 'px)' }, { transform: 'translate(' + W + 'px,' + (y0 - rise) + 'px)' }],
        { duration: Math.max(4000, Math.min(6000, W / 230 * 1000)), easing: 'linear' });
      anim.onfinish = anim.oncancel = function () { anim = null; egg.hidden = true; };
    }
    // a mouse hovering over him holds him still for a moment so he is easy to click; once clicked he rockets away
    var hold = 0;
    function release() { clearTimeout(hold); if (anim) anim.play(); }
    egg.addEventListener('pointerenter', function (e) {
      if (!anim || e.pointerType !== 'mouse') return;
      anim.pause();
      clearTimeout(hold);
      hold = setTimeout(release, 2500);
    });
    egg.addEventListener('pointerleave', release);
    egg.addEventListener('click', function () {
      release();
      if (anim) anim.playbackRate = 3;
      if (Array.isArray(window.dataLayer)) window.dataLayer.push({ event: 'cfp12_egg_click' });
    });

    layMarks();
    if (window.ResizeObserver) new ResizeObserver(layMarks).observe(host);
    var begin = function () { setTimeout(fly, 4000); };
    if (img.complete && img.naturalWidth) begin(); else img.addEventListener('load', begin);
  }

  /* ---------- deep links: #day-5, #gameday ---------- */
  function dayFromHash(hash) {
    var m = /^#(?:day-?(\d{1,2})|(gameday))$/i.exec(hash || '');
    if (!m) return null;
    return (m[2] ? DAYS[total - 1] : DAYS.filter(function (x) { return !x.isGD && x.n === +m[1]; })[0]) || null;
  }
  function fromHash() {
    var d = dayFromHash(window.location.hash);
    if (!d) return;
    d.card.scrollIntoView({ block: 'center' });
    setTimeout(function () { if (d.state === 'locked') nudge(d); else openDay(d); }, 900);
  }
  // In an iframe the link is on the host page's address, which this document cannot see. The helper script
  // passes it in, and scrolls the host page to whatever we ask it to show: first the card, then the opened card.
  function askShow(top, height) {
    try { window.parent.postMessage({ type: 'cfp12:show', top: top, height: height }, '*'); } catch (e) {}
  }
  function fromParent(hash) {
    var d = dayFromHash(typeof hash === 'string' ? hash : '');
    if (!d || activeDay || busy) return;
    var r = d.card.getBoundingClientRect();
    askShow(r.top + window.pageYOffset, r.height);
    setTimeout(function () {
      if (d.state === 'locked') { nudge(d); return; }
      openDay(d);
      if (activeDay === d) askShow(parseFloat(flip.style.marginTop) || 0, flip.offsetHeight);
    }, 700);
  }

  /* ---------- keep the big Gameday word clear of the helmet tab ----------
     Only matters where the condensed fonts are missing (e.g. plain Arial on some Windows PCs) and the card is narrow. */
  function fitGameday() {
    var card = DAYS[total - 1].card;
    var word = card && card.querySelector('.gd b'), tab = card && card.querySelector('.idx');
    if (!word || !tab || !document.createRange) return;
    word.style.fontSize = '';
    var room = card.clientWidth - 2 * (tab.offsetWidth + 8);
    var r = document.createRange();
    r.selectNodeContents(word);
    var w = r.getBoundingClientRect().width;
    if (room > 0 && w > room) word.style.fontSize = Math.floor(parseFloat(getComputedStyle(word).fontSize) * room / w) + 'px';
  }

  /* ---------- iframe: tell the parent page how tall the calendar is ---------- */
  function reportHeight() {
    if (!framed || !section) return;
    var last = section.querySelector('.grid');
    var padBottom = parseFloat(getComputedStyle(section).paddingBottom) || 0;
    var height = Math.ceil(last.getBoundingClientRect().bottom - section.getBoundingClientRect().top + padBottom);
    try { window.parent.postMessage({ type: 'cfp12:height', height: height }, '*'); } catch (e) {}
  }

  /* ---------- boot ---------- */
  function init() {
    var mount = document.getElementById('cfp-12-days');
    if (!mount) {
      mount = h('div', { id: 'cfp-12-days' });
      var p = thisScript && thisScript.parentNode;
      if (p && p !== document.head && p !== document.documentElement) p.insertBefore(mount, thisScript);
      else document.body.appendChild(mount);
    }
    if (mount.shadowRoot) return;
    addDisplayFont();
    buildCalendar(mount);
    buildOverlay();
    refresh();
    setInterval(function () { if (todayYMD() !== today) refresh(); }, 30000);
    window.addEventListener('hashchange', fromHash);
    document.addEventListener('visibilitychange', syncMusic);
    fromHash();
    fitGameday();
    if (window.ResizeObserver) new ResizeObserver(fitGameday).observe(DAYS[total - 1].card); else window.addEventListener('resize', fitGameday);
    if (framed) {
      reportHeight();
      window.addEventListener('load', reportHeight);
      window.addEventListener('resize', reportHeight);
      [400, 1500, 4000].forEach(function (ms) { setTimeout(reportHeight, ms); });
    }
  }
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})();
