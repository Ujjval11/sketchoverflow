import { HomeClient } from "@/components/landing/home-client"
import { HomeFaqJsonLd } from "@/components/seo/home-faq-json-ld"

export default function HomePage() {
  return (
    <>
      <HomeFaqJsonLd />
      <HomeClient />
    </>
  )
}
