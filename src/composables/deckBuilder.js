import { ref, computed } from 'vue'

export function deckBuilder(initialDeck = null) {
  const commander = ref(initialDeck?.commander || null)
  const cards = ref(initialDeck?.cards || [])
  const previewCard = ref(initialDeck?.commander || null)

  // Check if a card is a basic land
  function isBasicLand(card) {
    const type = card.type || card.type_line || ''

    return type.includes('Basic') && type.includes('Land')
  }

  // Check if a card can be a commander
  function isValidCommander(card) {
    const type = (card?.type || card?.type_line || '').toLowerCase()

    return type.includes('legendary') && type.includes('creature')
  }

  // Get a card's color identity
  function getColorIdentity(card) {
    return card?.colorIdentity || card?.color_identity || []
  }

  // Compare different printings
  function isSameCard(cardA, cardB) {
    if (cardA.oracleId && cardB.oracleId) {
      return cardA.oracleId === cardB.oracleId
    }

    return cardA.name?.toLowerCase() === cardB.name?.toLowerCase()
  }

  // Check if a card fits the commander's color identity
  function checkColorIdentity(card, selectedCommander = commander.value) {
    if (!selectedCommander) {
      return {
        success: false,
        reason: 'Choose a commander before adding cards.',
      }
    }

    const commanderColors = getColorIdentity(selectedCommander)
    const cardColors = getColorIdentity(card)

    const invalidColors = cardColors.filter(
      color => !commanderColors.includes(color)
    )

    if (invalidColors.length > 0) {
      return {
        success: false,
        reason: `This card is outside your commander's color identity. Invalid colors: ${invalidColors.join(', ')}.`,
      }
    }

    return { success: true }
  }

  // Total cards including the commander
  const totalCards = computed(() => {
    const cardTotal = cards.value.reduce(
      (total, card) => total + (card.quantity || 1),
      0
    )

    return cardTotal + (commander.value ? 1 : 0)
  })

  // Group cards by type
  const groupedCards = computed(() => {
    const groups = {
      Commander: commander.value ? [commander.value] : [],
      Creatures: [],
      Planeswalkers: [],
      Instants: [],
      Sorceries: [],
      Artifacts: [],
      Enchantments: [],
      Battles: [],
      Lands: [],
      Other: [],
    }

    cards.value.forEach(card => {
      const type = card.type || card.type_line || ''

      if (type.includes('Creature')) {
        groups.Creatures.push(card)
      } else if (type.includes('Planeswalker')) {
        groups.Planeswalkers.push(card)
      } else if (type.includes('Instant')) {
        groups.Instants.push(card)
      } else if (type.includes('Sorcery')) {
        groups.Sorceries.push(card)
      } else if (type.includes('Artifact')) {
        groups.Artifacts.push(card)
      } else if (type.includes('Enchantment')) {
        groups.Enchantments.push(card)
      } else if (type.includes('Battle')) {
        groups.Battles.push(card)
      } else if (type.includes('Land')) {
        groups.Lands.push(card)
      } else {
        groups.Other.push(card)
      }
    })

    return Object.fromEntries(
      Object.entries(groups).filter(([, group]) => group.length > 0)
    )
  })

  // Select the commander
  function setCommander(card) {
    // Only legendary creatures can be commanders
    if (!isValidCommander(card)) {
      return {
        success: false,
        reason: 'Only legendary creatures can be selected as commanders.',
      }
    }

    // Prevent the commander from also appearing in the deck
    const alreadyInDeck = cards.value.some(
      existing => isSameCard(existing, card)
    )

    if (alreadyInDeck) {
      return {
        success: false,
        reason: 'Your commander cannot also appear in the regular deck list.',
      }
    }

    // Check existing cards against the new commander's color identity
    for (const existing of cards.value) {
      const result = checkColorIdentity(existing, card)

      if (!result.success) {
        return {
          success: false,
          reason: `Cannot select this commander because ${existing.name} is outside its color identity.`,
        }
      }
    }

    commander.value = {
      ...card,
      quantity: 1,
    }

    previewCard.value = commander.value

    return { success: true }
  }

  // Add a card to the deck
  function addCard(card) {
    // A commander must be selected first
    if (!commander.value) {
      return {
        success: false,
        reason: 'Choose a commander before adding cards.',
      }
    }

    // The commander cannot also be in the regular deck list
    if (isSameCard(card, commander.value)) {
      return {
        success: false,
        reason: 'Your commander cannot also appear in the regular deck list.',
      }
    }

    // Check color identity
    const colorCheck = checkColorIdentity(card)

    if (!colorCheck.success) {
      return colorCheck
    }

    const existingCard = cards.value.find(
      existing => isSameCard(existing, card)
    )

    // Allow multiple copies of basic lands
    if (existingCard && isBasicLand(card)) {
      existingCard.quantity = (existingCard.quantity || 1) + 1
    } else if (existingCard) {
      return {
        success: false,
        reason: `You can only have one copy of ${card.name} in a Commander deck.`,
      }
    } else {
      cards.value.push({
        ...card,
        quantity: 1,
      })
    }

    previewCard.value = card

    return { success: true }
  }

  // Increase a card's quantity
  function increaseQuantity(cardId) {
    const card = cards.value.find(
      existing => existing.id === cardId
    )

    if (!card) {
      return {
        success: false,
        reason: 'Card not found.',
      }
    }

    if (!isBasicLand(card)) {
      return {
        success: false,
        reason: `You can only have one copy of ${card.name} in a Commander deck.`,
      }
    }

    const colorCheck = checkColorIdentity(card)

    if (!colorCheck.success) {
      return colorCheck
    }

    card.quantity = (card.quantity || 1) + 1

    return { success: true }
  }

  // Decrease a card's quantity
  function decreaseQuantity(cardId) {
    const card = cards.value.find(
      existing => existing.id === cardId
    )

    if (!card) return

    if (card.quantity > 1) {
      card.quantity--
    } else {
      removeCard(cardId)
    }
  }

  // Remove a card
  function removeCard(cardId) {
    cards.value = cards.value.filter(
      card => card.id !== cardId
    )

    if (previewCard.value?.id === cardId) {
      previewCard.value = commander.value
    }
  }

  // Select a card for the preview
  function selectPreview(card) {
    previewCard.value = card
  }

  // Export the current deck data for Firestore
  function getDeckData() {
    return {
      commander: commander.value,
      cards: cards.value,
    }
  }

  // Validate the entire deck before saving
  function validateDeck() {
    if (!commander.value) {
      return {
        success: false,
        reason: 'Choose a commander before saving your deck.',
      }
    }

    // Make sure the commander is a legendary creature
    if (!isValidCommander(commander.value)) {
      return {
        success: false,
        reason: 'Your commander must be a legendary creature.',
      }
    }

    for (let i = 0; i < cards.value.length; i++) {
      const card = cards.value[i]

      // Make sure the commander is not in the regular deck list
      if (isSameCard(card, commander.value)) {
        return {
          success: false,
          reason: `${card.name} is your commander and cannot also appear in the regular deck list.`,
        }
      }

      // Check the card's color identity
      const colorCheck = checkColorIdentity(card)

      if (!colorCheck.success) {
        return colorCheck
      }

      // Check for multiple copies of non-basic cards
      if (!isBasicLand(card) && (card.quantity || 1) > 1) {
        return {
          success: false,
          reason: `Your deck contains multiple copies of ${card.name}.`,
        }
      }

      // Check for duplicate non-basic cards
      for (let j = i + 1; j < cards.value.length; j++) {
        const otherCard = cards.value[j]

        if (
          !isBasicLand(card) &&
          !isBasicLand(otherCard) &&
          isSameCard(card, otherCard)
        ) {
          return {
            success: false,
            reason: `Your deck contains duplicate copies of ${card.name}.`,
          }
        }
      }
    }

    return { success: true }
  }

  return {
    commander,
    cards,
    previewCard,
    totalCards,
    groupedCards,
    setCommander,
    addCard,
    increaseQuantity,
    decreaseQuantity,
    removeCard,
    selectPreview,
    getDeckData,
    validateDeck,
  }
}
