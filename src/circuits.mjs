export const CIRCUITS=[
  {
    "id": "sechura",
    "name": "Sechura clásica",
    "description": "Barrio, centro y costa · día",
    "zones": [
      "Barrio San Martín",
      "Centro de Sechura",
      "Camino a la costa"
    ],
    "short": [
      "Barrio",
      "Centro",
      "Costa"
    ],
    "bendScale": 1,
    "seed": 12345,
    "sky": 10144742,
    "light": 3
  },
  {
    "id": "paita",
    "name": "Paita costera",
    "description": "Puerto, malecón y playa · atardecer",
    "zones": [
      "Puerto de Paita",
      "Malecón de Paita",
      "Camino a la playa"
    ],
    "short": [
      "Puerto",
      "Malecón",
      "Playa"
    ],
    "bendScale": -0.82,
    "seed": 78325,
    "sky": 15250317,
    "light": 2.2
  },
  {
    "id": "catacaos",
    "name": "Catacaos artesanal",
    "description": "Barrio, mercado y campiña · día",
    "zones": [
      "Barrio artesanal",
      "Mercado de Catacaos",
      "Camino a la campiña"
    ],
    "short": [
      "Barrio",
      "Mercado",
      "Campiña"
    ],
    "bendScale": 0.62,
    "seed": 48127,
    "sky": 11852008,
    "light": 3.2
  }
];
export function getCircuit(id){return CIRCUITS.find(c=>c.id===id)||CIRCUITS[0];}
export function recordId(circuit,mode){return mode==='practice'?null:getCircuit(circuit).id;}
