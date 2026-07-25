export type Guide = {
  slug: string;
  title: string;
  shortTitle: string;
  metaTitle?: string;
  description: string;
  keyword: string;
  readTime: string;
  sections: { heading: string; paragraphs: string[]; bullets?: string[] }[];
  faq?: { question: string; answer: string }[];
  resources?: { label: string; href: string; description: string }[];
  updatedAt?: string;
};

export const guides: Guide[] = [
  {
    slug: "codex-themes",
    title: "Codex Themes: The Complete Desktop Customization Guide",
    shortTitle: "Codex Themes Guide",
    description:
      "Understand native Codex themes, visual background themes, CLI themes, installation, sharing, and safety.",
    keyword: "Codex themes",
    readTime: "8 min",
    sections: [
      {
        heading: "What a Codex theme changes",
        paragraphs: [
          "A Codex theme changes the visual system around your work: base mode, accent, foreground and surface colors, code presentation, and—when using an advanced visual pack—the atmosphere behind the native interface.",
          "The useful distinction is native versus visual. Native themes use options Codex exposes. Visual themes add artwork and layout-aware overlays through a reversible local layer.",
        ],
      },
      {
        heading: "Choose the right type",
        paragraphs: [
          "Use a native theme when reliability matters most. Choose a visual theme when you want artwork, a stronger personal identity, or a branded workspace.",
        ],
        bullets: [
          "Native theme: colors and fonts, easiest to share.",
          "Visual theme: image, focal point, overlays, and a fuller palette.",
          "CLI theme: terminal syntax highlighting through a .tmTheme file.",
        ],
      },
      {
        heading: "Install safely",
        paragraphs: [
          "A safe theme should be local-first, reversible, and explicit about every file it changes. It should never rewrite provider credentials or modify the signed Codex application package.",
        ],
      },
    ],
  },
  {
    slug: "customize-codex",
    title: "How to Customize Codex Desktop",
    shortTitle: "Customize Codex",
    description:
      "A practical guide to Codex appearance settings, custom colors, fonts, image backgrounds, and reversible theme packs.",
    keyword: "customize Codex",
    readTime: "6 min",
    sections: [
      {
        heading: "Start with Appearance",
        paragraphs: [
          "Open Codex Settings and review Appearance first. Base mode, accent, foreground, background, UI font, and code font cover most practical customization without any external tool.",
        ],
      },
      {
        heading: "Add a visual background",
        paragraphs: [
          "For an image background, use a landscape source with calm negative space behind the reading area. A 16:10 image at 3200 × 2000 gives the builder enough room to create safe 16:9 and 4:3 crops.",
        ],
        bullets: [
          "Keep the subject in the right third.",
          "Avoid generated text and fake UI controls.",
          "Preview home, task, and narrow-window states.",
        ],
      },
      {
        heading: "Keep a restore path",
        paragraphs: [
          "Before applying an advanced theme, preserve the current configuration and use the fixed-version CLI restore command. A theme is not production-ready if it can be installed but not completely removed.",
        ],
      },
    ],
  },
  {
    slug: "change-codex-theme",
    title: "How to Change Your Codex Theme",
    shortTitle: "Change Codex Theme",
    description:
      "Change a Codex Desktop theme, import a custom pack, verify readability, and restore the default appearance.",
    keyword: "change Codex theme",
    readTime: "5 min",
    sections: [
      {
        heading: "Use the native picker first",
        paragraphs: [
          "For base colors and fonts, use Settings > Appearance. Preview the result in a real task containing prose, code, a diff, and input controls before sharing it.",
        ],
      },
      {
        heading: "Apply a downloaded visual theme",
        paragraphs: [
          "Copy the validated installation prompt to Codex or run the fixed-version CLI command. The CLI creates local backups; advanced themes use a loopback-only visual layer and leave the signed app untouched.",
        ],
      },
      {
        heading: "Verify and restore",
        paragraphs: [
          "Confirm the sidebar, composer, menus, task content, and keyboard focus remain native and usable. Run the included restore action if anything looks wrong after an update.",
        ],
      },
    ],
  },
  {
    slug: "codex-background-image",
    title: "Codex Background Images: Size, Crop, and Readability",
    shortTitle: "Codex Background Image",
    description:
      "Generate or prepare the right landscape image for a custom Codex background without broken crops or unreadable text.",
    keyword: "Codex background image",
    readTime: "7 min",
    sections: [
      {
        heading: "Use a 16:10 landscape master",
        paragraphs: [
          "The recommended master is 3200 × 2000. It matches common laptop displays and still gives enough room for 16:9 and 4:3 crops. A vertical phone wallpaper cannot be repaired by CSS without losing major content.",
        ],
      },
      {
        heading: "Design around the interface",
        paragraphs: [
          "Place the main subject toward the right third and keep the center-left calm. Do not bake labels, buttons, or chat windows into the image; they compete with the real interface and can mislead users.",
        ],
      },
      {
        heading: "Preview more than one window",
        paragraphs: [
          "A strong background works in a full desktop window, a normal task view, and a narrower window. Use focal coordinates and responsive overlays, but generate alternate crops when the composition is sensitive.",
        ],
      },
    ],
  },
  {
    slug: "install-codex-theme-macos",
    title: "Install a Custom Codex Theme on macOS",
    shortTitle: "macOS Installation",
    description:
      "Install, verify, switch, and restore a custom Codex Desktop theme on Apple Silicon or Intel macOS.",
    keyword: "Codex theme macOS",
    readTime: "5 min",
    sections: [
      {
        heading: "Before you install",
        paragraphs: [
          "Launch the official Codex app once, then copy the validated installation prompt to Codex. The fixed-version CLI downloads the theme-only pack, verifies it, and supplies the audited runtime.",
        ],
      },
      {
        heading: "Apply and verify",
        paragraphs: [
          "Let Codex run the exact fixed-version CLI command, then open a home screen and a normal task. The sidebar and composer must remain fully interactive.",
        ],
      },
      {
        heading: "After Codex updates",
        paragraphs: [
          "Visual layers may need to be reapplied after an app update. Never weaken the app signature or edit the application bundle to make a theme persist.",
        ],
      },
    ],
  },
  {
    slug: "install-codex-theme-windows",
    title: "Install a Custom Codex Theme on Windows",
    shortTitle: "Windows Installation",
    description:
      "Install and safely restore a Codex Desktop theme on Windows without changing WindowsApps ownership or package signatures.",
    keyword: "Codex theme Windows",
    readTime: "5 min",
    sections: [
      {
        heading: "Keep the Microsoft Store package intact",
        paragraphs: [
          "A safe Windows theme discovers and launches the current Codex package in its normal context. Do not take ownership of WindowsApps or replace packaged files.",
        ],
      },
      {
        heading: "Use the supplied launcher",
        paragraphs: [
          "Let Codex run the exact fixed-version CLI command. Start the visual layer only after saving active work; it must bind to 127.0.0.1 and stop when you restore the stock appearance.",
        ],
      },
      {
        heading: "Test maximized and narrow states",
        paragraphs: [
          "Windows compositor behavior can differ across hardware. Verify normal, maximized, and narrow windows before keeping a visual theme enabled for daily work.",
        ],
      },
    ],
  },
  {
    slug: "codex-theme-vs-skin-vs-background",
    title: "Codex Theme vs Skin vs Background: What Should You Call It?",
    shortTitle: "Theme vs Skin",
    description:
      "Why theme is the clearest English term for Codex customization, and when skin or background is still useful.",
    keyword: "Codex skin",
    readTime: "4 min",
    sections: [
      {
        heading: "Theme is the category word",
        paragraphs: [
          "In English product language, theme naturally covers a coordinated visual system: colors, surfaces, typography, and sometimes artwork. It is the clearest word for a collection users can browse, install, and share.",
        ],
      },
      {
        heading: "Background is one feature",
        paragraphs: [
          "Background accurately describes the image layer, but it does not describe the supporting palette, code surfaces, buttons, or installation behavior. Use it for image-specific guides and filters.",
        ],
      },
      {
        heading: "Skin is a bridge term",
        paragraphs: [
          "Skin is understood in gaming and desktop-customization communities, but can sound unofficial or cosmetic. Use it when referencing existing community projects, not as the primary product category.",
        ],
      },
    ],
  },
  {
    slug: "codex-appearance-settings",
    title: "Codex Appearance Settings: Themes, Colors, Fonts & Sharing",
    shortTitle: "Codex Appearance Settings",
    metaTitle: "Codex Appearance Settings: Themes, Colors, Fonts & Sharing",
    description:
      "Learn where Codex Appearance settings live, what each native theme control changes, how sharing works, and when a custom visual theme uses a separate unofficial layer.",
    keyword: "Codex appearance settings",
    readTime: "8 min",
    updatedAt: "2026-07-24",
    sections: [
      {
        heading: "Open Codex Appearance settings",
        paragraphs: [
          "Open Settings from the Codex app menu, then choose Appearance. The desktop shortcut is Cmd+, on macOS or Ctrl+, on Windows. Start here whenever you want the most update-resistant way to change how Codex looks.",
          "The current official settings documentation describes controls for a base theme, accent color, background color, foreground color, UI font, code font, and sharing a custom theme.",
        ],
      },
      {
        heading: "Choose a base theme first",
        paragraphs: [
          "The base theme establishes the overall light or dark foundation. Choose the foundation that matches your room lighting and normal working hours before fine-tuning individual colors.",
          "A good base keeps the task surface, sidebar, menus, composer, code, and diff states readable without relying on decorative artwork.",
        ],
      },
      {
        heading: "Adjust accent, background, and foreground",
        paragraphs: [
          "Accent color controls emphasis such as active controls and selected states. Background and foreground colors define the primary surface and text relationship. Treat the three values as one contrast system instead of choosing each color in isolation.",
        ],
        bullets: [
          "Check normal text, muted labels, links, and keyboard focus states.",
          "Open a real task with code and a diff instead of judging only an empty home screen.",
          "Test the same settings in a narrow window and in your usual light or dark environment.",
        ],
      },
      {
        heading: "Set UI and code fonts separately",
        paragraphs: [
          "Codex Appearance settings let you change the UI font and code font independently. Use the UI font for comfortable navigation and reading, then choose a code font with clear punctuation, brackets, and similar-looking characters.",
          "After changing either font, inspect dense tool output and long file paths. A font that looks attractive in a short label can become tiring in an extended coding session.",
        ],
      },
      {
        heading: "Share a custom native theme",
        paragraphs: [
          "The official desktop settings support sharing your custom theme with other people. Before sharing, verify the theme in the current stable app and describe whether it was designed for a light or dark foundation.",
          "Keep a known-good built-in appearance available as the return path. Recipients should be able to compare the shared look with a stock baseline without changing unrelated Codex settings.",
        ],
      },
      {
        heading: "Know what is outside native Appearance",
        paragraphs: [
          "A native Appearance theme changes the controls documented by Codex. Artwork-heavy backgrounds, route-aware overlays, and decorative layout treatments are a different category and should not be described as built-in Codex features.",
          "Get Codex Theme labels those advanced visual packs as unofficial. They use a separate, reversible local compatibility layer, remain outside the signed application package, and need their own activation and restore instructions.",
        ],
      },
      {
        heading: "Do not confuse desktop and CLI themes",
        paragraphs: [
          "Codex Desktop Appearance and the Codex CLI theme picker are separate systems. In the CLI, run /theme to preview and save a terminal theme. Custom CLI themes use .tmTheme files placed in $CODEX_HOME/themes.",
          "A desktop theme should not claim to configure terminal syntax highlighting, and a CLI .tmTheme file should not be presented as a full desktop Appearance theme.",
        ],
      },
    ],
    faq: [
      {
        question: "Where is Appearance in Codex?",
        answer: "Open Settings from the Codex desktop app menu and choose Appearance. You can open Settings with Cmd+, on macOS or Ctrl+, on Windows.",
      },
      {
        question: "Can Codex change both the UI font and code font?",
        answer: "Yes. The official Appearance settings document separate UI and code font controls, along with base theme, accent, background, and foreground colors.",
      },
      {
        question: "Will a downloaded visual pack appear as a native Codex theme?",
        answer: "Not necessarily. Native Appearance themes and unofficial artwork-heavy visual packs are separate delivery paths. Advanced backgrounds should be labeled clearly and include their own restore method.",
      },
      {
        question: "Are Codex Desktop themes the same as Codex CLI themes?",
        answer: "No. The desktop app uses Appearance settings. The CLI uses the /theme picker and supports custom .tmTheme files in $CODEX_HOME/themes.",
      },
    ],
    resources: [
      {
        label: "Official desktop app settings",
        href: "https://learn.chatgpt.com/docs/reference/settings",
        description: "Current official reference for Settings, including the native Appearance controls.",
      },
      {
        label: "Official Codex CLI customization",
        href: "https://learn.chatgpt.com/docs/cli-customization",
        description: "Current official reference for the CLI theme picker and custom .tmTheme files.",
      },
    ],
  },
];

export function getGuide(slug: string) {
  return guides.find((guide) => guide.slug === slug);
}
