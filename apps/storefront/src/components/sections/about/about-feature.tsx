import Image from "next/image"

export function AboutFeature() {
  return (
    <div className="relative mt-[clamp(2em,4.3vw,4.3125em)] w-full">
      <div className="relative aspect-[1360/664] w-full overflow-hidden rounded-[0.125em]">
        <Image
          src="/images/brand/flame-award.webp"
          alt="A gold flame award held on a marble table before burgundy drapes"
          fill
          sizes="(min-width: 90rem) 85rem, 100vw"
          className="object-cover object-center"
        />
      </div>
    </div>
  )
}
