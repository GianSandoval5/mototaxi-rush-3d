export const QUALITY={
  "low": {
    "label": "Rendimiento",
    "pixelRatio": 1,
    "shadows": false,
    "far": 112,
    "chunks": 8,
    "details": false
  },
  "medium": {
    "label": "Equilibrado",
    "pixelRatio": 1.35,
    "shadows": true,
    "far": 155,
    "chunks": 12,
    "details": true
  },
  "high": {
    "label": "Alta calidad",
    "pixelRatio": 1.8,
    "shadows": true,
    "far": 190,
    "chunks": 15,
    "details": true
  }
};
export function normalizeQuality(id){return Object.prototype.hasOwnProperty.call(QUALITY,id)?id:'medium';}
export function renderBudget(id,dpr){const q=QUALITY[normalizeQuality(id)];return {...q,pixelRatio:Math.min(q.pixelRatio,Number.isFinite(dpr)&&dpr>0?dpr:1)};}
export function speedEffect(speed,nitro){return Math.max(0,Math.min(1,((Number.isFinite(speed)?speed:0)-20)/12))*(nitro?1:.35);}
export function qualityStep(current,averageMs){if(!Number.isFinite(averageMs))return normalizeQuality(current);if(averageMs>35)return current==='high'?'medium':'low';return normalizeQuality(current);}
