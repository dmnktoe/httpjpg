import type { BlockDef } from "../lib/block";
import { field, tabbed } from "../lib/fields";
import { SITE_LOCALE_OPTIONS } from "../lib/options";

export const settingsBlocks: BlockDef[] = [
  {
    name: "menu_link",
    display_name: "Menu Link",
    group: "Settings",
    icon: "block-link",
    color: "#8b5cf6",
    preview_field: "label",
    schema: {
      label: field.text("Label", { required: true, translatable: true }),
      link: field.multilink("Link", { required: true }),
      variant: field.options(
        "Variant",
        [
          { name: "Projects", value: "projects" },
          { name: "Websites", value: "websites" },
        ],
        { default_value: "projects" },
      ),
      is_external: field.boolean("Force External"),
      target: field.options(
        "Target",
        [
          { name: "Same Tab", value: "_self" },
          { name: "New Tab", value: "_blank" },
        ],
        { default_value: "_self" },
      ),
    },
  },
  {
    name: "social_profile",
    display_name: "Social Profile",
    group: "Settings",
    icon: "block-share",
    color: "#8b5cf6",
    preview_field: "url",
    schema: {
      platform: field.options(
        "Platform",
        [
          "Instagram",
          "GitHub",
          "SoundCloud",
          "Bandcamp",
          "Spotify",
          "YouTube",
          "Steam",
          "Reddit",
          "Discogs",
          "Last.fm",
          "Letterboxd",
          "X",
          "LinkedIn",
          "Mastodon",
          "Other",
        ],
        { default_value: "Instagram" },
      ),
      url: field.text("Profile URL", {
        required: true,
        description: "Full URL (incl. https://). Emitted as schema.org sameAs for the author.",
        tooltip: true,
      }),
    },
  },
  {
    name: "footer_config",
    display_name: "Footer Config",
    group: "Settings",
    icon: "block-layout-footer",
    color: "#8b5cf6",
    schema: {
      copyright_text: field.text("Copyright Text"),
      footer_links: field.bloks("Footer Links", { whitelist: ["menu_link"] }),
      background_image: field.asset("Background Image", ["images"]),
      userbars: field.bloks("Userbars", { whitelist: ["userbar"] }),
    },
  },
  {
    name: "userbar",
    display_name: "Userbar",
    group: "Settings",
    icon: "block-image",
    color: "#8b5cf6",
    preview_field: "alt",
    schema: {
      image: field.asset("Image", ["images"], {
        required: true,
        description: "Classic 350×19 userbar. Displayed at native size, unsmoothed.",
        tooltip: true,
      }),
      alt: field.text("Alt Text", {
        translatable: true,
        description: 'Falls back to the asset alt, then to "userbar".',
        tooltip: true,
      }),
      link: field.multilink("Link"),
    },
  },
  {
    name: "config",
    display_name: "Config",
    group: "Settings",
    is_root: true,
    icon: "block-settings-2",
    color: "#8b5cf6",
    schema: {
      ...tabbed("General", "general", {
        site_name: field.text("Site Name", {
          required: true,
          default_value: "㋡httpjpg.com",
          description:
            "The only place the site is named. Suffixes every page title and fills the Open Graph site name; empty means no suffix at all.",
          tooltip: true,
        }),
        site_locale: field.options("Locale", SITE_LOCALE_OPTIONS, {
          required: true,
          default_value: "de_DE",
          description: "Drives <html lang>, the Open Graph locale and schema.org inLanguage.",
          tooltip: true,
        }),
        repository_url: field.text("Repository URL", {
          default_value: "https://github.com/dmnktoe/httpjpg",
          description: "Where the build badge and version link point.",
          tooltip: true,
        }),
        header_menu: field.bloks("Header Menu", { whitelist: ["menu_link"] }),
        footer_config: field.bloks("Footer", {
          whitelist: ["footer_config"],
          maximum: 1,
        }),
        social_profiles: field.bloks("Social Profiles", { whitelist: ["social_profile"] }),
      }),
      ...tabbed("SEO", "seo", {
        seo_title: field.text("Default Page Title", { translatable: true }),
        seo_description: field.textarea("Default Page Description", { translatable: true }),
        author_name: field.text("Author · Name"),
        author_avatar: field.asset("Author · Avatar", ["images"], {
          description: "Square picture shown beside the name on the feed and its posts.",
          tooltip: true,
        }),
        author_url: field.text("Author · URL", {
          description: "Full URL (incl. https://); used in SEO metadata and structured data.",
          tooltip: true,
        }),
      }),
      ...tabbed("Widgets", "widgets", {
        spotify_enabled: field.boolean("Spotify · Now Playing", "false"),
        nostalgia_slideshow_enabled: field.boolean("Nostalgia · Slideshow", "false"),
        ask_enabled: field.boolean("Ask · Search & AI Palette", "false"),
        feed_panel_enabled: field.boolean("Feed · Floating Panel", "false", {
          description:
            "Square panel cycling through the newest feed posts: draggable on desktop, a block above the footer on a phone. Hidden on the feed itself.",
          tooltip: true,
        }),
        calendar_enabled: field.boolean("Calendar · Dock iCal", "false", {
          description:
            "A month view from lg up that starts in the dock, its tile a desk calendar showing today: days with posts and work carry dots and open them.",
          tooltip: true,
        }),
        buddy_list_enabled: field.boolean("Messenger · Discord", "false", {
          description:
            "An old-school jelly messenger from lg up that starts in the dock: your Discord status, game and status message, and a Buzz! button. Its tile is a webcam whose lamp shows your status and pulses while you are online. Needs the Discord User ID.",
          tooltip: true,
        }),
        activity_monitor_enabled: field.boolean("Activity Monitor · Dock Graph", "false", {
          description:
            "A Snow Leopard Activity Monitor from lg up that starts in the dock: commits of the last 14 days (GitHub username) and coding hours of the last 7 (WAKATIME_API_KEY). Its tile is a chrome dial with the commits as glowing wedges, today at twelve.",
          tooltip: true,
        }),
        record_crate_enabled: field.boolean("Record Crate · Dock Discogs", "false", {
          description:
            "A crate of the newest Discogs additions from lg up that starts in the dock: flip through the sleeves, the front one opens the release.",
          tooltip: true,
        }),
        jukebox_enabled: field.boolean("Jukebox · Dock ListenBrainz", "false", {
          description:
            "A jukebox from lg up that starts in the dock: your ListenBrainz top artists, albums and tracks of the week, the month and all time on its title strips, the number one album turning behind the glass and the listens per day glowing in the grille. Needs ListenBrainz · Username.",
          tooltip: true,
        }),
        video_store_enabled: field.boolean("Video Store · Dock Letterboxd", "false", {
          description:
            "The latest Letterboxd films from lg up as a pile of DVDs that starts in the dock: take one out to see its case, which opens the film.",
          tooltip: true,
        }),
        weather_dashboard_enabled: field.boolean("Weather · Dock Dashboard", "false", {
          description:
            "A Snow Leopard Dashboard weather widget from lg up that starts in the dock: the sky now, by day or night, and six days ahead (WEATHER_LATITUDE / WEATHER_LONGITUDE / WEATHER_PLACE). Its tile is a glass globe with the sky and the temperature.",
          tooltip: true,
        }),
        x_client_enabled: field.boolean("X · Dock Client", "false", {
          description:
            "An X client from lg up that starts in the dock: an Aqua glass speech bubble with a bluebird on its rim, the profile and the latest posts, with a blue dot on the ones a visitor has not read yet. Its tile is the bird on a smaller bubble with a red badge counting them, chirping while there is something new. Needs the X username and XFLUX_API_KEY.",
          tooltip: true,
        }),
        discord_enabled: field.boolean("Discord · Live Status", "false"),
        discord_user_id: field.text("Discord · User ID", {
          description: "17–20 digit Discord snowflake; powers the live status widget.",
          tooltip: true,
        }),
        letterboxd_enabled: field.boolean("Letterboxd · Latest Film", "false"),
        letterboxd_username: field.text("Letterboxd · Username"),
        discogs_enabled: field.boolean("Discogs · Latest Record"),
        discogs_username: field.text("Discogs · Username"),
        listenbrainz_enabled: field.boolean("ListenBrainz · Latest Listen", "false"),
        listenbrainz_username: field.text("ListenBrainz · Username"),
        steam_enabled: field.boolean("Steam · Recently Played", "false"),
        steam_id: field.text("Steam · Profile", {
          description:
            "SteamID64 (17 digits, starts with 7656119) or the custom URL name from steamcommunity.com/id/<name>. Needs STEAM_API_KEY and public game details.",
          tooltip: true,
        }),
        youtube_enabled: field.boolean("YouTube · Latest Upload", "false"),
        youtube_channel_id: field.text("YouTube · Channel ID", {
          description: "UC… id from youtube.com/account_advanced. Needs YOUTUBE_API_KEY.",
          tooltip: true,
        }),
        github_enabled: field.boolean("GitHub · Latest Activity", "false"),
        github_username: field.text("GitHub · Username"),
        reddit_enabled: field.boolean("Reddit · Karma", "false"),
        reddit_username: field.text("Reddit · Username", {
          description:
            "Without u/. Reddit's API needs an approved app, so the karma is typed in here.",
          tooltip: true,
        }),
        reddit_karma: field.number("Reddit · Karma (manual)"),
        x_enabled: field.boolean("X · Latest Post"),
        x_username: field.text("X · Username", {
          description: "Handle without @, e.g. dmnktoe. Needs XFLUX_API_KEY to be set.",
          tooltip: true,
        }),
        psn_enabled: field.boolean("PSN · Trophy Card", "false", {
          description: "Floating card with the trophy summary.",
          tooltip: true,
        }),
        psn_trophy_enabled: field.boolean("PSN · Latest Trophy", "false", {
          description: "One-line footer status with the most recent trophy.",
          tooltip: true,
        }),
        psn_username: field.text("PSN · Username"),
        schalke_enabled: field.boolean("Schalke 04 · Last Result & Table", "false", {
          description: "One-line footer status with the last fixture and the league position.",
          tooltip: true,
        }),
        wakatime_enabled: field.boolean("WakaTime · Coding This Week", "false", {
          description:
            "One-line footer status with the time coded in the last 7 days and the top language. Needs WAKATIME_API_KEY (a WakaTime OAuth token).",
          tooltip: true,
        }),
      }),
      ...tabbed("Features", "features", {
        last_updated_badge_enabled: field.boolean("Last-Updated · Footer Badge", "false"),
        web_vitals_badge_enabled: field.boolean("Web Vitals · Footer Badge"),
        build_badge_enabled: field.boolean("Build · Footer Badge"),
        visitors_counter_enabled: field.boolean("Visitors · Footer Counter", "false", {
          description:
            "Hit counter with every visitor so far and who is online, read from Umami. Needs UMAMI_API_KEY.",
          tooltip: true,
        }),
        prev_next_work_enabled: field.boolean("Prev/Next · Work Navigation", "false"),
        related_work_enabled: field.boolean("Related Work · Tag Neighbours", "false"),
        rss_feed_enabled: field.boolean("RSS Feed · /work/feed.xml", "false"),
      }),
      ...tabbed("Interface", "interface", {
        custom_cursor_enabled: field.boolean("Custom Cursor", "false", {
          description:
            "Draws a ✧ glyph that follows the pointer and reacts to links. Needs a mouse, and stays off under reduced motion.",
          tooltip: true,
        }),
        mouse_trail_enabled: field.boolean("Mouse Trail", "false", {
          description:
            "Trails fading ✧ particles behind the pointer as it moves. Needs a mouse, and stays off under reduced motion.",
          tooltip: true,
        }),
        header_scroll_veil_enabled: field.boolean("Header · Scroll Veil", "false", {
          description:
            "Fades a blurred, theme-aware scrim in behind the header while scrolling, so content passing underneath stays legible. Off leaves the header fully transparent.",
          tooltip: true,
        }),
      }),
    },
  },
];
