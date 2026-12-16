TwentyWar.data.cards.register({
  "id": "dogcart",
  "name": "狗拉车",
  "type": "载具",
  "tags": [],
  "art": "vehicles/dogcart",
  "rule": "空载可战斗，超载加剧伤人风险。拆解损失两根木棍。",
  "economy": {
    "basePrice": null,
    "depreciation": 0.05,
    "depreciationExempt": false,
    "provisional": true
  },
  "availability": {
    "status": "craftOnly"
  },
  "combat": {
    "provisional": true,
    "baseStats": {
      "hp": 90,
      "attack": 0,
      "defense": 10,
      "speed": 0
    },
    "rideSpeed": 5
  },
  "abilities": {
    "provisional": true,
    "independentCombat": true,
    "draftAnimal": {
      "part": "dog",
      "emptyPower": 0.8
    }
  },
  "transport": {
    "seats": 4,
    "over": 2
  },
  "crafting": {
    "recipe": {
      "dog": 1,
      "stick": 4
    },
    "returns": {
      "dog": 1,
      "stick": 2
    },
    "splittable": true
  }
})
