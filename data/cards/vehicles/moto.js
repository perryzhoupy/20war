TwentyWar.data.cards.register({
  "id": "moto",
  "name": "摩托车",
  "type": "载具",
  "tags": [
    "sidecarHost"
  ],
  "art": "vehicles/moto",
  "rule": "可加装侧兜，事故风险增加。",
  "economy": {
    "basePrice": 3,
    "depreciation": 0.05,
    "depreciationExempt": false,
    "provisional": true
  },
  "availability": {
    "status": "active"
  },
  "combat": {
    "provisional": true,
    "baseStats": {
      "hp": 65,
      "attack": 0,
      "defense": 12,
      "speed": 0
    },
    "rideSpeed": 8
  },
  "transport": {
    "seats": 1
  },
  "equipment": {
    "accepts": [
      "sidecar"
    ]
  }
})
