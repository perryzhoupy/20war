TwentyWar.ui.cardArt.registerIcon('vehicles/dogcart', (() => {
  'use strict'
  const {cart,parts}=TwentyWar.ui.cardArt
  return cart(parts[TwentyWar.data.cards.items.dog?.art]??'')
})())
