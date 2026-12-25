"use client"

import Image from 'next/image'

type Props = {
  className?: string
}

export default function StoreLogo({ className = '' }: Props) {
  return (
    <div className={`flex items-center ${className}`}>
      <Image
        src="/liftingsocial store logo.png"
        alt="Lifting Social Store"
        width={1172}
        height={171}
        className="h-10 sm:h-12 w-auto"
        priority
      />
    </div>
  )
}
