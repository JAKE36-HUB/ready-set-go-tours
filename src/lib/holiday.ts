/**
 * Festive-season styling toggle.
 *
 * Snow, the Christmas greeting and the festive banner are all driven by this
 * single flag so the seasonal layer can be switched off in one place without
 * touching the layout.
 *
 * Set `NEXT_PUBLIC_HOLIDAY_THEME=off` in the environment (or flip the default
 * below) to return the site to its normal look. Keeping it a build-time
 * constant, rather than checking the clock in the browser, avoids hydration
 * mismatches and layout shift around the end of the season.
 */
export const HOLIDAY_THEME_ENABLED = process.env.NEXT_PUBLIC_HOLIDAY_THEME !== "off"
