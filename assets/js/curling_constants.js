/**
 * Curling board and physics constants (WCF dimensions in feet).
 * Ring diameters: 12 ft, 8 ft, 4 ft; button at center.
 * Lines: back line 6 ft behind tee, hog line 21 ft in front of tee.
 */

// Visible sheet segment: back line to hog line (feet)
export const SHEET_FEET_VISIBLE = 27
// Sheet half-width (feet from center line)
export const SHEET_HALF_WIDTH_FT = 7

// Space between back line and bottom of container (fraction of viewBox height)
export const BOTTOM_GAP_RATIO = 0.1
// Space between hog line and top of container
export const TOP_GAP_RATIO = 0.1

// Line positions in feet from back line
export const BACK_LINE_FT = 0
export const TEE_FEET_FROM_BACK = 6
export const HOG_LINE_FEET_FROM_BACK = 27

// House ring radii in feet (diameters 12, 8, 4 ft)
export const R12_FT = 6
export const R8_FT = 4
export const R4_FT = 2
export const BUTTON_RADIUS_FT = 0.75

// Stone: WCF diameter ~1.125 ft
export const STONE_RADIUS_FT = 0.5625

// Physics: friction per 60fps frame, min speed to stop (ft/s)
export const FRICTION = 0.987
export const MIN_SPEED_FT_S = 0.08
export const RELEASE_ZONE_Y_FEET_MIN = 24

// Default velocity range: weight 0 = draw (~6 ft/s), weight 1 = heavy (~18 ft/s)
export const VELOCITY_MIN_FT_S = 6
export const VELOCITY_MAX_FT_S = 25
// Curl: max lateral speed in ft/s (positive = right when throwing from hog)
export const CURL_MAX_FT_S = 2
export const CURL_K = 0.4
export const ANGULAR_FRICTION = 0.987
export const V_0 = 100
export const OMEGA_MAX = 2

// Handle colors like real stones (red / yellow)
export const STONE_HANDLE_COLORS = ["#dc2626", "#ca8a04"]
