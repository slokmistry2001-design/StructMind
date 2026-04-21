'use client'

import { useState, useEffect } from 'react'
import EodPanel from './EodPanel'
import EodDayReview from './EodDayReview'

export default function EodPanelController() {
  const [isOpen, setIsOpen] = useState(false)
  const [reviewDate, setReviewDate] = useState<string | null>(null)

  useEffect(() => {
    const handler = () => setIsOpen(true)
    window.addEventListener('open-eod-panel', handler)
    return () => window.removeEventListener('open-eod-panel', handler)
  }, [])

  function openReview(date: string) {
    setReviewDate(date)
  }

  function closeReview() {
    setReviewDate(null)
  }

  function navigateReview(date: string) {
    setReviewDate(date)
  }

  return (
    <>
      <EodPanel
        isOpen={isOpen && reviewDate === null}
        onClose={() => setIsOpen(false)}
        onOpenDayReview={openReview}
      />

      {reviewDate !== null && (
        <EodDayReview
          date={reviewDate}
          onBack={closeReview}
          onNavigate={navigateReview}
        />
      )}
    </>
  )
}
