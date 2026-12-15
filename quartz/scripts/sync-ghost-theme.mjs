#!/usr/bin/env node
/**
 * Syncs accent and light/dark background colors from the main Ghost site (Solorium)
 * into `quartz.config.yaml` before `npx quartz build`.
 *
 * Falls back gracefully to existing config values if offline or variables are missing.
 */
import fs from "node:fs"
import path from "node:path"

const SITE_URL = process.env.GHOST_SITE_URL || "https://quangmn.com/"
const CONFIG_PATH = path.resolve(process.cwd(), "quartz.config.yaml")

function normalizeHex(raw) {
  if (!raw) return null
  let hex = raw.trim().toLowerCase()
  if (!hex.startsWith("#")) return null
  if (hex.length === 4) {
    hex = `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
  }
  return /^#[0-9a-f]{6}$/.test(hex) ? hex : null
}

function hexToRgb(hex) {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ]
}

function rgbToHex(r, g, b) {
  const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)))
  return `#${[clamp(r), clamp(g), clamp(b)].map((v) => v.toString(16).padStart(2, "0")).join("")}`
}

function yiq(hex) {
  const [r, g, b] = hexToRgb(hex)
  return (r * 299 + g * 587 + b * 114) / 1000
}

function mixHex(a, b, weightB) {
  const [r1, g1, b1] = hexToRgb(a)
  const [r2, g2, b2] = hexToRgb(b)
  return rgbToHex(
    r1 + (r2 - r1) * weightB,
    g1 + (g2 - g1) * weightB,
    b1 + (b2 - b1) * weightB,
  )
}

function rgba(hex, alpha) {
  const [r, g, b] = hexToRgb(hex)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function deriveModePalette({ bg, accent, isDarkTarget }) {
  const bgIsLight = yiq(bg) >= 128
  const darkText = bgIsLight ? "#15171a" : "#ffffff"
  const gray = bgIsLight ? "#6b6962" : "#a3a3a3"
  const lightgray = bgIsLight ? mixHex(bg, accent, 0.08) : mixHex(bg, "#ffffff", 0.15)

  let secondary = accent
  if (!bgIsLight && yiq(accent) < 128) {
    // Mirror Solorium's theme-head.js +60 RGB channel lift for dark backgrounds
    const [r, g, b] = hexToRgb(accent)
    secondary = rgbToHex(r + 60, g + 60, b + 60)
  } else if (bgIsLight && yiq(accent) >= 180) {
    secondary = mixHex(accent, "#15171a", 0.25)
  }

  const tertiary = isDarkTarget
    ? mixHex(secondary, "#ffffff", 0.24)
    : mixHex(secondary, "#ffffff", 0.15)

  return {
    light: bg,
    lightgray,
    gray,
    darkgray: darkText,
    dark: darkText,
    secondary,
    tertiary,
    highlight: rgba(secondary, isDarkTarget ? 0.16 : 0.12),
    textHighlight: rgba(secondary, isDarkTarget ? 0.28 : 0.22),
  }
}

function formatModeYaml(indent, mode) {
  return [
    `${indent}light: "${mode.light}"`,
    `${indent}lightgray: "${mode.lightgray}"`,
    `${indent}gray: "${mode.gray}"`,
    `${indent}darkgray: "${mode.darkgray}"`,
    `${indent}dark: "${mode.dark}"`,
    `${indent}secondary: "${mode.secondary}"`,
    `${indent}tertiary: "${mode.tertiary}"`,
    `${indent}highlight: ${mode.highlight}`,
    `${indent}textHighlight: ${mode.textHighlight}`,
  ].join("\n")
}

async function fetchGhostColors(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(5000) })
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${url}`)
  }
  const html = await res.text()
  const accent = normalizeHex(html.match(/--ghost-accent-color\s*:\s*(#[0-9a-fA-F]{3,6})/)?.[1])
  const lightBg = normalizeHex(html.match(/--background-color\s*:\s*(#[0-9a-fA-F]{3,6})/)?.[1])
  const darkBg = normalizeHex(
    html.match(/--dark-mode-background-color\s*:\s*(#[0-9a-fA-F]{3,6})/)?.[1],
  )
  return { accent, lightBg, darkBg }
}

async function main() {
  let fetched
  try {
    fetched = await fetchGhostColors(SITE_URL)
  } catch (err) {
    console.warn(`[sync-ghost-theme] Skipping sync (${err.message}); using existing quartz.config.yaml colors.`)
    return
  }

  const { accent, lightBg, darkBg } = fetched
  if (!accent || !lightBg || !darkBg) {
    console.warn(
      `[sync-ghost-theme] Missing Ghost color tokens (${JSON.stringify(fetched)}); keeping existing quartz.config.yaml colors.`,
    )
    return
  }

  const lightMode = deriveModePalette({ bg: lightBg, accent, isDarkTarget: false })
  const darkMode = deriveModePalette({ bg: darkBg, accent, isDarkTarget: true })

  const yaml = fs.readFileSync(CONFIG_PATH, "utf8")
  const newColorsBlock = [
    "    colors:",
    "      lightMode:",
    formatModeYaml("        ", lightMode),
    "      darkMode:",
    formatModeYaml("        ", darkMode),
  ].join("\n")

  const blockRegex = /^    colors:\n(?:      (?:lightMode|darkMode):\n(?:        [^\n]+\n)+)+/m
  if (!blockRegex.test(yaml)) {
    throw new Error("Could not locate configuration.theme.colors block in quartz.config.yaml")
  }

  const updated = yaml.replace(blockRegex, `${newColorsBlock}\n`)
  if (updated === yaml) {
    console.log(
      `[sync-ghost-theme] Colors already match ${SITE_URL} (light=${lightBg}, dark=${darkBg}, accent=${accent}).`,
    )
    return
  }

  fs.writeFileSync(CONFIG_PATH, updated, "utf8")
  console.log(
    `[sync-ghost-theme] Synced colors from ${SITE_URL} (light=${lightBg}, dark=${darkBg}, accent=${accent}, darkAccent=${darkMode.secondary}).`,
  )
}

main()
