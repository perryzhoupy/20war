TwentyWar.ui.cardArt.registerIcon('vehicles/wagon', (() => {
  'use strict'
  const {cart,parts}=TwentyWar.ui.cardArt
  return cart(parts[TwentyWar.data.cards.items.horse?.art]??'')
})())
