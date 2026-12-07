export async function searchScryfallCards(query) {
  const response = await fetch(
    `https://api.scryfall.com/cards/search?q=${encodeURIComponent(query)}&unique=cards&order=name`
  )

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.details || 'Unable to search for cards.')
  }

  return data.data.map(card => {
    const imageUrl =
      card.image_uris?.normal ||
      card.card_faces?.[0]?.image_uris?.normal ||
      null

    const imageUrls = card.card_faces
      ? card.card_faces.map(face =>
          face.image_uris?.normal || null
        )
      : [imageUrl]

    return {
      id: card.id,
      oracleId: card.oracle_id,
      name: card.name,
      set: card.set.toUpperCase(),
      setName: card.set_name,
      type: card.type_line,
      manaCost: card.mana_cost || '',
      manaValue: card.cmc ?? 0,
      colorIdentity: card.color_identity || [],
      colors: card.colors || [],
      oracleText: card.oracle_text || '',
      legalities: card.legalities || {},
      layout: card.layout || 'normal',
      imageUrl,
      imageUrls,
    }
  })
}
