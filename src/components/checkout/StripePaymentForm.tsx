'use client'

import { useState } from 'react'
import { PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { FaLock } from 'react-icons/fa'

interface StripePaymentFormProps {
  orderId: string
  total: number
}

export default function StripePaymentForm({ orderId, total }: StripePaymentFormProps) {
  const stripe = useStripe()
  const elements = useElements()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!stripe || !elements) return

    setSubmitting(true)
    setError(null)

    // With the default redirect: 'always', Stripe navigates to return_url
    // for every outcome (not just 3D Secure challenges) and appends its own
    // redirect_status=succeeded|failed - payment-callback trusts that over
    // our webhook for the immediate UI result, since the webhook can lag.
    const { error: confirmError } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/payment-callback?order_id=${orderId}`,
      },
    })

    if (confirmError) {
      setError(confirmError.message || 'Payment failed. Please check your card details and try again.')
      setSubmitting(false)
    }
    // On success, Stripe navigates to return_url itself - nothing else to do here.
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement />
      {error && <p className="text-red-500 text-sm">{error}</p>}
      <button
        type="submit"
        disabled={!stripe || submitting}
        className="w-full py-3.5 text-sm bg-zinc-900 text-white rounded-lg font-semibold hover:bg-zinc-800 transition-colors flex items-center justify-center gap-2 disabled:bg-zinc-400 disabled:cursor-not-allowed"
      >
        {submitting ? (
          'Processing...'
        ) : (
          <>
            <FaLock className="text-xs" />
            Pay LKR {total.toLocaleString()}
          </>
        )}
      </button>
    </form>
  )
}
