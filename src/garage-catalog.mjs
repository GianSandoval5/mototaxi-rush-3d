export const COLORS=[
  {
    "id": "rojo",
    "name": "Rojo clásico",
    "hex": 13643302
  },
  {
    "id": "azul",
    "name": "Azul marino",
    "hex": 2327478
  },
  {
    "id": "verde",
    "name": "Verde costeño",
    "hex": 2133339
  },
  {
    "id": "amarillo",
    "name": "Amarillo sol",
    "hex": 15311653
  },
  {
    "id": "negro",
    "name": "Negro carbón",
    "hex": 2106667
  },
  {
    "id": "blanco",
    "name": "Blanco perla",
    "hex": 15067365
  }
];
export function normalizePaint(value){return COLORS.some(c=>c.id===value)?value:'rojo';}
export function storageKey(kind,uid){return 'mototaxi:'+kind+':'+(uid?'uid:'+encodeURIComponent(uid):'local');}
export function paintHex(id){return COLORS.find(c=>c.id===normalizePaint(id)).hex;}
