TwentyWar.data.cards.register({
  "id": "jeep",
  "name": "越野车",
  "type": "载具",
  "tags": [],
  "art": "vehicles/jeep",
  "rule": "允许超载，事故惩罚待定。",
  "economy": {
    "basePrice": 10,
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
      "hp": 150,
      "attack": 0,
      "defense": 30,
      "speed": 0
    },
    "rideSpeed": 6
  },
  "transport": {
    "seats": 7,
    "over": 4
  }
})
