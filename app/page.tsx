import { CargoOrbitHero } from "@/components/cargo-orbit/cargo-orbit-hero";
import { Reviews } from "@/components/home/reviews";
import { HowWePack } from "@/components/home/how-we-pack";
import { Proof } from "@/components/home/proof";
import { WhatWeShip } from "@/components/home/what-we-ship";
import { JourneyTeaser } from "@/components/journey/journey-teaser";
import { SiteFooter } from "@/components/site-footer";

export default function Home() {
  return (
    <>
      <main className="flex-1 bg-night text-ivory">
        <CargoOrbitHero />
        <Proof />
        <WhatWeShip />
        <HowWePack />
        <JourneyTeaser />
        <Reviews />
      </main>
      <SiteFooter />
    </>
  );
}
