import { ToolId, TraitId } from './types';

export const TOOL_ICONS: Record<ToolId, string> = {
  hand_axe: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#f5d38c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3C8.5 7 6 12.5 7 17.5C7.6 20 9.6 21 12 21C14.4 21 16.4 20 17 17.5C18 12.5 15.5 7 12 3Z" fill="rgba(230,184,106,0.22)"/><path d="M12 6V18M9 13L12 11L15 14"/></svg>`,
  flake_blade: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#f5d38c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 4L9 10L5 20L15 16L19 4Z" fill="rgba(142,202,230,0.22)"/><path d="M9 10L15 16M13 8L11 13"/></svg>`,
  bone_needle: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#f5d38c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20L19 5"/><circle cx="17.5" cy="6.5" r="2.1" fill="#0f1b2e"/><path d="M10 14C13 15 16 14 19 17" stroke="#e6b86a" stroke-dasharray="2 2"/></svg>`,
  fire_kit: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#f4a261" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3C14.5 7 17 9.5 17 13.5C17 16.5 14.8 19 12 19C9.2 19 7 16.5 7 13.5C7 11 8.5 9 9.5 7.5C9.5 9.5 11 10 11 10C10.5 7.5 11.2 5 12 3Z" fill="rgba(224,99,60,0.35)"/><path d="M5 21H19"/></svg>`,
};

export const TRAIT_ICONS: Record<TraitId, string> = {
  cold_adapt: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#8ecae6" stroke-width="1.8" stroke-linecap="round"><path d="M12 3V21M4.2 7.5L19.8 16.5M19.8 7.5L4.2 16.5M9.5 5L12 7.5L14.5 5M9.5 19L12 16.5L14.5 19"/></svg>`,
  altitude_adapt: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#64b589" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19L10 6L14.5 13.5L17 10L21 19H3Z" fill="rgba(100,181,137,0.22)"/><path d="M8.5 9.5L10 11L11.8 9.2"/></svg>`,
  island_forage: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#7fd8be" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 16C5 14.5 7 14.5 9 16C11 17.5 13 17.5 15 16C17 14.5 19 14.5 21 16"/><path d="M12 14V6M12 10C9.5 9.5 8 7.5 8 5.5C10 5.5 11.5 7 12 10ZM12 9C14.5 8.5 16 6.5 16 4.5C14 4.5 12.5 6 12 9Z"/></svg>`,
  arid_resilience: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#f5d38c" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="10" r="4" fill="rgba(245,211,140,0.25)"/><path d="M12 2V4M4.9 4.9L6.3 6.3M19.1 4.9L17.7 6.3M3 18C6 16.5 9 16.5 12 18C15 19.5 18 19.5 21 18"/></svg>`,
};

export const UI_ICONS = {
  hearth: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#f4a261" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3C15 7 16.5 9.5 16.5 12.5C16.5 15 14.5 17 12 17C9.5 17 7.5 15 7.5 12.5C7.5 10.2 9 8.5 10 7C10 9 11.2 9.5 11.2 9.5C10.8 7 11.3 4.8 12 3Z" fill="rgba(224,99,60,0.4)"/><ellipse cx="12" cy="18.5" rx="7.5" ry="2.5"/></svg>`,
  dna: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#64b589" stroke-width="1.8" stroke-linecap="round"><path d="M7 3C7 8 17 10 17 15C17 18 14 20 7 21M17 3C17 8 7 10 7 15C7 18 10 20 17 21"/><path d="M9 7H15M9 17H15"/></svg>`,
  song: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#8ecae6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6L19 4V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>`,
  route: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#f5d38c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8 16C11 12 13 12 16 8" stroke-dasharray="2.5 2.5"/></svg>`,
  journal: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#f5d38c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4H17C18.1 4 19 4.9 19 6V20H7C5.9 20 5 19.1 5 18V4Z"/><path d="M9 8H15M9 12H15M9 16H12"/></svg>`,
  soundOn: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#f5d38c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9H9L14 5V19L9 15H5V9Z"/><path d="M17.5 8.5C19 10 19 14 17.5 15.5M20 6C22.5 8.5 22.5 15.5 20 18"/></svg>`,
  soundOff: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#cbb894" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9H9L14 5V19L9 15H5V9Z"/><path d="M17 9L22 15M22 9L17 15"/></svg>`,
};
