export type FlashcardFieldId =
  | 'devops'
  | 'data-architecture'
  | 'exchange-infra'
  | 'ai-architecture'
  | 'product-ownership'
  | 'legal-compliance'
  | 'perps-risk'
  | 'cfd-pricing'
  | 'equity-trading'
  | 'tokenized-assets'
  | 'quant-trading'
  | 'rag-agents'

export type Flashcard = {
  id: string
  question: string
  answer: string
}

export type FlashcardFieldTheme = 'teal' | 'amber' | 'ocean' | 'rose'

export type FlashcardField = {
  id: FlashcardFieldId
  /** Distinct accent theme for the field card / review chrome. */
  theme: FlashcardFieldTheme
  /** When false, landing card is visible but not yet reviewable. */
  available: boolean
  /** Target deck size for this field (usually 100). */
  targetCount: number
  titleEn: string
  titleZh: string
  blurbEn: string
  blurbZh: string
  cards: Flashcard[]
}
