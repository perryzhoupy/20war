TwentyWar.data.cards.register({
  "id": "side",
  "name": "侧兜",
  "type": "配件",
  "tags": [
    "sidecar"
  ],
  "art": "accessories/side",
  "rule": "可反复装卸，不能单独乘坐。",
  "economy": {
    "basePrice": 2,
    "depreciation": 0.04,
    "depreciationExempt": false,
    "provisional": true
  },
  "availability": {
    "status": "active"
  },
  "equipment": {
    "hosts": [
      "sidecarHost"
    ],
    "extra": 1
  }
})
